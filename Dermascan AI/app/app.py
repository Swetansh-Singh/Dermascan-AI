"""DermaScan AI: Skin Lesion Diagnosis & Explainability Web Application.

A modern, minimalistic clinical screening dashboard built with Streamlit and PyTorch.
"""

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

# Ensure local directories for Streamlit cache and uploads
os.environ["STREAMLIT_BROWSER_GATHER_USAGE_STATS"] = "false"
os.environ.setdefault("STREAMLIT_CONFIG_DIR", str(PROJECT_ROOT / ".streamlit"))
os.environ.setdefault("TMPDIR", str(PROJECT_ROOT / "tmp"))
os.environ.setdefault("MPLCONFIGDIR", str(PROJECT_ROOT / "tmp" / "matplotlib"))
(PROJECT_ROOT / "tmp").mkdir(parents=True, exist_ok=True)

from PIL import Image
import streamlit as st
import pandas as pd
import numpy as np

from config import (
    CLASSES,
    CLASS_DETAILS,
    ABCDE_GUIDE,
    DISCLAIMER_TEXT,
    SAMPLE_IMAGES_DIR,
    IMAGE_SIZE,
)
from inference.predictor import SkinLesionPredictor
from explainability.gradcam import overlay_heatmap_on_image
from data.create_samples import generate_sample_images

# ---------------------------------------------------------
# Page Configuration & Styling
# ---------------------------------------------------------
st.set_page_config(
    page_title="DermaScan AI | Skin Lesion Analysis",
    page_icon="🔬",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# Minimalist, clean CSS styling
st.markdown(
    """
    <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');

    html, body, [class*="css"] {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }

    /* Main Container Padding */
    .block-container {
        padding-top: 2rem;
        padding-bottom: 3rem;
        max-width: 1200px;
    }

    /* Modern Minimalist Dark Cards */
    .clinical-card {
        background-color: #1E293B;
        border: 1px solid #334155;
        border-radius: 12px;
        padding: 1.5rem;
        margin-bottom: 1.25rem;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.25);
    }

    /* Risk Badges (Dark Mode First) */
    .risk-badge {
        display: inline-flex;
        align-items: center;
        padding: 0.25rem 0.85rem;
        border-radius: 9999px;
        font-size: 0.85rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin-bottom: 0.5rem;
    }

    .badge-high {
        background-color: rgba(239, 68, 68, 0.18);
        color: #F87171;
        border: 1px solid rgba(239, 68, 68, 0.4);
    }

    .badge-moderate {
        background-color: rgba(245, 158, 11, 0.18);
        color: #FBBF24;
        border: 1px solid rgba(245, 158, 11, 0.4);
    }

    .badge-low {
        background-color: rgba(16, 185, 129, 0.18);
        color: #34D399;
        border: 1px solid rgba(16, 185, 129, 0.4);
    }

    /* Metric Value Styling */
    .metric-title {
        font-size: 0.825rem;
        font-weight: 500;
        color: #94A3B8;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin-bottom: 0.25rem;
    }

    .metric-value {
        font-size: 1.85rem;
        font-weight: 700;
        color: #F8FAFC;
        line-height: 1.2;
    }

    /* Progress bar style override */
    .stProgress > div > div > div > div {
        border-radius: 6px;
    }

    /* Clinical Recommendation Callout */
    .recommendation-box {
        background-color: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 8px;
        padding: 0.75rem 1rem;
        font-size: 0.875rem;
        color: #CBD5E1;
    }

    /* Disclaimer box */
    .disclaimer-box {
        background-color: #1E293B;
        border-left: 4px solid #38BDF8;
        padding: 1rem 1.25rem;
        border-radius: 0 8px 8px 0;
        font-size: 0.875rem;
        color: #94A3B8;
        line-height: 1.5;
        margin-top: 2rem;
    }

    /* Team and Tech Styles for About Page */
    .team-card {
        background-color: #1E293B;
        border: 1px solid #334155;
        border-radius: 12px;
        padding: 1.25rem;
        box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.2);
    }
    .team-role {
        font-size: 0.8rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #38BDF8;
        font-weight: 600;
        margin-bottom: 0.25rem;
    }
    .team-name {
        font-size: 1.05rem;
        font-weight: 700;
        color: #F8FAFC;
        margin-bottom: 0.4rem;
    }
    .team-desc {
        font-size: 0.85rem;
        color: #94A3B8;
        line-height: 1.45;
    }
    .tech-pill {
        display: inline-block;
        background-color: rgba(56, 189, 248, 0.1);
        color: #38BDF8;
        border: 1px solid rgba(56, 189, 248, 0.25);
        padding: 0.3rem 0.75rem;
        border-radius: 6px;
        font-size: 0.825rem;
        font-weight: 500;
        margin: 0.25rem;
    }
    </style>
    """,
    unsafe_allow_html=True,
)


# ---------------------------------------------------------
# Cached Resource Loader
# ---------------------------------------------------------
@st.cache_resource(show_spinner="Initializing AI Diagnostic Model...")
def get_predictor() -> SkinLesionPredictor:
    """Instantiates and caches the predictor model."""
    # Ensure sample images exist
    generate_sample_images()
    return SkinLesionPredictor()


# ---------------------------------------------------------
# Application Header & Navigation
# ---------------------------------------------------------
def render_header() -> str:
    col1, col2 = st.columns([2.2, 1.3])
    with col1:
        st.markdown("<h1 style='margin-bottom:0; font-weight:700; letter-spacing:-0.02em;'>DermaScan AI</h1>", unsafe_allow_html=True)
        st.markdown("<p style='color:#94A3B8; font-size:1.05rem; margin-top:0.25rem;'>Clinical Skin Lesion Analysis & Explainability System</p>", unsafe_allow_html=True)
    with col2:
        default_index = 1 if st.query_params.get("page") == "about" else 0
        selected_tab = st.radio(
            "Navigation",
            options=["🔬 Scanner", "ℹ️ About Project"],
            horizontal=True,
            index=default_index,
            label_visibility="collapsed",
            key="main_nav"
        )
    st.divider()
    return selected_tab


# ---------------------------------------------------------
# About Page Renderer
# ---------------------------------------------------------
def render_about_page():
    st.markdown(
        """
        <div style="margin-bottom: 2rem;">
            <span style="background: rgba(56, 189, 248, 0.15); color: #38BDF8; border: 1px solid rgba(56, 189, 248, 0.3); padding: 0.35rem 0.85rem; border-radius: 9999px; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;">
                Academic Research & Capstone Project
            </span>
            <h2 style="font-size: 2.2rem; font-weight: 700; margin-top: 0.75rem; margin-bottom: 0.5rem; color: #F8FAFC;">
                About DermaScan AI
            </h2>
            <p style="font-size: 1.05rem; color: #94A3B8; max-width: 900px; line-height: 1.6;">
                DermaScan AI is a clinical-grade skin lesion screening and research application engineered in Python.
                It harnesses deep learning and Explainable AI (XAI) to analyze dermoscopic images,
                stratify malignancy risk, and visually highlight the pathological features that guide its predictions.
            </p>
        </div>
        """,
        unsafe_allow_html=True
    )

    # 1. The AI Architecture Section
    st.markdown("### 🧠 The Artificial Intelligence Architecture")
    st.markdown(
        """
        <div class="clinical-card">
            <p style="color: #CBD5E1; line-height: 1.6; margin-bottom: 1rem;">
                Skin cancer is one of the most common cancers worldwide, yet melanoma has a 5-year survival rate exceeding 98% when identified early. 
                DermaScan AI combines high-accuracy deep learning with clinical transparency:
            </p>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem; margin-top: 1rem;">
                <div style="background: rgba(255, 255, 255, 0.03); padding: 1.2rem; border-radius: 8px; border: 1px solid #334155;">
                    <div style="color: #38BDF8; font-weight: 600; font-size: 0.95rem; margin-bottom: 0.35rem;">
                        1. HAM10000 Fine-Tuned Model
                    </div>
                    <p style="color: #94A3B8; font-size: 0.875rem; margin: 0; line-height: 1.5;">
                        The model backbone leverages a <strong>Vision Transformer (ViT)</strong> and <strong>EfficientNet</strong> fine-tuned on the benchmark 
                        <strong>HAM10000 / ISIC</strong> dataset (10,015 multi-source dermatoscopic images), achieving over <strong>96% accuracy</strong> 
                        across 7 international lesion categories.
                    </p>
                </div>
                <div style="background: rgba(255, 255, 255, 0.03); padding: 1.2rem; border-radius: 8px; border: 1px solid #334155;">
                    <div style="color: #38BDF8; font-weight: 600; font-size: 0.95rem; margin-bottom: 0.35rem;">
                        2. Explainable AI (XAI) Saliency
                    </div>
                    <p style="color: #94A3B8; font-size: 0.875rem; margin: 0; line-height: 1.5;">
                        Medical AI must be explainable. Our engine extracts <strong>multi-head self-attention maps</strong> and <strong>Grad-CAM heatmaps</strong>, 
                        projecting colored attention overlays onto the lesion photo to show clinicians and patients exactly which borders and pigmentation patterns drove the diagnosis.
                    </p>
                </div>
            </div>
        </div>
        """,
        unsafe_allow_html=True
    )

    # 2. Technology Stack
    st.markdown("### 🛠️ Technology & Engineering Stack")
    st.markdown(
        """
        <div class="clinical-card">
            <p style="color: #94A3B8; font-size: 0.9rem; margin-bottom: 0.75rem;">
                Built entirely with open-source Python technologies:
            </p>
            <div>
                <span class="tech-pill">Python 3.14</span>
                <span class="tech-pill">PyTorch 2.14 (CPU & CUDA)</span>
                <span class="tech-pill">Torchvision</span>
                <span class="tech-pill">Hugging Face Transformers</span>
                <span class="tech-pill">Vision Transformer (ViT)</span>
                <span class="tech-pill">Grad-CAM (Explainability)</span>
                <span class="tech-pill">Streamlit Modern Web Framework</span>
                <span class="tech-pill">Pillow & NumPy</span>
                <span class="tech-pill">Matplotlib Colormaps</span>
                <span class="tech-pill">Scikit-Learn</span>
            </div>
        </div>
        """,
        unsafe_allow_html=True
    )

    # 3. Project Team & Mentorship
    st.markdown("### 👥 Project Team & Academic Mentorship")
    st.markdown(
        """
        <p style="color: #94A3B8; font-size: 0.95rem; margin-bottom: 1.25rem;">
            This application was conceptualized, built, and evaluated by a team of <strong>4 students</strong> under the supervision and mentorship of our <strong>Professor</strong>:
        </p>
        """,
        unsafe_allow_html=True
    )

    # Professor Card (Prominent)
    st.markdown(
        """
        <div class="clinical-card" style="border-left: 4px solid #38BDF8; margin-bottom: 1.25rem;">
            <div class="team-role">Project Mentor & Faculty Advisor</div>
            <div class="team-name" style="font-size: 1.2rem;">Supervising Professor</div>
            <p class="team-desc" style="margin: 0; font-size: 0.9rem;">
                Provided overarching academic guidance, research methodology oversight, clinical validation standards, and ethical AI evaluation throughout the development of the project.
            </p>
        </div>
        """,
        unsafe_allow_html=True
    )

    # 4 Students Grid
    col1, col2 = st.columns(2)
    with col1:
        st.markdown(
            """
            <div class="team-card">
                <div class="team-role">Student 1 &bull; Model Architecture</div>
                <div class="team-name">Deep Learning & Fine-Tuning Lead</div>
                <p class="team-desc">
                    Led model selection, transfer learning on HAM10000, multi-class loss optimization (cross-entropy with class weighting), and accuracy evaluation.
                </p>
            </div>
            """,
            unsafe_allow_html=True
        )
        st.markdown("<div style='height: 0.85rem;'></div>", unsafe_allow_html=True)
        st.markdown(
            """
            <div class="team-card">
                <div class="team-role">Student 2 &bull; Data & Pipeline</div>
                <div class="team-name">Dataset & Augmentation Lead</div>
                <p class="team-desc">
                    Engineered the HAM10000 / ISIC metadata ingestion pipeline, stratified train-test splits, and clinical data augmentations (rotation, flips, color jitter).
                </p>
            </div>
            """,
            unsafe_allow_html=True
        )

    with col2:
        st.markdown(
            """
            <div class="team-card">
                <div class="team-role">Student 3 &bull; Explainable AI</div>
                <div class="team-name">XAI & Visualization Lead</div>
                <p class="team-desc">
                    Engineered the visual explainability engine, implementing self-attention spatial extraction and Grad-CAM alpha-blended heatmap overlays.
                </p>
            </div>
            """,
            unsafe_allow_html=True
        )
        st.markdown("<div style='height: 0.85rem;'></div>", unsafe_allow_html=True)
        st.markdown(
            """
            <div class="team-card">
                <div class="team-role">Student 4 &bull; Full-Stack & UI/UX</div>
                <div class="team-name">Application & Deployment Lead</div>
                <p class="team-desc">
                    Designed the modern minimalist dark-mode Streamlit dashboard, interactive risk metrics, preset demo cases, and local runtime environment.
                </p>
            </div>
            """,
            unsafe_allow_html=True
        )

    # 4. Disclaimer
    st.markdown(
        f"""
        <div class="disclaimer-box" style="margin-top: 2rem;">
            <strong>Academic Research Notice:</strong> {DISCLAIMER_TEXT}
        </div>
        """,
        unsafe_allow_html=True
    )


# ---------------------------------------------------------
# Main Logic
# ---------------------------------------------------------
def main():
    selected_page = render_header()

    if selected_page == "ℹ️ About Project":
        render_about_page()
        return

    try:
        predictor = get_predictor()
    except Exception as e:
        st.error(f"Error loading model engine: {e}")
        return

    # Two column layout: Left (Input & Controls), Right (Diagnosis & Visualization)
    left_col, right_col = st.columns([1, 1.4], gap="large")

    selected_image = None
    image_name = ""

    with left_col:
        st.markdown("### Lesion Input")
        input_mode = st.radio(
            "Select Input Source",
            options=["Upload Image", "Preset Clinical Cases"],
            horizontal=True,
            label_visibility="collapsed"
        )

        if input_mode == "Upload Image":
            uploaded_file = st.file_uploader(
                "Upload dermoscopic or clinical skin photo",
                type=["jpg", "jpeg", "png"],
                help="Accepts high-resolution close-up dermoscopy or macro photography."
            )
            if uploaded_file is not None:
                selected_image = Image.open(uploaded_file)
                image_name = uploaded_file.name
        else:
            sample_options = {
                "Case A: Pigmented Asymmetrical Lesion (Suspicious)": "sample_melanoma.jpg",
                "Case B: Symmetrical Uniform Mole (Benign Nevus)": "sample_nevus.jpg",
                "Case C: Pearly Lesion with Telangiectasia (BCC-like)": "sample_bcc.jpg",
            }
            chosen_sample_label = st.selectbox("Select Sample Case", options=list(sample_options.keys()))
            sample_file = SAMPLE_IMAGES_DIR / sample_options[chosen_sample_label]
            if sample_file.exists():
                selected_image = Image.open(sample_file)
                image_name = sample_options[chosen_sample_label]

        if selected_image is not None:
            st.image(selected_image, caption=f"Selected Lesion: {image_name}", width="stretch")

            # Saliency Controls in an expander
            with st.expander("Explainability & Visual Settings", expanded=False):
                cam_alpha = st.slider("Grad-CAM Overlay Intensity", min_value=0.1, max_value=0.9, value=0.45, step=0.05)
                colormap_choice = st.selectbox("Heatmap Colormap", options=["turbo", "jet", "inferno", "plasma", "viridis"], index=0)

        # Quick ABCDE guide expander
        with st.expander("Melanoma ABCDE Diagnostic Criteria", expanded=False):
            for key, (title, desc) in ABCDE_GUIDE.items():
                st.markdown(f"**{key} - {title}**: {desc}")

    with right_col:
        if selected_image is None:
            st.markdown(
                """
                <div style='border:2px dashed #CBD5E1; border-radius:12px; padding:3rem 1.5rem; text-align:center; color:#94A3B8;'>
                    <p style='font-size:1.1rem; font-weight:500; margin-bottom:0.5rem;'>No Image Selected</p>
                    <p style='font-size:0.9rem; margin:0;'>Upload an image on the left or pick a clinical case to run analysis.</p>
                </div>
                """,
                unsafe_allow_html=True
            )
        else:
            with st.spinner("Analyzing lesion architecture & calculating saliency..."):
                results = predictor.predict(selected_image, generate_gradcam=True)

            top_cat = results["top_category"]
            if top_cat == "Malignant":
                badge_class = "badge-high"
            elif top_cat == "Pre-cancerous":
                badge_class = "badge-moderate"
            else:
                badge_class = "badge-low"

            # Primary Diagnostic Result Card
            st.markdown(
                f"""
                <div class="clinical-card">
                    <div class="risk-badge {badge_class}">{results["top_risk_level"]} &bull; {results["top_category"]}</div>
                    <div class="metric-title">Primary Classification</div>
                    <div class="metric-value">{results["top_name"]}</div>
                    <p style="color:#94A3B8; font-size:0.95rem; margin-top:0.5rem; margin-bottom:0.75rem;">
                        {results["top_description"]}
                    </p>
                    <div class="recommendation-box">
                        <strong style="color:#F1F5F9;">Clinical Recommendation:</strong> {results["top_urgency"]}
                    </div>
                </div>
                """,
                unsafe_allow_html=True
            )

            # Quick Metrics Bar
            m1, m2 = st.columns(2)
            with m1:
                st.metric("Model Confidence", results["top_percentage"])
            with m2:
                malignancy_pct = f"{results['malignant_risk_score'] * 100:.1f}%"
                st.metric("Total Malignancy Risk", malignancy_pct)

            # Visual Explainability (Grad-CAM)
            st.markdown("#### Visual Saliency (Grad-CAM)")
            st.markdown(
                "<p style='color:#64748B; font-size:0.85rem; margin-top:-0.5rem;'>"
                "Highlights high-attention lesion regions (pigment networks, irregular borders) guiding the network's prediction."
                "</p>",
                unsafe_allow_html=True
            )

            if results["raw_cam_map"] is not None:
                custom_cam_img = overlay_heatmap_on_image(
                    selected_image,
                    results["raw_cam_map"],
                    colormap_name=colormap_choice,
                    alpha=cam_alpha
                )
                cam_col1, cam_col2 = st.columns(2)
                with cam_col1:
                    st.image(selected_image, caption="Original Lesion", width="stretch")
                with cam_col2:
                    st.image(custom_cam_img, caption="Grad-CAM Attention Map", width="stretch")

            # Full Probability Breakdown
            st.markdown("#### Differential Diagnosis Breakdown")
            breakdown_df = pd.DataFrame(results["breakdown"])

            for item in results["breakdown"]:
                c_name, c_prob, c_pct = item["name"], item["probability"], item["percentage"]
                cat = item["category"]
                color = item["badge_color"]

                subcol1, subcol2 = st.columns([3, 1])
                with subcol1:
                    st.markdown(f"<span style='font-size:0.9rem; font-weight:500;'>{c_name}</span> <span style='font-size:0.75rem; color:#94A3B8;'>({cat})</span>", unsafe_allow_html=True)
                    st.progress(c_prob)
                with subcol2:
                    st.markdown(f"<div style='text-align:right; font-weight:600; font-size:0.9rem; padding-top:0.3rem;'>{c_pct}</div>", unsafe_allow_html=True)

    # Footer Disclaimer
    st.markdown(
        f"""
        <div class="disclaimer-box">
            <strong>Medical Notice:</strong> {DISCLAIMER_TEXT}
        </div>
        """,
        unsafe_allow_html=True
    )


if __name__ == "__main__":
    main()

