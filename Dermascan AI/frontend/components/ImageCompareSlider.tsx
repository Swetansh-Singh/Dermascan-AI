"use client";

import { useState, useRef, useEffect } from "react";
import { SlidersHorizontal, Sparkles, Columns, SplitSquareVertical, Flame, RotateCcw } from "lucide-react";

interface ImageCompareSliderProps {
  originalSrc: string;
  gradcamSrc: string;
}

type ViewMode = "split" | "side-by-side" | "heatmap";

export default function ImageCompareSlider({
  originalSrc,
  gradcamSrc,
}: ImageCompareSliderProps) {
  const [mode, setMode] = useState<ViewMode>("split");
  const [sliderPos, setSliderPos] = useState<number>(50); // percentage 0 - 100
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [opacity, setOpacity] = useState<number>(95);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = (x / rect.width) * 100;
    setSliderPos(percent);
  };

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (isDragging) handleMove(e.clientX);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (isDragging && e.touches[0]) handleMove(e.touches[0].clientX);
    };
    const onStopDrag = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onStopDrag);
      window.addEventListener("touchmove", onTouchMove);
      window.addEventListener("touchend", onStopDrag);
    }
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onStopDrag);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onStopDrag);
    };
  }, [isDragging]);

  return (
    <div className="flex flex-col space-y-3.5">
      {/* Viewport Liquid Glass Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-xl liquid-glass-subtle text-xs">
        {/* Mode Selector */}
        <div className="flex items-center space-x-1 p-0.5 rounded-lg bg-black/40 border border-white/[0.08]">
          <button
            type="button"
            onClick={() => setMode("split")}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-medium text-xs transition-all duration-200 active:scale-[0.97] ${
              mode === "split"
                ? "liquid-glass-primary text-white font-bold shadow-md"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <SplitSquareVertical className="w-3.5 h-3.5" />
            <span>Split Slider</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("side-by-side")}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-medium text-xs transition-all duration-200 active:scale-[0.97] ${
              mode === "side-by-side"
                ? "liquid-glass-primary text-white font-bold shadow-md"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span>Side-by-Side</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("heatmap")}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-medium text-xs transition-all duration-200 active:scale-[0.97] ${
              mode === "heatmap"
                ? "liquid-glass-primary text-white font-bold shadow-md"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Attention Overlay</span>
          </button>
        </div>

        {/* Heatmap Opacity & Reset Controls */}
        <div className="flex items-center space-x-4 pr-1">
          <div className="flex items-center space-x-2 text-slate-300">
            <SlidersHorizontal className="w-3.5 h-3.5 text-sky-400" />
            <span className="text-[11px] font-mono">Opacity:</span>
            <input
              type="range"
              min="20"
              max="100"
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="w-20 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400"
            />
            <span className="font-mono text-[11px] text-sky-300 w-8">{opacity}%</span>
          </div>

          {mode === "split" && (
            <button
              onClick={() => setSliderPos(50)}
              title="Reset divider to center"
              className="p-1.5 rounded-lg liquid-glass-button text-slate-400 hover:text-white active:scale-[0.97] transition-all duration-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Animated Viewport Stage */}
      <div key={mode} className="animate-view-enter transition-all duration-300">
        {/* Mode 1: Split Slider (Native Aspect Ratio) */}
        {mode === "split" && (
          <div
            ref={containerRef}
            onMouseDown={handleMouseDown}
            onTouchStart={handleMouseDown}
            onClick={(e) => {
              if (!isDragging) handleMove(e.clientX);
            }}
            className="relative w-full max-w-[640px] mx-auto rounded-xl overflow-hidden liquid-glass shadow-2xl select-none cursor-ew-resize group hover:border-sky-500/30 transition-colors duration-300"
          >
            {/* Base Layer: Original Lesion */}
            <img
              src={originalSrc}
              alt="Original Skin Lesion"
              className="w-full h-auto block select-none pointer-events-none"
            />

            {/* Reveal Layer: Attention Rollout Heatmap */}
            <div
              className="absolute inset-0 overflow-hidden pointer-events-none"
              style={{
                clipPath: `polygon(${sliderPos}% 0, 100% 0, 100% 100%, ${sliderPos}% 100%)`,
                transition: isDragging ? "none" : "clip-path 400ms cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              <img
                src={gradcamSrc}
                alt="ViT Attention Rollout"
                className="w-full h-full object-cover pointer-events-none"
                style={{
                  opacity: opacity / 100,
                  transition: "opacity 200ms ease-out",
                }}
              />
            </div>

            {/* Luminous Optical Divider Bar */}
            <div
              className="absolute top-0 bottom-0 w-[2px] bg-gradient-to-b from-sky-400/40 via-white to-sky-400/40 shadow-[0_0_12px_rgba(56,189,248,0.9),0_0_2px_#ffffff] pointer-events-none"
              style={{
                left: `${sliderPos}%`,
                transition: isDragging ? "none" : "left 400ms cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              {/* Tactile Knurled Glass Circular Handle */}
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full liquid-glass border border-white/50 animate-glow-pulse flex items-center justify-center space-x-1 backdrop-blur-md cursor-ew-resize transition-transform duration-200 group-hover:scale-110 active:scale-95">
                <div className="w-0.5 h-3 bg-sky-300/80 rounded-full" />
                <div className="w-0.5 h-4 bg-white rounded-full shadow-[0_0_6px_#ffffff]" />
                <div className="w-0.5 h-3 bg-sky-300/80 rounded-full" />
              </div>
            </div>

            {/* Corner HUD Reticle Accents */}
            <div className="absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-white/30 pointer-events-none group-hover:border-sky-400/60 transition-colors duration-300" />
            <div className="absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-white/30 pointer-events-none group-hover:border-sky-400/60 transition-colors duration-300" />
            <div className="absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-white/30 pointer-events-none group-hover:border-sky-400/60 transition-colors duration-300" />
            <div className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-white/30 pointer-events-none group-hover:border-sky-400/60 transition-colors duration-300" />

            {/* Bottom Floating Glass Badges */}
            <div className="absolute bottom-3 left-3 pointer-events-none transform transition-transform duration-300 group-hover:translate-y-[-2px]">
              <span className="px-2.5 py-1 rounded-lg liquid-glass text-[10px] font-mono font-bold uppercase tracking-wider text-slate-200 shadow-md">
                Original Lesion
              </span>
            </div>
            <div className="absolute bottom-3 right-3 pointer-events-none transform transition-transform duration-300 group-hover:translate-y-[-2px]">
              <span className="px-2.5 py-1 rounded-lg liquid-glass text-[10px] font-mono font-bold uppercase tracking-wider text-sky-300 border-sky-400/30 flex items-center space-x-1.5 shadow-md">
                <Sparkles className="w-3 h-3 text-sky-400 animate-pulse" />
                <span>Attention Rollout</span>
              </span>
            </div>
          </div>
        )}

        {/* Mode 2: Side-by-Side Comparison */}
        {mode === "side-by-side" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Card 1: Original */}
            <div className="group relative rounded-xl overflow-hidden liquid-glass shadow-xl hover:shadow-sky-500/10 hover:border-sky-500/40 transition-all duration-300">
              <div className="overflow-hidden">
                <img
                  src={originalSrc}
                  alt="Original Lesion"
                  className="w-full h-auto block select-none"
                />
              </div>
              <div className="absolute top-2.5 left-2.5 w-2.5 h-2.5 border-t border-l border-white/30 pointer-events-none group-hover:border-sky-400/60 transition-colors duration-300" />
              <div className="absolute bottom-2.5 right-2.5 w-2.5 h-2.5 border-b border-r border-white/30 pointer-events-none group-hover:border-sky-400/60 transition-colors duration-300" />
              <div className="absolute bottom-3 left-3 transform transition-transform duration-300 group-hover:translate-y-[-2px]">
                <span className="px-2.5 py-1 rounded-lg liquid-glass text-[10px] font-mono font-bold uppercase tracking-wider text-white shadow-md">
                  Original Lesion
                </span>
              </div>
            </div>

            {/* Card 2: Attention Saliency (Staggered Entrance) */}
            <div
              className="group relative rounded-xl overflow-hidden liquid-glass shadow-xl hover:shadow-sky-500/10 hover:border-sky-500/40 transition-all duration-300 animate-view-enter"
              style={{ animationDelay: "60ms" }}
            >
              <div className="overflow-hidden">
                <img
                  src={gradcamSrc}
                  alt="Attention Saliency"
                  className="w-full h-auto block select-none"
                  style={{
                    opacity: opacity / 100,
                    transition: "opacity 200ms ease-out",
                  }}
                />
              </div>
              <div className="absolute top-2.5 right-2.5 w-2.5 h-2.5 border-t border-r border-white/30 pointer-events-none group-hover:border-sky-400/60 transition-colors duration-300" />
              <div className="absolute bottom-2.5 left-2.5 w-2.5 h-2.5 border-b border-l border-white/30 pointer-events-none group-hover:border-sky-400/60 transition-colors duration-300" />
              <div className="absolute bottom-3 left-3 transform transition-transform duration-300 group-hover:translate-y-[-2px]">
                <span className="px-2.5 py-1 rounded-lg liquid-glass text-[10px] font-mono font-bold uppercase tracking-wider text-sky-300 border-sky-400/30 flex items-center space-x-1.5 shadow-md">
                  <Sparkles className="w-3 h-3 text-sky-400 animate-pulse" />
                  <span>Attention Saliency</span>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Mode 3: Attention Overlay Only */}
        {mode === "heatmap" && (
          <div className="relative w-full max-w-[640px] mx-auto rounded-xl overflow-hidden liquid-glass shadow-2xl group hover:border-amber-500/30 transition-colors duration-300">
            {/* Base Anatomical Lesion */}
            <img
              src={originalSrc}
              alt="Base Skin Lesion"
              className="w-full h-auto block select-none pointer-events-none"
            />

            {/* Heatmap Overlay with Organic Breathing and Opacity Blending */}
            <div className="absolute inset-0 pointer-events-none">
              <img
                src={gradcamSrc}
                alt="ViT Attention Heatmap Overlay"
                className="w-full h-full object-cover animate-heat-breathe pointer-events-none"
                style={{
                  opacity: opacity / 100,
                  transition: "opacity 200ms ease-out",
                }}
              />
            </div>

            {/* Subtle Diagnostic Radar Scanning Sweep */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl opacity-20">
              <div className="w-full h-28 bg-gradient-to-b from-transparent via-amber-300/30 to-transparent animate-radar-sweep pointer-events-none" />
            </div>

            {/* Corner HUD Reticle Accents */}
            <div className="absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-amber-400/40 pointer-events-none" />
            <div className="absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-amber-400/40 pointer-events-none" />
            <div className="absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-amber-400/40 pointer-events-none" />
            <div className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-amber-400/40 pointer-events-none" />

            {/* Floating Diagnosis Badge */}
            <div className="absolute bottom-3 left-3 pointer-events-none transform transition-transform duration-300 group-hover:translate-y-[-2px]">
              <span className="px-3 py-1.5 rounded-lg liquid-glass text-xs font-mono font-bold text-white flex items-center space-x-2 border-amber-400/30 shadow-lg">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
                <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                <span>Diagnostic Rollout Overlay</span>
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
