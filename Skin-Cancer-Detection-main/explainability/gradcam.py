import os
import sys
from pathlib import Path

# Automatically discover and add .venv site-packages if not active
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

for sp in PROJECT_ROOT.glob(".venv/lib*/python*/site-packages"):
    if str(sp) not in sys.path:
        sys.path.insert(0, str(sp))

from typing import Tuple
import numpy as np
import scipy.ndimage as ndimage
import torch
from PIL import Image
import matplotlib as mpl


def compute_attention_rollout(attentions: Tuple[torch.Tensor, ...], discard_ratio: float = 0.15) -> np.ndarray:
    """Computes Multi-Layer Attention Rollout across all Vision Transformer layers.
    
    This avoids the 'attention sink' / register artifact in the final layer
    (where the CLS token dumps query weights into arbitrary edge/background patches),
    reconstructing the true diagnostic saliency map over the lesion.
    """
    num_layers = len(attentions)
    num_tokens = attentions[0].shape[-1]
    I = torch.eye(num_tokens)
    R = torch.eye(num_tokens)

    for l in range(num_layers):
        # Average across attention heads
        layer_attn = attentions[l][0].mean(dim=0).detach().cpu()
        
        # Suppress lowest background sink noise
        if discard_ratio > 0:
            flat = layer_attn.view(-1)
            thresh = torch.quantile(flat, discard_ratio)
            layer_attn = torch.where(layer_attn < thresh, torch.zeros_like(layer_attn), layer_attn)
        
        # Add residual identity connection and renormalize rows
        a_hat = 0.5 * layer_attn + 0.5 * I
        a_hat = a_hat / a_hat.sum(dim=-1, keepdim=True)
        R = torch.matmul(a_hat, R)
    
    # Extract [CLS] token's attention to all 196 patch tokens
    cls_attention = R[0, 1:].reshape(14, 14).numpy()
    
    # Smooth initial coarse grid to eliminate boxy square patch artifacts
    smoothed = ndimage.gaussian_filter(cls_attention, sigma=0.8)
    
    # Min-max normalize
    s_min, s_max = smoothed.min(), smoothed.max()
    if s_max - s_min > 1e-8:
        norm_map = (smoothed - s_min) / (s_max - s_min)
    else:
        norm_map = np.zeros((14, 14), dtype=np.float32)
        
    return norm_map


def compute_lesion_focus(heatmap: np.ndarray, threshold: float = 0.45) -> dict:
    """Computes normalized lesion centroid, bounding box, and recommended zoom scale.

    Uses the normalized [0, 1] Attention Rollout map to locate the highest-attention
    lesion region and estimate how large it is relative to the full image.
    """
    h, w = heatmap.shape[:2]
    if h == 0 or w == 0:
        return {
            "cx": 0.5,
            "cy": 0.5,
            "x_min": 0.0,
            "y_min": 0.0,
            "x_max": 1.0,
            "y_max": 1.0,
            "area_ratio": 1.0,
            "recommended_zoom": 1.0,
        }

    # Dynamic threshold captures the salient lesion core without wide background bleed
    adaptive_thresh = max(threshold, float(np.quantile(heatmap, 0.80)))
    mask = heatmap >= adaptive_thresh

    if not np.any(mask):
        peak_idx = int(np.argmax(heatmap))
        py, px = divmod(peak_idx, w)
        cx = (px + 0.5) / w
        cy = (py + 0.5) / h
        return {
            "cx": round(float(cx), 4),
            "cy": round(float(cy), 4),
            "x_min": round(max(0.0, float(cx - 0.15)), 4),
            "y_min": round(max(0.0, float(cy - 0.15)), 4),
            "x_max": round(min(1.0, float(cx + 0.15)), 4),
            "y_max": round(min(1.0, float(cy + 0.15)), 4),
            "area_ratio": 0.09,
            "recommended_zoom": 2.4,
        }

    ys, xs = np.where(mask)
    weights = heatmap[ys, xs]
    weight_sum = float(weights.sum())

    if weight_sum > 1e-8:
        cx = float(((xs + 0.5) * weights).sum() / weight_sum) / w
        cy = float(((ys + 0.5) * weights).sum() / weight_sum) / h
    else:
        cx = float((xs.mean() + 0.5) / w)
        cy = float((ys.mean() + 0.5) / h)

    x_min = float(xs.min()) / w
    x_max = float(xs.max() + 1) / w
    y_min = float(ys.min()) / h
    y_max = float(ys.max() + 1) / h

    box_w = max(x_max - x_min, 1.0 / w)
    box_h = max(y_max - y_min, 1.0 / h)
    area_ratio = float(box_w * box_h)
    box_span = max(box_w, box_h)

    # Recommend zooming in if the salient lesion occupies less than ~65% of the frame span
    if box_span < 0.65:
        recommended_zoom = min(4.0, max(1.0, 0.72 / max(box_span, 0.18)))
    else:
        recommended_zoom = 1.0

    return {
        "cx": round(cx, 4),
        "cy": round(cy, 4),
        "x_min": round(x_min, 4),
        "y_min": round(y_min, 4),
        "x_max": round(x_max, 4),
        "y_max": round(y_max, 4),
        "area_ratio": round(area_ratio, 4),
        "recommended_zoom": round(float(recommended_zoom), 2),
    }


def overlay_heatmap_on_image(
    original_pil_image: Image.Image,
    heatmap: np.ndarray,
    colormap_name: str = "turbo",
    alpha: float = 0.60,
    threshold: float = 0.18
) -> Image.Image:
    """Overlays a continuous, smoothed Grad-CAM / Attention heatmap onto the lesion.

    Args:
        original_pil_image: Original RGB lesion image.
        heatmap: 2D numpy array normalized in [0, 1].
        colormap_name: Matplotlib colormap ('turbo', 'jet', 'inferno', etc.)
        alpha: Maximum blending weight over salient focal zones.
        threshold: Minimum attention intensity before color overlay begins (keeps healthy skin clean).

    Returns:
        PIL Image with natural background skin and glowing lesion highlights.
    """
    orig_w, orig_h = original_pil_image.size

    # Upscale coarse heatmap to image resolution with high-order bicubic interpolation
    heatmap_img = Image.fromarray((np.clip(heatmap, 0, 1) * 255).astype(np.uint8))
    heatmap_resized = heatmap_img.resize((orig_w, orig_h), resample=Image.BICUBIC)
    h_arr = np.array(heatmap_resized, dtype=np.float32) / 255.0

    # Gentle spatial contour smoothing to eliminate any lingering blockiness
    sigma = max(orig_w, orig_h) / 80.0
    h_arr = ndimage.gaussian_filter(h_arr, sigma=sigma)
    h_min, h_max = h_arr.min(), h_arr.max()
    if h_max - h_min > 1e-8:
        h_arr = (h_arr - h_min) / (h_max - h_min)
    else:
        h_arr = np.zeros_like(h_arr)

    # Apply colormap
    colormap = mpl.colormaps[colormap_name]
    colored_heatmap = colormap(h_arr)[:, :, :3] * 255.0  # (H, W, 3)

    # Convert original image to numpy float RGB
    orig_np = np.array(original_pil_image.convert("RGB"), dtype=np.float32)

    # Dynamic alpha: keeps healthy/uninformative background skin natural,
    # while ramping up color intensity over diagnostic focal points
    alpha_mask = np.clip((h_arr - threshold) / (1.0 - threshold + 1e-8), 0.0, 1.0) ** 1.3
    alpha_mask = alpha_mask[:, :, np.newaxis] * alpha

    # Alpha blending
    blended = (1.0 - alpha_mask) * orig_np + alpha_mask * colored_heatmap
    blended = np.clip(blended, 0, 255).astype(np.uint8)

    return Image.fromarray(blended)

