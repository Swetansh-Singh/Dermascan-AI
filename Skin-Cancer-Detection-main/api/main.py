"""FastAPI REST API server for DermaScan AI."""

import os
import sys
import io
import base64
from pathlib import Path
from typing import Dict, Any, List, Optional
from PIL import Image

# Ensure project root is in sys.path
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

for sp in PROJECT_ROOT.glob(".venv/lib*/python*/site-packages"):
    if str(sp) not in sys.path:
        sys.path.insert(0, str(sp))

from fastapi import FastAPI, File, UploadFile, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from config import CLASSES, CLASS_DETAILS, SAMPLE_IMAGES_DIR, DISCLAIMER_TEXT, ABCDE_GUIDE
from inference.predictor import SkinLesionPredictor
from data.create_samples import generate_sample_images

app = FastAPI(
    title="DermaScan AI API",
    description="REST API for local HAM10000 Vision Transformer skin lesion classification, Attention Rollout heatmaps, and lesion focus detection.",
    version="2.0.0"
)

# Enable CORS for Next.js development and local clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global lazy predictor instance
_predictor: Optional[SkinLesionPredictor] = None


def get_predictor() -> SkinLesionPredictor:
    global _predictor
    if _predictor is None:
        generate_sample_images()
        _predictor = SkinLesionPredictor()
    return _predictor


def pil_to_base64_data_uri(pil_img: Image.Image, format: str = "JPEG") -> str:
    """Encodes a PIL image to a Base64 Data URI string."""
    buffered = io.BytesIO()
    if format.upper() == "JPEG":
        pil_img.convert("RGB").save(buffered, format="JPEG", quality=92)
        mime = "image/jpeg"
    else:
        pil_img.save(buffered, format="PNG")
        mime = "image/png"
    encoded = base64.b64encode(buffered.getvalue()).decode("utf-8")
    return f"data:{mime};base64,{encoded}"


@app.get("/api/health")
def health_check():
    """Health check returning API status and model configuration."""
    predictor = get_predictor()
    model_name = getattr(predictor, "model_type", "HAM10000 Fine-Tuned ViT")
    return {
        "status": "healthy",
        "model": model_name,
        "device": str(predictor.device),
        "version": "2.0.0"
    }


@app.get("/api/samples")
def get_sample_cases():
    """Returns preloaded clinical demonstration cases with preview images."""
    generate_sample_images()
    samples = [
        {
            "id": "sample_melanoma",
            "name": "Case A: Suspicious Pigmented Lesion",
            "filename": "sample_melanoma.jpg",
            "description": "Asymmetric lesion with dark, variegated core and notched borders (Dysplastic/Melanoma pattern)."
        },
        {
            "id": "sample_nevus",
            "name": "Case B: Uniform Symmetrical Mole",
            "filename": "sample_nevus.jpg",
            "description": "Smooth, circular, uniform pigmentation with regular borders (Benign Nevus pattern)."
        },
        {
            "id": "sample_bcc",
            "name": "Case C: Pearly Lesion with Vascular Pattern",
            "filename": "sample_bcc.jpg",
            "description": "Translucent nodule with irregular erythematous telangiectasia (Basal Cell Carcinoma pattern)."
        }
    ]

    for item in samples:
        path = SAMPLE_IMAGES_DIR / item["filename"]
        if path.exists():
            img = Image.open(path)
            item["image_data_uri"] = pil_to_base64_data_uri(img, "JPEG")

    return {"samples": samples}


@app.get("/api/meta")
def get_metadata():
    """Returns clinical reference metadata including the ABCDE criteria and disclaimer."""
    return {
        "classes": CLASSES,
        "class_details": CLASS_DETAILS,
        "abcde_guide": ABCDE_GUIDE,
        "disclaimer": DISCLAIMER_TEXT
    }


@app.post("/api/analyze")
async def analyze_image(
    file: Optional[UploadFile] = File(None),
    sample_id: Optional[str] = Query(None)
):
    """Performs ViT lesion classification, Attention Rollout heatmap generation, and lesion focus detection."""
    predictor = get_predictor()

    try:
        if file is not None:
            contents = await file.read()
            pil_image = Image.open(io.BytesIO(contents)).convert("RGB")
            filename = file.filename
        elif sample_id:
            filename = f"{sample_id}.jpg"
            path = SAMPLE_IMAGES_DIR / filename
            if not path.exists():
                raise HTTPException(status_code=404, detail=f"Sample {sample_id} not found")
            pil_image = Image.open(path).convert("RGB")
        else:
            raise HTTPException(status_code=400, detail="Either an uploaded file or sample_id must be provided")

        # Run inference and Grad-CAM
        results = predictor.predict(pil_image, generate_gradcam=True)

        # Convert images to base64 Data URIs for instant client-side display
        original_data_uri = pil_to_base64_data_uri(pil_image, "JPEG")
        gradcam_data_uri = None
        if results.get("gradcam_image") is not None:
            gradcam_data_uri = pil_to_base64_data_uri(results["gradcam_image"], "PNG")

        return {
            "success": True,
            "filename": filename,
            "top_diagnosis": {
                "code": results["top_class_code"],
                "name": results["top_name"],
                "category": results["top_category"],
                "risk_level": results["top_risk_level"],
                "badge_color": results["top_badge_color"],
                "confidence": results["top_confidence"],
                "percentage": results["top_percentage"],
                "description": results["top_description"],
                "urgency": results["top_urgency"],
            },
            "malignancy_risk_score": results["malignant_risk_score"],
            "malignancy_percentage": f"{results['malignant_risk_score'] * 100:.1f}%",
            "breakdown": results["breakdown"],
            "images": {
                "original": original_data_uri,
                "gradcam_overlay": gradcam_data_uri,
                "width": pil_image.width,
                "height": pil_image.height,
            },
            "lesion_focus": results.get("lesion_focus"),
            "model_type": results.get("model_type", "HAM10000 Fine-Tuned ViT"),
            "disclaimer": DISCLAIMER_TEXT
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Diagnostic pipeline error: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

