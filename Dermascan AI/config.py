import os
from pathlib import Path
from typing import Dict, Any

# Project Root and Paths
PROJECT_ROOT = Path(__file__).resolve().parent
ASSETS_DIR = PROJECT_ROOT / "assets"
SAMPLE_IMAGES_DIR = ASSETS_DIR / "sample_images"

# Set writable matplotlib config cache directory
os.environ.setdefault("MPLCONFIGDIR", str(PROJECT_ROOT / "tmp" / "matplotlib"))

# Target image size for the Vision Transformer
IMAGE_SIZE = 224

# Lesion Classes definitions based on HAM10000 / ISIC standard taxonomy
CLASSES = ["akiec", "bcc", "bkl", "df", "mel", "nv", "vasc"]

CLASS_DETAILS: Dict[str, Dict[str, Any]] = {
    "mel": {
        "name": "Melanoma",
        "short_name": "Melanoma",
        "category": "Malignant",
        "risk_level": "High Risk",
        "badge_color": "#DC2626",  # Red
        "description": "A serious form of skin cancer that develops in melanocytes. Highly treatable if detected early, but can metastasize rapidly if left untreated.",
        "urgency": "Urgent consultation with a dermatologist recommended."
    },
    "bcc": {
        "name": "Basal Cell Carcinoma",
        "short_name": "Basal Cell Ca.",
        "category": "Malignant",
        "risk_level": "Moderate-High Risk",
        "badge_color": "#EA580C",  # Orange-red
        "description": "The most common form of skin cancer. Grows slowly and rarely metastasizes, but requires medical treatment to prevent localized tissue damage.",
        "urgency": "Dermatological evaluation recommended within a few weeks."
    },
    "akiec": {
        "name": "Actinic Keratosis / Intraepithelial Carcinoma",
        "short_name": "Actinic Keratosis",
        "category": "Pre-cancerous",
        "risk_level": "Moderate Risk",
        "badge_color": "#F59E0B",  # Amber
        "description": "Rough, scaly precancerous skin lesion caused by cumulative UV exposure. May develop into squamous cell carcinoma if untreated.",
        "urgency": "Evaluation and routine clinical treatment recommended."
    },
    "bkl": {
        "name": "Benign Keratosis-like Lesions",
        "short_name": "Benign Keratosis",
        "category": "Benign",
        "risk_level": "Low Risk",
        "badge_color": "#10B981",  # Emerald Green
        "description": "Non-cancerous skin growths including seborrheic keratoses, solar lentigines (age spots), and lichen planus-like keratoses.",
        "urgency": "Typically harmless; no immediate medical treatment required unless symptomatic."
    },
    "df": {
        "name": "Dermatofibroma",
        "short_name": "Dermatofibroma",
        "category": "Benign",
        "risk_level": "Low Risk",
        "badge_color": "#10B981",  # Emerald Green
        "description": "Common, benign fibrous skin nodule typically found on the lower legs or arms. Harmless and rarely requires removal.",
        "urgency": "Benign finding; monitor for unusual changes."
    },
    "nv": {
        "name": "Melanocytic Nevi",
        "short_name": "Nevus (Mole)",
        "category": "Benign",
        "risk_level": "Low Risk",
        "badge_color": "#10B981",  # Emerald Green
        "description": "Standard benign mole or birthmark composed of clustered melanocytes. Highly prevalent across all demographics.",
        "urgency": "Common benign mole. Practice regular self-checks using the ABCDE rule."
    },
    "vasc": {
        "name": "Vascular Lesions",
        "short_name": "Vascular Lesion",
        "category": "Benign",
        "risk_level": "Low Risk",
        "badge_color": "#10B981",  # Emerald Green
        "description": "Benign proliferations of blood vessels, including cherry angiomas, hemangiomas, and pyogenic granulomas.",
        "urgency": "Benign vascular condition; seek evaluation if bleeding, ulcerating, or rapidly enlarging."
    },
}

# ABCDE Rule Guide for education in UI
ABCDE_GUIDE = {
    "A": ("Asymmetry", "One half of the spot does not match the other half."),
    "B": ("Border", "Edges are irregular, ragged, notched, or blurred."),
    "C": ("Color", "Color is not uniform across the lesion; shades of tan, brown, black, red, or white."),
    "D": ("Diameter", "Spot is larger than 6 millimeters across (~pencil eraser size), though melanomas can be smaller."),
    "E": ("Evolving", "The mole is changing in size, shape, surface texture, or color, or starts itching/bleeding.")
}

DISCLAIMER_TEXT = (
    "This application is an artificial intelligence demonstration designed solely for "
    "educational and research purposes. It does NOT provide a medical diagnosis and should NEVER "
    "replace evaluation by a board-certified dermatologist or qualified healthcare provider."
)

