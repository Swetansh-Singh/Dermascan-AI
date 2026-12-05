"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import TopBars, { InfoPanelType } from "@/components/TopBars";
import InfoModal from "@/components/InfoModal";
import { LESION_CLASS_MAP } from "@/lib/lesionClasses";
import {
  AnalysisResponse,
  HeatmapViewMode,
  getCachedAnalysis,
  setCachedResult,
  setCachedViewPrefs,
} from "@/lib/analysisCache";
import {
  FolderOpen,
  ClipboardPaste,
  ImagePlus,
  RotateCcw,
  Loader2,
  AlertCircle,
  Info,
  AlertTriangle,
  Stethoscope,
  ShieldCheck,
  ArrowUpRight,
  MoveHorizontal,
  ZoomIn,
  ZoomOut,
  Crosshair,
} from "lucide-react";

function getCategoryStyles(category: "Malignant" | "Pre-cancerous" | "Benign") {
  if (category === "Malignant") {
    return {
      pill: "bg-[#FCA5A5]/15 text-[#FCA5A5] border-[#FCA5A5]/30",
      bar: "bg-[#FCA5A5]",
      dot: "bg-[#FCA5A5]",
      text: "text-[#FCA5A5]",
    };
  }
  if (category === "Pre-cancerous") {
    return {
      pill: "bg-[#FDE68A]/15 text-[#FDE68A] border-[#FDE68A]/30",
      bar: "bg-[#FDE68A]",
      dot: "bg-[#FDE68A]",
      text: "text-[#FDE68A]",
    };
  }
  return {
    pill: "bg-[#A7F3D0]/15 text-[#A7F3D0] border-[#A7F3D0]/30",
    bar: "bg-[#A7F3D0]",
    dot: "bg-[#A7F3D0]",
    text: "text-[#A7F3D0]",
  };
}

export default function HomePage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sliderBoxRef = useRef<HTMLDivElement>(null);

  const initialCache = getCachedAnalysis();

  const [activePanel, setActivePanel] = useState<InfoPanelType>(null);
  const [highlightLetter, setHighlightLetter] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pasteHint, setPasteHint] = useState<string | null>(null);

  const [result, setResult] = useState<AnalysisResponse | null>(initialCache.result);
  const [viewMode, setViewMode] = useState<HeatmapViewMode>(initialCache.viewMode);
  const [splitPosition, setSplitPosition] = useState<number>(initialCache.splitPosition);
  const [heatmapOpacity, setHeatmapOpacity] = useState<number>(initialCache.heatmapOpacity);
  const [zoom, setZoom] = useState<number>(initialCache.zoom);
  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  // Sync view preferences to in-memory SPA cache (auto-cleared on full refresh)
  useEffect(() => {
    setCachedViewPrefs(viewMode, splitPosition, heatmapOpacity, zoom);
  }, [viewMode, splitPosition, heatmapOpacity, zoom]);

  // Measure image viewport box so zoom centers accurately on lesion coordinates
  useEffect(() => {
    const el = sliderBoxRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setViewportSize({ width: rect.width, height: rect.height });
    };
    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [result]);

  const updateSliderFromClientX = useCallback((clientX: number) => {
    const el = sliderBoxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPosition(Math.max(0, Math.min(100, pct)));
  }, []);

  useEffect(() => {
    if (!isDraggingSlider) return;

    const onPointerMove = (e: PointerEvent) => {
      updateSliderFromClientX(e.clientX);
    };
    const onPointerUp = () => setIsDraggingSlider(false);

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [isDraggingSlider, updateSliderFromClientX]);

  const analyzeFile = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please select or paste a valid image file (JPG, PNG).");
      return;
    }

    setIsLoading(true);
    setError(null);
    setPasteHint(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("http://localhost:8000/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || `Server error (${res.status})`);
      }

      const data: AnalysisResponse = await res.json();
      setCachedResult(data);
      setResult(data);
      setViewMode("split");
      setSplitPosition(50);

      // Automatically zoom in if the lesion is small compared to the full image
      const recZoom = data.lesion_focus?.recommended_zoom ?? 1;
      setZoom(recZoom >= 1.3 ? recZoom : 1);
    } catch (err: any) {
      setError(err.message || "Could not analyze image. Ensure backend is running.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Global Ctrl+V / Cmd+V paste support anywhere on the page
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const blob = items[i].getAsFile();
          if (blob) {
            e.preventDefault();
            const pastedFile = new File([blob], "pasted-lesion.png", {
              type: blob.type || "image/png",
            });
            setActivePanel(null);
            analyzeFile(pastedFile);
            return;
          }
        }
      }
    };

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [analyzeFile]);

  const handlePasteButton = async () => {
    setError(null);
    setPasteHint(null);

    if (!navigator.clipboard || !navigator.clipboard.read) {
      setPasteHint("Press Ctrl + V to paste an image from your clipboard.");
      return;
    }

    try {
      const clipboardItems = await navigator.clipboard.read();
      for (const item of clipboardItems) {
        const imageType = item.types.find((t) => t.startsWith("image/"));
        if (imageType) {
          const blob = await item.getType(imageType);
          const file = new File([blob], "pasted-lesion.png", { type: imageType });
          analyzeFile(file);
          return;
        }
      }
      setPasteHint("No image found in clipboard. Copy an image first or press Ctrl + V.");
    } catch {
      setPasteHint("Press Ctrl + V anywhere on this page to paste your image.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      analyzeFile(file);
    }
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      analyzeFile(file);
    }
  };

  const handleReset = () => {
    setCachedResult(null);
    setResult(null);
    setError(null);
    setPasteHint(null);
    setViewMode("split");
    setSplitPosition(50);
    setZoom(1);
  };

  const handleOpenPanel = (panel: InfoPanelType, letter?: string) => {
    setActivePanel(panel);
    setHighlightLetter(letter ?? null);
  };

  const clampZoom = (z: number) => Math.round(Math.max(1, Math.min(4, z)) * 10) / 10;

  const focusTargetZoom = useMemo(() => {
    const rec = result?.lesion_focus?.recommended_zoom ?? 1;
    return rec >= 1.3 ? rec : 2.2;
  }, [result]);

  const handleToggleFocusZoom = () => {
    if (zoom > 1.05) {
      setZoom(1);
    } else {
      setZoom(focusTargetZoom);
    }
  };

  const handleWheelZoom = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.3 : -0.3;
    setZoom((prev) => clampZoom(prev + delta));
  };

  // Compute clamped translation so zooming centers the detected lesion cleanly in the frame
  const imageTransformStyle = useMemo(() => {
    if (zoom <= 1.01) {
      return {
        transform: "translate(0px, 0px) scale(1)",
        transformOrigin: "center center",
        transition: "transform 220ms ease-out",
      };
    }

    const cw = viewportSize.width;
    const ch = viewportSize.height;
    const cx = result?.lesion_focus?.cx ?? 0.5;
    const cy = result?.lesion_focus?.cy ?? 0.5;
    const imgW = result?.images?.width ?? 1;
    const imgH = result?.images?.height ?? 1;

    if (cw <= 0 || ch <= 0 || imgW <= 0 || imgH <= 0) {
      return {
        transform: `scale(${zoom})`,
        transformOrigin: `${cx * 100}% ${cy * 100}%`,
        transition: "transform 220ms ease-out",
      };
    }

    const fitScale = Math.min(cw / imgW, ch / imgH);
    const rw = imgW * fitScale;
    const rh = imgH * fitScale;
    const ox = (cw - rw) / 2;
    const oy = (ch - rh) / 2;

    const px = ox + cx * rw;
    const py = oy + cy * rh;

    const txIdeal = -zoom * (px - cw / 2);
    const tyIdeal = -zoom * (py - ch / 2);

    const maxTx = Math.max(0, (rw * zoom - cw) / 2);
    const maxTy = Math.max(0, (rh * zoom - ch) / 2);

    const tx = Math.max(-maxTx, Math.min(maxTx, txIdeal));
    const ty = Math.max(-maxTy, Math.min(maxTy, tyIdeal));

    return {
      transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${zoom})`,
      transformOrigin: "center center",
      transition: "transform 220ms ease-out",
    };
  }, [zoom, viewportSize, result]);

  const topClassDetails = result
    ? LESION_CLASS_MAP[result.top_diagnosis.code.toLowerCase()] || null
    : null;

  return (
    <div className="h-dvh w-screen overflow-hidden flex flex-col bg-canvas text-ink-primary">
      {/* Top Header Bar */}
      <TopBars
        activePanel={activePanel}
        onOpenPanel={handleOpenPanel}
        hasResult={!!result}
      />

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Main Single-Screen Workspace (No Scroll) */}
      <main className="flex-1 min-h-0 flex items-center justify-center p-5 overflow-hidden">
        {!result ? (
          /* Single Centered Browse / Paste Dialog */
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingFile(true);
            }}
            onDragLeave={() => setIsDraggingFile(false)}
            onDrop={handleDrop}
            className={`w-full max-w-md rounded-2xl bg-surface border p-8 transition-colors ${
              isDraggingFile ? "border-pastel-lavender bg-[#212030]" : "border-line"
            }`}
          >
            {/* Flat 2D Icon */}
            <div className="w-12 h-12 rounded-xl bg-pastel-lavender/15 border border-pastel-lavender/30 flex items-center justify-center mx-auto mb-5">
              {isLoading ? (
                <Loader2 className="w-5 h-5 text-pastel-lavender animate-spin" />
              ) : (
                <ImagePlus className="w-5 h-5 text-pastel-lavender" />
              )}
            </div>

            {/* Minimal Dialog Prompt */}
            <div className="text-center space-y-1.5">
              <h1 className="text-base font-semibold text-ink-primary tracking-tight">
                {isLoading ? "Analyzing photo..." : "Upload or paste lesion photo"}
              </h1>
              <p className="text-xs text-ink-secondary">
                {isLoading
                  ? "Running Vision Transformer classification"
                  : "Browse a photo of the affected skin area or paste from clipboard."}
              </p>
            </div>

            {/* Flat 2D Action Buttons */}
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-pastel-lavender text-canvas text-xs font-semibold hover:bg-[#B4A0FC] disabled:opacity-50 transition-colors"
              >
                <FolderOpen className="w-4 h-4" />
                <span>Browse Photo</span>
              </button>

              <button
                type="button"
                disabled={isLoading}
                onClick={handlePasteButton}
                className="flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-subtle text-pastel-sky border border-pastel-sky/35 text-xs font-semibold hover:bg-pastel-sky/15 disabled:opacity-50 transition-colors"
              >
                <ClipboardPaste className="w-4 h-4" />
                <span>Paste Photo</span>
              </button>
            </div>

            {/* Subtle Paste Hint or Error */}
            {pasteHint && !error && (
              <p className="mt-4 text-center text-[11px] text-pastel-sky font-mono">
                {pasteHint}
              </p>
            )}

            {error && (
              <div className="mt-4 px-3 py-2 rounded-lg bg-[#FCA5A5]/10 border border-[#FCA5A5]/30 text-[#FCA5A5] text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Minimal Footer Hint inside Dialog */}
            <div className="mt-6 pt-4 border-t border-line flex items-center justify-between text-[11px] text-ink-muted font-mono">
              <span>Ctrl + V to paste</span>
              <span>JPG · PNG</span>
            </div>
          </div>
        ) : (
          /* Post-Classification Single-Screen View: Heatmap Slider + Auto-Zoom + Condensed Confidence + Most Likely Class Details */
          <div className="w-full max-w-6xl h-full max-h-[640px] grid grid-cols-1 md:grid-cols-12 gap-4 min-h-0">
            {/* Left Column (5 cols): Heatmap with Interactive Split Slider, Auto-Zoom & Condensed Confidence */}
            <div className="md:col-span-5 bg-surface border border-line rounded-2xl p-4 flex flex-col min-h-0">
              {/* Top Controls */}
              <div className="flex items-center justify-between mb-3 shrink-0">
                <div className="flex items-center space-x-1 bg-canvas p-1 rounded-lg border border-line">
                  <button
                    type="button"
                    onClick={() => setViewMode("split")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                      viewMode === "split"
                        ? "bg-pastel-lavender/20 text-pastel-lavender"
                        : "text-ink-secondary hover:text-ink-primary"
                    }`}
                  >
                    Slider
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("heatmap")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                      viewMode === "heatmap"
                        ? "bg-pastel-lavender/20 text-pastel-lavender"
                        : "text-ink-secondary hover:text-ink-primary"
                    }`}
                  >
                    Heatmap
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("original")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                      viewMode === "original"
                        ? "bg-subtle text-ink-primary"
                        : "text-ink-secondary hover:text-ink-primary"
                    }`}
                  >
                    Original
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-subtle border border-line text-[11px] font-medium text-ink-secondary hover:text-ink-primary transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>New Photo</span>
                </button>
              </div>

              {/* Heatmap Viewport with Flat 2D Split Slider & Lesion-Centered Zoom */}
              <div
                ref={sliderBoxRef}
                onWheel={handleWheelZoom}
                onPointerDown={(e) => {
                  if (viewMode !== "split") return;
                  setIsDraggingSlider(true);
                  updateSliderFromClientX(e.clientX);
                }}
                className={`relative flex-1 min-h-0 rounded-xl overflow-hidden bg-canvas border border-line flex items-center justify-center select-none ${
                  viewMode === "split" ? "cursor-ew-resize touch-none" : ""
                }`}
              >
                {/* Base Original Image */}
                <img
                  src={result.images.original}
                  alt="Lesion"
                  draggable={false}
                  style={imageTransformStyle}
                  className="w-full h-full object-contain pointer-events-none"
                />

                {/* Full Heatmap Mode */}
                {viewMode === "heatmap" && result.images.gradcam_overlay && (
                  <img
                    src={result.images.gradcam_overlay}
                    alt="Attention Rollout Heatmap"
                    draggable={false}
                    style={{ ...imageTransformStyle, opacity: heatmapOpacity / 100 }}
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                  />
                )}

                {/* Interactive Split Slider Mode (Original left | Heatmap right) */}
                {viewMode === "split" && result.images.gradcam_overlay && (
                  <>
                    <div
                      className="absolute inset-0 pointer-events-none overflow-hidden"
                      style={{
                        clipPath: `inset(0 0 0 ${splitPosition}%)`,
                      }}
                    >
                      <img
                        src={result.images.gradcam_overlay}
                        alt="Attention Rollout Heatmap"
                        draggable={false}
                        style={{ ...imageTransformStyle, opacity: heatmapOpacity / 100 }}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    {/* Flat 2D Vertical Divider Line & Handle */}
                    <div
                      className="absolute inset-y-0 w-0.5 bg-pastel-lavender pointer-events-none"
                      style={{ left: `${splitPosition}%` }}
                    >
                      <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-surface border border-pastel-lavender flex items-center justify-center text-pastel-lavender">
                        <MoveHorizontal className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    {/* Minimal Corner Labels */}
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-canvas/85 border border-line text-[10px] font-mono text-ink-secondary pointer-events-none">
                      Original
                    </span>
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-canvas/85 border border-line text-[10px] font-mono text-pastel-lavender pointer-events-none">
                      Heatmap
                    </span>
                  </>
                )}

                {/* Zoom Level Pill inside viewport when zoomed in */}
                {zoom > 1.05 && (
                  <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded bg-canvas/90 border border-pastel-sky/40 text-[10px] font-mono text-pastel-sky pointer-events-none">
                    Lesion Zoom · {zoom.toFixed(1)}×
                  </span>
                )}
              </div>

              {/* Zoom & Opacity Controls Row */}
              <div className="mt-2.5 flex items-center justify-between text-[11px] text-ink-secondary shrink-0 gap-2">
                {/* Flat 2D Zoom Controls */}
                <div className="flex items-center space-x-1">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => clampZoom(z - 0.4))}
                    disabled={zoom <= 1}
                    title="Zoom out"
                    className="p-1 rounded-md bg-canvas border border-line text-ink-secondary hover:text-ink-primary disabled:opacity-40 transition-colors"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono text-[10px] text-ink-primary w-9 text-center">
                    {zoom.toFixed(1)}×
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => clampZoom(z + 0.4))}
                    disabled={zoom >= 4}
                    title="Zoom in on lesion"
                    className="p-1 rounded-md bg-canvas border border-line text-ink-secondary hover:text-ink-primary disabled:opacity-40 transition-colors"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleFocusZoom}
                    title={zoom > 1.05 ? "Reset to full photo" : "Zoom into detected lesion"}
                    className={`flex items-center space-x-1 px-2 py-1 rounded-md border text-[10px] font-mono transition-colors ${
                      zoom > 1.05
                        ? "bg-pastel-sky/15 text-pastel-sky border-pastel-sky/40"
                        : "bg-canvas text-ink-secondary border-line hover:text-ink-primary"
                    }`}
                  >
                    <Crosshair className="w-3 h-3" />
                    <span>{zoom > 1.05 ? "Reset" : "Focus"}</span>
                  </button>
                </div>

                {viewMode !== "original" && (
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-[10px] text-ink-muted">
                      {heatmapOpacity}%
                    </span>
                    <input
                      type="range"
                      min={15}
                      max={100}
                      value={heatmapOpacity}
                      onChange={(e) => setHeatmapOpacity(Number(e.target.value))}
                      className="flat-range w-20"
                    />
                  </div>
                )}
              </div>

              {/* Condensed Confidence Breakdown */}
              <div className="mt-3 pt-3 border-t border-line shrink-0 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-ink-muted uppercase tracking-wider">Confidence</span>
                  <div className="flex items-center space-x-3">
                    <span className="text-pastel-lavender font-semibold">
                      Top {result.top_diagnosis.percentage}
                    </span>
                    <span className="text-line">|</span>
                    <span
                      className={
                        result.malignancy_risk_score > 0.3
                          ? "text-pastel-coral font-semibold"
                          : "text-pastel-mint font-semibold"
                      }
                    >
                      Malignancy {result.malignancy_percentage}
                    </span>
                  </div>
                </div>

                {/* Single Stacked Proportional Bar */}
                <div className="h-2 w-full rounded-full bg-canvas overflow-hidden flex">
                  {result.breakdown.map((item) => {
                    const style = getCategoryStyles(item.category);
                    const pct = item.probability * 100;
                    if (pct < 0.3) return null;
                    return (
                      <div
                        key={item.class_code}
                        title={`${item.name}: ${item.percentage}`}
                        className={`h-full ${style.bar} first:rounded-l-full last:rounded-r-full`}
                        style={{ width: `${pct}%` }}
                      />
                    );
                  })}
                </div>

                {/* Condensed Chips for All 7 Classes */}
                <div className="flex flex-wrap gap-1.5">
                  {result.breakdown.map((item, idx) => {
                    const style = getCategoryStyles(item.category);
                    const isTop = idx === 0;
                    return (
                      <span
                        key={item.class_code}
                        title={item.name}
                        className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-md border font-mono text-[10px] ${
                          isTop
                            ? `${style.pill} font-semibold`
                            : "bg-canvas border-line text-ink-muted"
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                        <span className="uppercase">{item.class_code}</span>
                        <span>{item.percentage}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column (7 cols): Most Likely Class + Full Details */}
            <div className="md:col-span-7 bg-surface border border-line rounded-2xl p-5 flex flex-col min-h-0 overflow-y-auto">
              {/* Top Diagnosis Header */}
              <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-line shrink-0">
                <div>
                  <div className="flex items-center flex-wrap gap-2">
                    <span className="font-mono text-[11px] uppercase px-2 py-0.5 rounded bg-subtle border border-line text-ink-secondary">
                      {result.top_diagnosis.code}
                    </span>
                    <span
                      className={`text-[11px] font-medium px-2.5 py-0.5 rounded border ${
                        getCategoryStyles(result.top_diagnosis.category).pill
                      }`}
                    >
                      {result.top_diagnosis.category} · {result.top_diagnosis.risk_level}
                    </span>
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-pastel-lavender/15 text-pastel-lavender border border-pastel-lavender/30 font-semibold">
                      {result.top_diagnosis.percentage} match
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-ink-primary mt-2 tracking-tight">
                    {topClassDetails ? topClassDetails.name : result.top_diagnosis.name}
                  </h2>
                </div>

                <Link
                  href="/classes"
                  className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-subtle border border-line text-[11px] font-medium text-ink-secondary hover:text-ink-primary hover:border-[#404055] transition-colors shrink-0"
                >
                  <span>All 7 Classes</span>
                  <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>

              {/* Most Likely Class Details, Cause, Treatment & Tips */}
              {topClassDetails ? (
                <div className="mt-3.5 grid grid-cols-1 gap-3 flex-1">
                  {/* Details */}
                  <div className="p-3 rounded-xl bg-canvas border border-line">
                    <div className="flex items-center space-x-2 mb-1">
                      <Info className="w-3.5 h-3.5 text-pastel-sky" />
                      <h3 className="text-[11px] font-semibold text-pastel-sky uppercase tracking-wider font-mono">
                        Details
                      </h3>
                    </div>
                    <p className="text-xs text-ink-secondary leading-relaxed">
                      {topClassDetails.details}
                    </p>
                  </div>

                  {/* Cause & Treatment */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-canvas border border-line">
                      <div className="flex items-center space-x-2 mb-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-pastel-peach" />
                        <h3 className="text-[11px] font-semibold text-pastel-peach uppercase tracking-wider font-mono">
                          Cause
                        </h3>
                      </div>
                      <p className="text-xs text-ink-secondary leading-relaxed">
                        {topClassDetails.cause}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-canvas border border-line">
                      <div className="flex items-center space-x-2 mb-1">
                        <Stethoscope className="w-3.5 h-3.5 text-pastel-lavender" />
                        <h3 className="text-[11px] font-semibold text-pastel-lavender uppercase tracking-wider font-mono">
                          Treatment
                        </h3>
                      </div>
                      <p className="text-xs text-ink-secondary leading-relaxed">
                        {topClassDetails.treatment}
                      </p>
                    </div>
                  </div>

                  {/* Tips to Deal With It */}
                  <div className="p-3 rounded-xl bg-canvas border border-line">
                    <div className="flex items-center space-x-2 mb-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-pastel-mint" />
                      <h3 className="text-[11px] font-semibold text-pastel-mint uppercase tracking-wider font-mono">
                        Tips to Deal With It
                      </h3>
                    </div>
                    <ul className="space-y-1">
                      {topClassDetails.tips.map((tip, idx) => (
                        <li
                          key={idx}
                          className="flex items-start space-x-2 text-xs text-ink-secondary leading-snug"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-pastel-mint mt-1.5 shrink-0" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="mt-4 p-4 rounded-xl bg-canvas border border-line text-xs text-ink-secondary leading-relaxed">
                  {result.top_diagnosis.description}
                </div>
              )}

              {/* Compact Bottom Note */}
              <div className="mt-3 pt-2.5 border-t border-line flex items-center justify-between text-[11px] text-ink-muted shrink-0">
                <span>{result.top_diagnosis.urgency}</span>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Single-Page Inline Info Modal (ABCDE / About) */}
      <InfoModal
        panel={activePanel}
        highlightLetter={highlightLetter}
        onClose={() => setActivePanel(null)}
      />
    </div>
  );
}
