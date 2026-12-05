# DermaScan AI — Skin Lesion Screening & Explainability Workstation

[![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110%2B-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14%20(App%20Router)-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.1%2B-EE4C2C?logo=pytorch&logoColor=white)](https://pytorch.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4%2B-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A minimal, flat dark-pastel 2D web application for dermatological skin lesion classification and visual explainability. Powered locally by a **Vision Transformer (`ViT-B/16`)** fine-tuned on the **HAM10000** benchmark, paired with **Multi-Layer Attention Rollout** saliency heatmaps, automatic lesion-centered zoom, a **FastAPI** backend, and a **Next.js 14 + Tailwind CSS** frontend.

---

## Features

- **Minimal Single-Screen Flat 2D UI**: Matte dark canvas with soft pastel accents and a single-viewport (`h-dvh`) no-scroll layout on default view.
- **Browse, Drag-and-Drop & Clipboard Paste**: Launch directly into one centered dialog to browse an image from disk, drag-and-drop it, or press `Ctrl + V` / click **Paste Photo** from your clipboard.
- **Interactive Heatmap Split Slider**: Switch between **Slider** (draggable divider comparing Original vs. Heatmap), **Heatmap**, and **Original** modes with an adjustable opacity slider.
- **Automatic Lesion Zoom & Manual Zoom Controls**: Automatically computes the lesion's focal center and bounding box from the attention map and zooms in (`1.0×`–`4.0×`) when the lesion is small relative to the full photo, plus `-` / `+`, **Focus / Reset**, and mouse-wheel zoom that stay pixel-aligned with the split slider.
- **Condensed Confidence + Full Class Details**: Shows top match confidence, malignancy risk score, a stacked proportional bar, and compact 7-class chips alongside plain-English **Details**, **Cause**, **Treatment**, and **Tips to Deal With It** for the most likely class.
- **Dedicated 7 Classes Guide (`/classes`)**: Master-detail reference page covering all 7 HAM10000 lesion classes in simple language. Navigating between your result and `/classes` remembers your analyzed photo in memory (resetting cleanly on page refresh or via **New Photo**).
- **Top Navigation Bar & Inline Modals**: Includes a `HAM10000 · ViT-B/16` hover explanation bubble, an **ABCDE Melanoma Criteria** modal, an **About** modal, and a live backend **Online / Offline** status indicator.

---

## AI Model & Explainability

| Parameter | Specification |
| :--- | :--- |
| **Model Backbone** | Vision Transformer (`google/vit-base-patch16-224`) |
| **Fine-Tuned Weights** | `Anwarkh1/Skin_Cancer-Image_Classification` (HAM10000, cached & run locally) |
| **Patch Resolution** | 16 × 16 pixels (14 × 14 grid = 196 patch tokens) |
| **Input Dimensions** | 224 × 224 RGB |
| **Explainability (XAI)** | Multi-Layer Attention Rollout across all 12 transformer layers |
| **Auto-Zoom Targeting** | Attention-weighted centroid, bounding box, and recommended scale (`compute_lesion_focus`) |

### Multi-Layer Attention Rollout

Instead of reading raw final-layer attention (which is prone to ViT background attention sinks), DermaScan AI computes **Attention Rollout** across all 12 transformer layers:

$$\hat{A}_l = 0.5 \cdot A_l + 0.5 \cdot I, \qquad R = \prod_{l=1}^{12} \hat{A}_l$$

1. **Low-Attention Suppression**: Discards the bottom 15% attention tokens per layer to suppress background noise.
2. **Smooth Contour Overlay**: Upsamples the 14 × 14 `[CLS]` rollout map with bicubic interpolation and Gaussian smoothing, maps intensities through Matplotlib's `turbo` colormap, and blends dynamically so healthy background skin stays natural.
3. **Lesion Focus Estimation**: Extracts the high-attention lesion core to compute normalized focal coordinates `(cx, cy)`, bounding box `(x_min, y_min, x_max, y_max)`, `area_ratio`, and `recommended_zoom` for the frontend auto-zoom viewer.

---

## HAM10000 7-Class Taxonomy

| Code | Condition | Category | Risk Level |
| :--- | :--- | :--- | :--- |
| `mel` | **Melanoma** | Malignant | High Risk |
| `bcc` | **Basal Cell Carcinoma** | Malignant | Moderate-High Risk |
| `akiec` | **Actinic Keratosis / Bowen's Disease** | Pre-cancerous | Moderate Risk |
| `bkl` | **Benign Keratosis-like Lesions** | Benign | Low Risk |
| `nv` | **Melanocytic Nevi (Moles)** | Benign | Low Risk |
| `df` | **Dermatofibroma** | Benign | Low Risk |
| `vasc` | **Vascular Lesions** | Benign | Low Risk |

---

## Project Structure

```text
Skin-Cancer-Detection-main/
├── api/
│   └── main.py                     # FastAPI REST server (Port 8000)
├── inference/
│   └── predictor.py                # Local HAM10000 ViT inference pipeline
├── explainability/
│   └── gradcam.py                  # Attention Rollout, heatmap blending & lesion focus box
├── data/
│   └── create_samples.py           # Sample dermoscopy image generator
├── assets/
│   └── sample_images/              # Pre-generated sample images (mel, nv, bcc)
├── frontend/                       # Next.js 14 + TypeScript + Tailwind CSS (Port 3000)
│   ├── app/
│   │   ├── layout.tsx              # Flat dark-mode root layout
│   │   ├── globals.css             # Flat 2D theme styles & range slider
│   │   ├── page.tsx                # Single-screen scanner, heatmap slider, auto-zoom & class details
│   │   └── classes/page.tsx        # Dedicated 7 Classes guide page
│   ├── components/
│   │   ├── TopBars.tsx             # Header bar with HAM10000 · ViT-B/16 hover bubble & status
│   │   └── InfoModal.tsx           # Inline ABCDE & About modals
│   └── lib/
│       ├── lesionClasses.ts        # Shared 7-class details, cause, treatment & tips
│       └── analysisCache.ts        # In-memory SPA cache (persists across routes, resets on refresh)
├── tests/
│   └── test_inference.py           # End-to-end ViT & Attention Rollout unit test
├── config.py                       # Taxonomy metadata, ABCDE guide, paths & disclaimer
├── requirements.txt                # Python dependencies
└── start_all.sh                    # macOS / Linux startup script
```

---

## Quickstart & Installation

### Prerequisites
- **Python 3.11+**
- **Node.js 18+** and **npm**

### 1. Set Up Python Environment

**Windows (PowerShell):**
```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

**macOS / Linux:**
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 2. Install & Build Frontend

```bash
cd frontend
npm install
npm run build
cd ..
```

### 3. Run the Application

**Windows (PowerShell — run in two terminals):**
```powershell
# Terminal 1: FastAPI Backend (http://localhost:8000)
.\.venv\Scripts\uvicorn.exe api.main:app --host 0.0.0.0 --port 8000

# Terminal 2: Next.js Frontend (http://localhost:3000)
cd frontend
npm run start
```

**macOS / Linux:**
```bash
./start_all.sh
```

Open **http://localhost:3000** in your browser. Interactive API docs are available at **http://localhost:8000/docs**.

> **Note:** On the first API request, HuggingFace Transformers downloads the fine-tuned ViT weights (`Anwarkh1/Skin_Cancer-Image_Classification`, ~343 MB) into your local cache. All inference afterward runs locally; set `HF_HUB_OFFLINE=1` to run strictly offline once cached.

---

## REST API Reference

### `GET /api/health`
Returns backend status, active model name, compute device (`cpu` or `cuda`), and API version.

### `GET /api/samples`
Returns the 3 pre-generated sample lesion cases with Base64 preview URIs.

### `GET /api/meta`
Returns the 7-class taxonomy metadata, ABCDE criteria, and disclaimer text.

### `POST /api/analyze`
Accepts a multipart image upload (`file`) or a sample query parameter (`?sample_id=sample_melanoma`).

```json
{
  "success": true,
  "filename": "lesion.jpg",
  "top_diagnosis": {
    "code": "nv",
    "name": "Melanocytic Nevi",
    "category": "Benign",
    "risk_level": "Low Risk",
    "badge_color": "#10B981",
    "confidence": 0.997,
    "percentage": "99.7%",
    "description": "Standard benign mole or birthmark composed of clustered melanocytes.",
    "urgency": "Common benign mole. Practice regular self-checks using the ABCDE rule."
  },
  "malignancy_risk_score": 0.003,
  "malignancy_percentage": "0.3%",
  "breakdown": [],
  "images": {
    "original": "data:image/jpeg;base64,...",
    "gradcam_overlay": "data:image/png;base64,...",
    "width": 300,
    "height": 300
  },
  "lesion_focus": {
    "cx": 0.4805,
    "cy": 0.5073,
    "x_min": 0.2143,
    "y_min": 0.2143,
    "x_max": 0.7857,
    "y_max": 0.7857,
    "area_ratio": 0.3265,
    "recommended_zoom": 1.26
  },
  "model_type": "HAM10000 Fine-Tuned ViT (96.95% accuracy)",
  "disclaimer": "..."
}
```

---

## Running Tests

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

---

## Clinical & Ethical Disclaimer

> [!IMPORTANT]
> **Educational and Research Screening Prototype Only**
>
> DermaScan AI is an experimental machine learning prototype. It is **not** a certified medical device and does **not** provide medical diagnoses. Any suspicious, irregular, bleeding, or evolving skin lesion should be evaluated by a board-certified dermatologist.

---

## License

Distributed under the **MIT License**. See [LICENSE](LICENSE) for details.
