"""About Page for DermaScan AI."""

import os
import sys
from pathlib import Path

# Add project root to sys.path
PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

for sp in PROJECT_ROOT.glob(".venv/lib*/python*/site-packages"):
    if str(sp) not in sys.path:
        sys.path.insert(0, str(sp))

import streamlit as st

# Import the shared about page renderer from main app
sys.path.insert(0, str(PROJECT_ROOT / "app"))
from app import render_about_page, render_header

def main():
    render_about_page()

if __name__ == "__main__":
    main()

