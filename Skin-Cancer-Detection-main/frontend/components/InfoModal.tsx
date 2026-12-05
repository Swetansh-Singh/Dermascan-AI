"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { InfoPanelType } from "./TopBars";

interface InfoModalProps {
  panel: InfoPanelType;
  highlightLetter?: string | null;
  onClose: () => void;
}

const ABCDE_ITEMS = [
  {
    letter: "A",
    title: "Asymmetry",
    desc: "One half of the spot does not match the other half in shape or structure.",
    accent: "bg-[#FCA5A5]/15 text-[#FCA5A5] border-[#FCA5A5]/30",
  },
  {
    letter: "B",
    title: "Border",
    desc: "Edges are irregular, notched, jagged, or blurred rather than smooth.",
    accent: "bg-[#FDE68A]/15 text-[#FDE68A] border-[#FDE68A]/30",
  },
  {
    letter: "C",
    title: "Color",
    desc: "Multiple shades within one lesion (tan, brown, black, red, white, or blue).",
    accent: "bg-[#C4B5FD]/15 text-[#C4B5FD] border-[#C4B5FD]/30",
  },
  {
    letter: "D",
    title: "Diameter",
    desc: "Larger than 6 mm across (pencil eraser), though early melanomas can be smaller.",
    accent: "bg-[#BAE6FD]/15 text-[#BAE6FD] border-[#BAE6FD]/30",
  },
  {
    letter: "E",
    title: "Evolving",
    desc: "Any change in size, shape, color, elevation, bleeding, or itching over time.",
    accent: "bg-[#A7F3D0]/15 text-[#A7F3D0] border-[#A7F3D0]/30",
  },
];

export default function InfoModal({ panel, highlightLetter, onClose }: InfoModalProps) {
  useEffect(() => {
    if (!panel) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [panel, onClose]);

  if (!panel) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-canvas/80 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-surface border border-line rounded-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Flat Header */}
        <div className="px-5 py-3.5 border-b border-line flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-primary">
            {panel === "abcde" && "ABCDE Melanoma Criteria"}
            {panel === "about" && "About DermaScan AI"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-ink-secondary hover:text-ink-primary hover:bg-subtle transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5">
          {panel === "abcde" && (
            <div className="space-y-2.5">
              <p className="text-xs text-ink-secondary leading-relaxed pb-1">
                <span className="text-ink-primary font-medium">ABCDE</span> is a simple 5-point
                checklist used to inspect a skin spot and spot warning signs of skin cancer
                (especially melanoma).
              </p>
              {ABCDE_ITEMS.map((item) => {
                const isHighlighted = highlightLetter === item.letter;
                return (
                  <div
                    key={item.letter}
                    className={`flex items-start space-x-3 p-3 rounded-lg border ${
                      isHighlighted
                        ? "bg-subtle border-pastel-sky/50"
                        : "bg-canvas border-line"
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-md border flex items-center justify-center font-mono text-xs font-bold shrink-0 ${item.accent}`}
                    >
                      {item.letter}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-ink-primary">{item.title}</p>
                      <p className="text-xs text-ink-secondary mt-0.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {panel === "about" && (
            <div className="space-y-3 text-xs text-ink-secondary leading-relaxed">
              <div className="p-3.5 rounded-lg bg-canvas border border-line space-y-1.5">
                <p className="text-ink-primary font-semibold">Model & Explainability</p>
                <p>
                  Uses a fine-tuned Vision Transformer (ViT-B/16) trained on the HAM10000
                  dermatoscopy dataset paired with Multi-Layer Attention Rollout saliency maps.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-lg bg-canvas border border-line">
                  <p className="text-[10px] font-mono uppercase text-ink-muted">Inference</p>
                  <p className="text-ink-primary font-medium mt-0.5">Local CPU · FastAPI</p>
                </div>
                <div className="p-3 rounded-lg bg-canvas border border-line">
                  <p className="text-[10px] font-mono uppercase text-ink-muted">Classes</p>
                  <p className="text-ink-primary font-medium mt-0.5">7 ISIC / HAM10000</p>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#FCA5A5]/10 border border-[#FCA5A5]/25 text-[#FCA5A5]">
                Educational & research screening prototype only. Not a medical diagnosis — consult
                a dermatologist for any concerning skin lesion.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
