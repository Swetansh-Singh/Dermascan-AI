"use client";

import { ShieldAlert, AlertCircle, CheckCircle2, FileText, ArrowUpRight } from "lucide-react";

interface TopDiagnosis {
  code: string;
  name: string;
  category: "Malignant" | "Pre-cancerous" | "Benign";
  risk_level: string;
  badge_color: string;
  confidence: number;
  percentage: string;
  description: string;
  urgency: string;
}

interface DiagnosticCardProps {
  topDiagnosis: TopDiagnosis;
  malignancyScore: string;
  modelType: string;
  onOpenReport?: () => void;
}

export default function DiagnosticCard({
  topDiagnosis,
  malignancyScore,
  modelType,
  onOpenReport,
}: DiagnosticCardProps) {
  const isMalignant = topDiagnosis.category === "Malignant";
  const isPreCancer = topDiagnosis.category === "Pre-cancerous";

  const badgeStyles = isMalignant
    ? "bg-rose-500/15 text-rose-400 border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.2)]"
    : isPreCancer
    ? "bg-amber-500/15 text-amber-400 border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.2)]"
    : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]";

  const cardBorder = isMalignant
    ? "border-rose-500/30"
    : isPreCancer
    ? "border-amber-500/30"
    : "border-slate-800";

  return (
    <div className={`p-5 sm:p-6 rounded-xl liquid-glass relative overflow-hidden transition-all duration-300 border-t ${cardBorder}`}>

      {/* Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5 relative z-10">
        <span className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-mono font-bold uppercase tracking-wider border shadow-sm ${badgeStyles}`}>
          {isMalignant ? (
            <ShieldAlert className="w-3.5 h-3.5" />
          ) : isPreCancer ? (
            <AlertCircle className="w-3.5 h-3.5" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5" />
          )}
          <span>{topDiagnosis.risk_level} &bull; {topDiagnosis.category}</span>
        </span>

        <div className="flex items-center space-x-2">
          <span className="text-[10px] font-mono text-slate-300 px-2.5 py-1 rounded-lg liquid-glass-subtle">
            {modelType}
          </span>
          {onOpenReport && (
            <button
              onClick={onOpenReport}
              className="liquid-glass-primary inline-flex items-center space-x-1.5 px-3 py-1 rounded-lg text-white font-bold text-xs shadow-md active:scale-[0.97] transition-all duration-200 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Export Report</span>
              <ArrowUpRight className="w-3 h-3 opacity-80" />
            </button>
          )}
        </div>
      </div>

      {/* Header Info */}
      <div className="mb-3 relative z-10">
        <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">
          Primary Clinical Classification
        </p>
        <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-0.5">
          {topDiagnosis.name}
        </h2>
      </div>

      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4 relative z-10">
        {topDiagnosis.description}
      </p>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 gap-3 pt-3.5 border-t border-white/[0.08] relative z-10">
        {/* Metric 1: Model Confidence */}
        <div className="p-3.5 rounded-lg liquid-glass-subtle">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
            Model Confidence
          </p>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-xl font-black text-sky-400 tracking-tight">
              {topDiagnosis.percentage}
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              (p={topDiagnosis.confidence.toFixed(3)})
            </span>
          </div>
          {/* Subtle Confidence Micro-Bar */}
          <div className="w-full bg-slate-800/80 h-1.5 rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-gradient-to-r from-sky-500 to-sky-400 rounded-full"
              style={{ width: topDiagnosis.percentage }}
            />
          </div>
        </div>

        {/* Metric 2: Malignancy Risk with 5-Segment LED Stepped Gauge */}
        <div className="p-3.5 rounded-lg liquid-glass-subtle">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
              Malignancy Score
            </p>
            <span className="text-[9px] font-mono text-slate-500">MEL+BCC+AK</span>
          </div>
          <div className="flex items-baseline space-x-2 mt-1">
            <span
              className={`text-xl font-black tracking-tight ${
                isMalignant
                  ? "text-rose-400"
                  : isPreCancer
                  ? "text-amber-400"
                  : "text-emerald-400"
              }`}
            >
              {malignancyScore}
            </span>
          </div>
          {/* Segmented 5-Tick Stepped Meter */}
          <div className="grid grid-cols-5 gap-1 mt-2">
            {[1, 2, 3, 4, 5].map((segment) => {
              const scoreNum = parseFloat(malignancyScore) || 0;
              const activeSegments = Math.round((scoreNum / 100) * 5);
              const isLit = segment <= activeSegments;
              const litColor = isMalignant
                ? "bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.7)]"
                : isPreCancer
                ? "bg-amber-400 shadow-[0_0_6px_rgba(245,158,11,0.7)]"
                : "bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.7)]";

              return (
                <div
                  key={segment}
                  className={`h-1.5 rounded-sm transition-colors ${
                    isLit ? litColor : "bg-slate-800/80"
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Metric 3: Full-width Action Recommended (Liquid Glass Callout) */}
        <div className="col-span-2 p-3.5 rounded-lg liquid-glass-subtle border-l-2 border-l-amber-400/80 flex flex-col justify-center">
          <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
            Action Recommended
          </p>
          <p className="text-xs sm:text-sm font-medium text-amber-200/95 mt-1 leading-relaxed break-words">
            {topDiagnosis.urgency}
          </p>
        </div>
      </div>
    </div>
  );
}
