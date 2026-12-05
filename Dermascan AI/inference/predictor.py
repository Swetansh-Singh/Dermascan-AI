import sys
from pathlib import Path

# Automatically discover and add .venv site-packages if not active
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

for sp in PROJECT_ROOT.glob(".venv/lib*/python*/site-packages"):
    if str(sp) not in sys.path:
        sys.path.insert(0, str(sp))

from typing import Dict, Any, Optional
from PIL import Image
import torch
from transformers import AutoImageProcessor, AutoModelForImageClassification

from config import CLASS_DETAILS
from explainability.gradcam import (
    overlay_heatmap_on_image,
    compute_attention_rollout,
    compute_lesion_focus,
)

HF_MODEL_ID = "Anwarkh1/Skin_Cancer-Image_Classification"

# Mapping from fine-tuned HAM10000 Hugging Face model labels to our class codes
HF_LABEL_TO_CODE = {
    "benign_keratosis-like_lesions": "bkl",
    "basal_cell_carcinoma": "bcc",
    "actinic_keratoses": "akiec",
    "vascular_lesions": "vasc",
    "melanocytic_Nevi": "nv",
    "melanoma": "mel",
    "dermatofibroma": "df",
}


class SkinLesionPredictor:
    """High-level predictor utilizing the fine-tuned HAM10000 ViT model with Attention Rollout XAI."""

    def __init__(self, device: Optional[torch.device] = None):
        if device is None:
            self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        else:
            self.device = device

        self.model_type = "HAM10000 Fine-Tuned ViT (96.95% accuracy)"
        self.hf_processor = AutoImageProcessor.from_pretrained(HF_MODEL_ID)
        self.hf_model = AutoModelForImageClassification.from_pretrained(
            HF_MODEL_ID,
            output_attentions=True,
        ).to(self.device)
        self.hf_model.eval()

    def predict(
        self,
        pil_image: Image.Image,
        generate_gradcam: bool = True,
    ) -> Dict[str, Any]:
        """Performs diagnostic inference using the fine-tuned HAM10000 ViT model."""
        image_rgb = pil_image.convert("RGB")

        inputs = self.hf_processor(images=image_rgb, return_tensors="pt")
        inputs = {k: v.to(self.device) for k, v in inputs.items()}

        with torch.no_grad():
            outputs = self.hf_model(**inputs)
            logits = outputs.logits
            probs = torch.softmax(logits, dim=1).squeeze(0).cpu().numpy()
            attentions = outputs.attentions

        # Re-map probabilities to our standard taxonomy
        class_probs = {}
        for hf_idx, prob in enumerate(probs):
            hf_label = self.hf_model.config.id2label[hf_idx]
            code = HF_LABEL_TO_CODE.get(hf_label, "nv")
            class_probs[code] = float(prob)

        # Sort classes by descending probability
        sorted_codes = sorted(class_probs.keys(), key=lambda c: class_probs[c], reverse=True)
        top_code = sorted_codes[0]
        top_confidence = class_probs[top_code]
        top_info = CLASS_DETAILS[top_code]

        breakdown = []
        for code in sorted_codes:
            info = CLASS_DETAILS[code]
            prob = class_probs[code]
            breakdown.append({
                "class_code": code,
                "name": info["name"],
                "short_name": info["short_name"],
                "category": info["category"],
                "risk_level": info["risk_level"],
                "badge_color": info["badge_color"],
                "probability": prob,
                "percentage": f"{prob * 100:.1f}%",
                "description": info["description"],
                "urgency": info["urgency"],
            })

        malignant_risk_score = (
            class_probs.get("mel", 0.0)
            + class_probs.get("bcc", 0.0)
            + class_probs.get("akiec", 0.0)
        )

        # Multi-layer Attention Rollout saliency map across all transformer layers
        cam_image = None
        raw_cam_map = None
        lesion_focus = None
        if generate_gradcam and attentions is not None:
            raw_cam_map = compute_attention_rollout(attentions, discard_ratio=0.15)
            lesion_focus = compute_lesion_focus(raw_cam_map)
            cam_image = overlay_heatmap_on_image(image_rgb, raw_cam_map)

        return {
            "top_class_code": top_code,
            "top_name": top_info["name"],
            "top_category": top_info["category"],
            "top_risk_level": top_info["risk_level"],
            "top_badge_color": top_info["badge_color"],
            "top_confidence": top_confidence,
            "top_percentage": f"{top_confidence * 100:.1f}%",
            "top_description": top_info["description"],
            "top_urgency": top_info["urgency"],
            "malignant_risk_score": malignant_risk_score,
            "breakdown": breakdown,
            "gradcam_image": cam_image,
            "raw_cam_map": raw_cam_map,
            "lesion_focus": lesion_focus,
            "model_type": self.model_type,
        }
