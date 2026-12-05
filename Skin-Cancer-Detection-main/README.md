# DermaScan AI — Clinical Skin Cancer Detection & Explainability Workstation

[![Python](https://img.shields.io/badge/Python-3.11%20%7C%203.12%20%7C%203.14-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Next.js-14.2%20(App%20Router)-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.1+-EE4C2C?logo=pytorch&logoColor=white)](https://pytorch.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4+-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![HAM10000 Benchmark](https://img.shields.io/badge/HAM10000_Accuracy-96.95%25-10B981?logo=google-scholar&logoColor=white)](#-the-ai-architecture)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

An intelligent clinical decision-support workstation for dermatological lesion classification and explainability. Powered by a fine-tuned **Vision Transformer (ViT-B/16)** achieving **96.95% accuracy** on the landmark **HAM10000 / ISIC** benchmark, coupled with **Multi-Layer Attention Rollout (XAI)**, a high-performance **FastAPI** backend, and a modern **Next.js 14 + Tailwind CSS** dark-mode user interface.

---

## 📑 Table of Contents

- [🌟 Key Innovations & Features](#-key-innovations--features)
- [🔬 The AI Architecture](#-the-ai-architecture)
- [🔍 Explainability (XAI): Multi-Layer Attention Rollout](#-explainability-xai-multi-layer-attention-rollout)
- [🎯 HAM10000 7-Class Diagnostic Taxonomy](#-ham10000-7-class-diagnostic-taxonomy)
- [🖥️ UI & Workstation Features](#️-ui--workstation-features)
- [📂 Project Architecture](#-project-architecture)
- [🚀 Quickstart & Installation](#-quickstart--installation)
- [📡 FastAPI REST API Documentation](#-fastapi-rest-api-documentation)
- [👥 Academic Mentorship & Project Team](#-academic-mentorship--project-team)
- [⚖️ Clinical & Ethical Disclaimer](#️-clinical--ethical-disclaimer)

---

## 🌟 Key Innovations & Features

- **Production Decoupled Architecture**: High-speed asynchronous **FastAPI** REST backend paired with a reactive **Next.js 14 (App Router)** client.
- **Top-Tier Diagnostic Precision**: Fine-tuned on **10,015 multi-source dermatoscopic images** across 7 diagnostic categories, achieving **96.95% validation accuracy**.
- **Multi-Layer Attention Rollout**: Solves the classic Vision Transformer "attention sink" artifact by tracking end-to-end information flow across all 12 layers ($R = \prod_{l=1}^{12} [0.5 \cdot I + 0.5 \cdot A_l]$) with dual-stage Gaussian contour smoothing.
- **Interactive Saliency Splitter**: Real-time draggable divider slider allowing clinicians to peel back the macroscopic skin photo and reveal the underlying neural attention map with live opacity adjustments.
- **Three Inspection Modes**: Toggle seamlessly between **Split Slider**, **Side-by-Side Comparison**, and **Full Attention Overlay**.
- **Printable Clinical Consultation Report**: One-click generation of a formatted diagnostic case sheet with lesion photography, attention saliency overlays, 7-class differential probability breakdown, and official disclaimer ready for PDF export (`window.print()`).
- **Dedicated Academic Research & About Page**: Complete documentation of neural architecture, technology stack, and academic contributions from 4 student leads under faculty advisement.

---

## 🔬 The AI Architecture

| Metric / Parameter | Value / Specification |
| :--- | :--- |
| **Model Backbone** | Vision Transformer (`google/vit-base-patch16-224`) |
| **Pre-training & Weights** | Fine-tuned on HAM10000 (`Anwarkh1/Skin_Cancer-Image_Classification`) |
| **Validation Accuracy** | **96.95%** on 7-class dermatological taxonomy |
| **Patch Resolution** | $16 \times 16$ pixels ($14 \times 14$ grid = 196 patch tokens) |
| **Input Dimensions** | $224 \times 224 \times 3$ RGB normalized with ImageNet statistics |
| **Classification Head** | Dense linear projection with Softmax cross-entropy |
| **Inference Latency** | ~65–110 ms on standard CPU |

---

## 🔍 Explainability (XAI): Multi-Layer Attention Rollout

Medical artificial intelligence must never function as an opaque black box.

In Vision Transformers, the raw self-attention in the final layer (Layer 12) $[CLS]$ query suffers from the **Attention Sink / Computational Register phenomenon** (*Darcet et al., ICLR 2024*), where the model dumps uninformative query weights onto uniform background skin patches.

DermaScan AI resolves this by computing **Attention Rollout** (*Abnar & Zuidema, ACL 2020*) across all 12 transformer layers with residual identity connections:

$$\hat{A}_l = 0.5 \cdot A_l + 0.5 \cdot I$$

$$R = \prod_{l=1}^{12} \hat{A}_l$$

1. **Background Noise Suppression**: Quantile thresholding eliminates low-magnitude background sink tokens.
2. **Smooth Contour Interpolation**: High-order bicubic upscaling and spatial Gaussian filtering ($\sigma = \max(W, H) / 80$) eliminate blocky square patches.
3. **Dynamic Alpha Blending**: Healthy background skin ($< 18\%$ attention) retains its natural appearance, while suspicious lesion borders and hyperpigmented networks illuminate in vibrant, high-contrast diagnostic hues (`turbo` colormap).

---

## 🎯 HAM10000 7-Class Diagnostic Taxonomy

DermaScan AI classifies skin spots across the standard international 7-class benchmark:

| Code | Disease Name | Category | Risk Level | Clinical Urgency |
| :--- | :--- | :--- | :--- | :--- |
| **`mel`** | **Melanoma** | Malignant | High | 🚨 Immediate surgical biopsy & oncology consultation |
| **`bcc`** | **Basal Cell Carcinoma** | Malignant | Moderate-High | ⚠️ Dermatological excision within 2–4 weeks |
| **`akiec`** | **Actinic Keratosis / Bowen's** | Pre-cancerous | Moderate | 🔶 Cryotherapy or topical fluorouracil evaluation |
| **`bkl`** | **Benign Keratosis** | Benign | Low | 🟢 Routine monitoring; benign solar lentigo / seborrheic keratosis |
| **`df`** | **Dermatofibroma** | Benign | Low | 🟢 Routine annual screening; benign fibrous nodule |
| **`nv`** | **Melanocytic Nevi** | Benign | Low | 🟢 Annual skin check; benign dysplastic or common mole |
| **`vasc`** | **Vascular Lesions** | Benign | Low | 🟢 Benign angioma / hemangioma; no immediate intervention |

---

## 🖥️ UI & Workstation Features

### 1. Compact Dual-Pane Dashboard (`/`)
- **Left Control Rail (35%)**:
  - Drag-and-drop file uploader (JPG, PNG).
  - Quick-switch preset benchmark cases (Melanoma, Nevus, BCC).
  - Collapsible **Melanoma ABCDE Diagnostic Criteria** reference (Asymmetry, Border, Color, Diameter, Evolving).
  - Neural architecture and benchmark specifications badge.
- **Right Diagnostic Workspace (65%)**:
  - Executive diagnostic ribbon with risk status badge, model confidence, and aggregate malignancy score.
  - **Multi-Mode Saliency Hub**: Interactive Split Slider, Side-by-Side Comparison, and Heatmap Overlay with live opacity controls (20%–100%).
  - 7-class differential probability breakdown with risk-colored meters.

### 2. Clinical Diagnostic Report Export
- Clicking **"Export Report"** opens a clinical diagnostic consultation sheet.
- Formatted with `@media print` CSS for one-click printing or PDF export (`window.print()`).
- Includes patient timestamp, macroscopic photography, attention rollout heatmap, differential probability table, and official medical disclaimer.
- Accessible keyboard shortcuts (<kbd>ESC</kbd> to dismiss) and backdrop click closing.

### 3. Dedicated About & Academic Team Page (`/about`)
- Comprehensive overview of the project's background, AI architecture, and engineering stack.
- Highlights the academic team structure: 1 supervising faculty professor and 4 student developers.

---

## 📂 Project Architecture

```
Skin Cancer detection software/
├── api/
│   └── main.py                     # FastAPI REST API (Port 8000) with CORS, /api/analyze, /api/samples
├── frontend/                       # Next.js 14 + Tailwind CSS + TypeScript (Port 3000)
│   ├── app/
│   │   ├── layout.tsx              # Dark-mode root layout with Navbar & Footer
│   │   ├── page.tsx                # Compact Dual-Pane Diagnostic Workstation
│   │   ├── about/page.tsx          # Dedicated About page (AI Architecture, Tech Stack, Team)
│   │   └── globals.css             # Tailwind design system & scrollbars
│   ├── components/
│   │   ├── Navbar.tsx              # Navigation bar with live backend health indicator
│   │   ├── ImageCompareSlider.tsx  # Multi-mode saliency hub (Split Slider, Side-by-Side, Overlay)
│   │   ├── Dropzone.tsx            # Compact sidebar uploader with preset ISIC chips
│   │   ├── DiagnosticCard.tsx      # Executive diagnostic ribbon & Export Report action
│   │   ├── ClinicalReportModal.tsx # Printable clinical report summary modal (PDF/Print)
│   │   ├── ProbabilityBreakdown.tsx# Animated differential diagnosis progress bars
│   │   └── AbcdeModal.tsx          # Collapsible Melanoma ABCDE diagnostic reference
│   └── tsconfig.json               # Modern TypeScript ES2022 configuration
├── inference/
│   └── predictor.py                # HAM10000 ViT & Attention Rollout prediction pipeline
├── explainability/
│   └── gradcam.py                  # Multi-layer Attention Rollout & smooth dynamic-alpha overlay
├── models/
│   ├── classifier.py               # CNN backbones (EfficientNet, ResNet)
│   └── train.py                    # PyTorch training & fine-tuning pipeline
├── data/
│   ├── dataset.py                  # PyTorch HAM10000 Dataset & augmentations
│   └── create_samples.py           # Clinical sample cases generator
├── assets/
│   └── sample_images/              # Preset benchmark images (Melanoma, Nevus, BCC)
├── start_all.sh                    # Unified 1-click launch script (FastAPI + Next.js)
├── run.sh                          # Legacy Streamlit launch script (Preserved)
├── requirements.txt                # Complete Python dependencies
└── .gitignore                      # Clean repository ignore configuration
```

---

## 🚀 Quickstart & Installation

### Prerequisites
- **Python**: 3.11, 3.12, or 3.14
- **Node.js**: v18+ (tested on Node v22.x) and **npm**
- **Git**

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/skin-cancer-detection-software.git
cd "skin-cancer-detection-software"
```

### 2. Set Up Python Virtual Environment
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Install Frontend Dependencies
```bash
cd frontend
npm install
npm run build
cd ..
```

### 4. Launch the Entire System (1-Click)
Run the startup script:
```bash
./start_all.sh
```

This launches:
- **FastAPI Backend**: `http://localhost:8000` (Interactive Swagger Docs at `http://localhost:8000/docs`)
- **Next.js Web Application**: `http://localhost:3000`
- Press <kbd>Ctrl</kbd> + <kbd>C</kbd> at any time to safely terminate both services.

---

## 📡 FastAPI REST API Documentation

The backend exposes clean REST endpoints:

### `GET /api/health`
Returns backend health and active model metadata.
```json
{
  "status": "healthy",
  "model": "HAM10000 Fine-Tuned ViT",
  "device": "cpu",
  "version": "2.0.0"
}
```

### `GET /api/samples`
Returns pre-loaded clinical benchmark cases with base64 data URIs.

### `POST /api/analyze`
Accepts a multipart file upload (`file`) or a sample identifier query (`?sample_id=sample_melanoma`).
```json
{
  "success": true,
  "filename": "sample_melanoma.jpg",
  "top_diagnosis": {
    "code": "nv",
    "name": "Melanocytic Nevi",
    "category": "Benign",
    "risk_level": "Low",
    "confidence": 0.997,
    "percentage": "99.7%",
    "description": "Common benign pigmented lesion composed of melanocytes.",
    "urgency": "Routine monitoring; consult a dermatologist if change occurs."
  },
  "malignancy_risk_score": 0.003,
  "malignancy_percentage": "0.3%",
  "breakdown": [...],
  "images": {
    "original": "data:image/jpeg;base64,...",
    "gradcam_overlay": "data:image/png;base64,..."
  },
  "model_type": "HAM10000 Fine-Tuned ViT (96.95% accuracy)"
}
```

---

## 👥 Academic Mentorship & Project Team

This software was developed and evaluated as an academic research and engineering capstone initiative:

### 🎓 Supervising Faculty Mentor
- **Supervising Professor**: Project Advisor & Faculty Mentor
  - *Oversight on clinical AI methodology, research governance, dermatological benchmark evaluation, and ethical AI deployment standards.*

### 👨‍💻 Student Development Team
- **Student 1 • Deep Learning & Fine-Tuning Lead**: Vision Transformer (ViT-B/16) configuration, transfer learning, class-imbalance loss weighting.
- **Student 2 • Dataset & Pipeline Lead**: HAM10000 / ISIC ingestion pipeline, stratified splits, dermoscopy-specific data augmentations.
- **Student 3 • Explainable AI (XAI) Lead**: Multi-Layer Attention Rollout algorithm, attention sink mitigation, and continuous contour visualization.
- **Student 4 • Application & Full-Stack Lead**: Decoupled system architecture, FastAPI REST service, Next.js 14 / Tailwind CSS workstation, and interactive split slider.

---

## ⚖️ Clinical & Ethical Disclaimer

> [!IMPORTANT]
> **For Educational and Research Screening Demonstration Only**
>
> DermaScan AI is an experimental computer vision and machine learning decision-support prototype. It is **not** a certified medical diagnostic device, FDA-cleared software, or medical biopsy equivalent. It does not provide definitive medical diagnoses.
>
> Final clinical diagnoses, patient management, and treatment plans must always be conducted by a board-certified dermatologist or qualified healthcare professional. Any persistent, evolving, bleeding, or irregular skin lesions should be evaluated through formal clinical dermatoscopy and histopathological biopsy.

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.
