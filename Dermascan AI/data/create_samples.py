"""Generates representative synthetic dermoscopy test images for UI testing and demonstration."""

import os
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from config import SAMPLE_IMAGES_DIR


def generate_sample_images():
    """Generates synthetic dermatological images representing different lesion patterns."""
    SAMPLE_IMAGES_DIR.mkdir(parents=True, exist_ok=True)

    samples = [
        {
            "filename": "sample_melanoma.jpg",
            "name": "Case A - Asymmetric Pigmented Lesion (Suspicious)",
            "base_color": (210, 180, 150),
            "spot_color": (40, 25, 20),
            "asymmetric": True,
            "variegated": True
        },
        {
            "filename": "sample_nevus.jpg",
            "name": "Case B - Uniform Symmetrical Mole (Benign Nevus)",
            "base_color": (215, 185, 155),
            "spot_color": (80, 50, 30),
            "asymmetric": False,
            "variegated": False
        },
        {
            "filename": "sample_bcc.jpg",
            "name": "Case C - Pearly Nodule with Telangiectasia (BCC-like)",
            "base_color": (220, 190, 165),
            "spot_color": (160, 100, 90),
            "asymmetric": True,
            "variegated": True
        },
    ]

    size = (300, 300)

    for sample in samples:
        filepath = SAMPLE_IMAGES_DIR / sample["filename"]
        if filepath.exists():
            continue

        # Create skin tone background with subtle natural texture
        bg = np.full((size[1], size[0], 3), sample["base_color"], dtype=np.float32)
        noise = np.random.normal(0, 5, bg.shape)
        bg = np.clip(bg + noise, 0, 255).astype(np.uint8)
        img = Image.fromarray(bg)
        draw = ImageDraw.Draw(img)

        # Draw lesion spot
        cx, cy = size[0] // 2, size[1] // 2
        if sample["asymmetric"]:
            # Irregular polygon for asymmetric lesion
            angles = np.linspace(0, 2 * np.pi, 16, endpoint=False)
            radii = 65 + np.random.randint(-25, 25, size=len(angles))
            points = [(cx + r * np.cos(a), cy + r * np.sin(a)) for a, r in zip(angles, radii)]
            draw.polygon(points, fill=sample["spot_color"])

            if sample["variegated"]:
                # Add inner darker focus
                inner_angles = np.linspace(0, 2 * np.pi, 8, endpoint=False)
                inner_radii = 30 + np.random.randint(-10, 10, size=len(inner_angles))
                inner_points = [(cx + 10 + r * np.cos(a), cy - 5 + r * np.sin(a)) for a, r in zip(inner_angles, inner_radii)]
                draw.polygon(inner_points, fill=(20, 10, 8))
        else:
            # Smooth symmetrical regular ellipse for benign nevus
            rx, ry = 55, 50
            draw.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=sample["spot_color"])

        # Add dermoscopic subtle blur and vignette
        img = img.filter(ImageFilter.GaussianBlur(radius=2.5))
        img.save(filepath, "JPEG", quality=95)

    print(f"Sample images created in {SAMPLE_IMAGES_DIR}")


if __name__ == "__main__":
    generate_sample_images()

