"use client";

import { useState, useRef, ChangeEvent, DragEvent } from "react";
import { UploadCloud, Image as ImageIcon, Sparkles, Loader2, ArrowRight, X } from "lucide-react";

export interface ActiveImageInfo {
  name: string;
  previewUrl: string;
  size?: number;
}

interface SampleCase {
  id: string;
  name: string;
  description: string;
  image_data_uri?: string;
}

interface DropzoneProps {
  onAnalyzeFile: (file: File) => void;
  onSelectSample: (sampleId: string) => void;
  onClearImage?: () => void;
  activeImage?: ActiveImageInfo | null;
  isLoading: boolean;
  samples: SampleCase[];
}

function formatFileSize(bytes?: number): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Dropzone({
  onAnalyzeFile,
  onSelectSample,
  onClearImage,
  activeImage,
  isLoading,
  samples,
}: DropzoneProps) {
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      // Enforce strictly 1 image allowed
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        onAnalyzeFile(file);
      }
    }
  };

  const handleFileInput = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      // Enforce strictly 1 image allowed
      const file = e.target.files[0];
      onAnalyzeFile(file);
    }
  };

  const handleClear = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onClearImage?.();
  };

  return (
    <div className="flex flex-col space-y-4">
      {/* Hidden single file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple={false}
        accept="image/jpeg,image/png,image/jpg"
        onChange={handleFileInput}
        className="hidden"
      />

      {/* Active Uploaded Image Tab (Remembers picture, shows thumbnail, name & cross to delete) */}
      {activeImage ? (
        <div className="p-3.5 rounded-xl liquid-glass border border-sky-400/40 space-y-2.5 relative overflow-hidden transition-all duration-200">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-400">
              Loaded Image (1 of 1 Max)
            </span>
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-lg bg-white/[0.06] hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-white/[0.08] hover:border-rose-500/30 transition-all cursor-pointer flex items-center space-x-1 px-2"
              title="Delete uploaded image"
              aria-label="Delete uploaded image"
            >
              <X className="w-3.5 h-3.5" />
              <span className="text-[10px] font-semibold">Remove</span>
            </button>
          </div>

          <div className="flex items-center space-x-3">
            {/* Thumbnail */}
            <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-sky-400/30 shrink-0 bg-slate-900 shadow-md">
              <img
                src={activeImage.previewUrl}
                alt={activeImage.name}
                className="w-full h-full object-cover"
              />
              {isLoading && (
                <div className="absolute inset-0 bg-sky-950/70 backdrop-blur-[1px] flex items-center justify-center">
                  <Loader2 className="w-5 h-5 animate-spin text-sky-400" />
                </div>
              )}
            </div>

            {/* Name & Metadata */}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate" title={activeImage.name}>
                {activeImage.name}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
                {isLoading ? "Scanning tokens..." : activeImage.size ? formatFileSize(activeImage.size) : "Ready"} &bull; Active Lesion
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Empty Precision Optical Dropzone (When no image is uploaded) */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative group cursor-pointer liquid-glass rounded-xl p-6 sm:p-7 text-center transition-all duration-200 active:scale-[0.97] overflow-hidden ${
            isDragOver
              ? "border-sky-400/80 bg-sky-500/15 shadow-[0_0_30px_rgba(56,189,248,0.3)] scale-[1.01]"
              : "hover:border-white/25 hover:bg-slate-900/60"
          }`}
        >
          {/* Optical Corner Reticles */}
          <span className="absolute top-2 left-2.5 text-slate-500/60 font-mono text-[11px] select-none pointer-events-none">+</span>
          <span className="absolute top-2 right-2.5 text-slate-500/60 font-mono text-[11px] select-none pointer-events-none">+</span>
          <span className="absolute bottom-2 left-2.5 text-slate-500/60 font-mono text-[11px] select-none pointer-events-none">+</span>
          <span className="absolute bottom-2 right-2.5 text-slate-500/60 font-mono text-[11px] select-none pointer-events-none">+</span>

          {/* Laser Scanning Overlay during inference */}
          {isLoading && (
            <div className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none z-20">
              <div className="absolute left-0 w-full h-1 bg-gradient-to-r from-transparent via-sky-300 to-transparent shadow-[0_0_20px_rgba(56,189,248,1)] animate-scanline" />
              <div className="absolute inset-0 bg-sky-500/10 backdrop-blur-[1px]" />
            </div>
          )}

          <div className="relative z-10 flex flex-col items-center justify-center space-y-3">
            <div className="w-12 h-12 rounded-xl liquid-glass-button flex items-center justify-center text-slate-300 group-hover:text-sky-300 group-hover:border-sky-400/40 transition-colors">
              {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin text-sky-400" />
              ) : (
                <UploadCloud className="w-6 h-6 text-sky-400" />
              )}
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-white tracking-tight">
                {isLoading ? "Analyzing 196 ViT Attention Tokens..." : "Drop Macro Dermoscopy Photo"}
              </p>
              <p className="text-[11px] text-slate-400 mt-1 font-medium">
                Click to browse (1 image max) &bull; <span className="font-mono text-slate-500">JPG, PNG</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Preset Clinical Benchmarks Selector */}
      {samples.length > 0 && (
        <div className="p-3.5 rounded-xl liquid-glass space-y-2.5">
          <div className="flex items-center justify-between text-xs px-1">
            <div className="flex items-center space-x-1.5 font-bold uppercase tracking-wider text-[10px] text-slate-300">
              <Sparkles className="w-3 h-3 text-sky-400" />
              <span>ISIC Benchmark Cases</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">HAM10000</span>
          </div>

          <div className="space-y-1.5">
            {samples.map((s) => {
              const codeBadge = s.name.toLowerCase().includes("melanoma")
                ? { tag: "MEL", color: "bg-rose-500/20 text-rose-300 border-rose-500/30" }
                : s.name.toLowerCase().includes("basal")
                ? { tag: "BCC", color: "bg-amber-500/20 text-amber-300 border-amber-500/30" }
                : { tag: "NV", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" };

              const isSelected = activeImage?.name === s.name;

              return (
                <button
                  key={s.id}
                  disabled={isLoading}
                  type="button"
                  onClick={() => onSelectSample(s.id)}
                  className={`w-full flex items-center justify-between p-2 rounded-lg text-left group disabled:opacity-50 active:scale-[0.97] transition-all duration-200 ${
                    isSelected
                      ? "liquid-glass-accent border-sky-400/40"
                      : "liquid-glass-button"
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    {s.image_data_uri ? (
                      <img
                        src={s.image_data_uri}
                        alt={s.name}
                        className="w-9 h-9 rounded-md object-cover border border-white/10 shrink-0 shadow-sm"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-md bg-slate-800/80 flex items-center justify-center text-slate-400 shrink-0">
                        <ImageIcon className="w-3.5 h-3.5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center space-x-1.5">
                        <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border ${codeBadge.color}`}>
                          {codeBadge.tag}
                        </span>
                        <p className="text-xs font-semibold text-slate-200 group-hover:text-white truncate">
                          {s.name}
                        </p>
                      </div>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5 font-medium">
                        {s.description}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-1.5" />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
