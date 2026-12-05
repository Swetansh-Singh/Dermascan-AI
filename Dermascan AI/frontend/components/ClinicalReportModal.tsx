"use client";

import { useEffect } from "react";
import { X, Printer, ShieldAlert, AlertCircle, CheckCircle2, FileText, Calendar, Clock } from "lucide-react";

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

interface BreakdownItem {
  class_code: string;
  name: string;
  category: "Malignant" | "Pre-cancerous" | "Benign";
  risk_level: string;
  probability: number;
  percentage: string;
}

interface ClinicalReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  filename: string;
  topDiagnosis: TopDiagnosis;
  malignancyScore: string;
  breakdown: BreakdownItem[];
  originalSrc: string;
  gradcamSrc: string;
  modelType: string;
}

export default function ClinicalReportModal({
  isOpen,
  onClose,
  filename,
  topDiagnosis,
  malignancyScore,
  breakdown,
  originalSrc,
  gradcamSrc,
  modelType,
}: ClinicalReportModalProps) {
  // Handle ESC key and prevent body scroll when open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const currentTime = new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const isMalignant = topDiagnosis.category === "Malignant";
  const isPreCancer = topDiagnosis.category === "Pre-cancerous";

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md transition-opacity duration-200 print:static print:bg-white print:overflow-visible print:p-0 print:m-0 print:h-auto print:w-full"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div className="min-h-full flex items-start justify-center p-3 sm:p-6 py-6 sm:py-10 print:p-0 print:m-0 print:block print:h-auto">
        <div
          className="relative w-full max-w-3xl rounded-xl liquid-glass shadow-2xl overflow-hidden text-slate-200 print:bg-white print:text-black print:border-none print:shadow-none print:m-0 print:p-0 print:w-full print:max-w-none print:rounded-none"
          onClick={(e) => e.stopPropagation()}
        >
          {/* STICKY TOP BAR (Hidden on print) */}
          <div className="sticky top-0 z-30 flex items-center justify-between px-5 sm:px-6 py-3.5 border-b border-white/[0.08] bg-slate-950/80 backdrop-blur-md print:hidden shadow-md">
            <div className="flex items-center space-x-2">
              <FileText className="w-5 h-5 text-sky-400 shrink-0" />
              <div>
                <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  Clinical Diagnostic Report
                </h2>
                <p className="text-[10px] text-slate-400 hidden sm:block">
                  Case consultation sheet & documentation
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-3">
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center space-x-1.5 px-3 sm:px-4 py-2 rounded-lg liquid-glass-primary text-white font-bold text-xs shadow-lg transition-all duration-200 active:scale-[0.97] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / PDF</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex items-center space-x-1 px-3 py-2 rounded-lg liquid-glass-button text-slate-200 hover:text-white font-medium text-xs transition-all duration-200 active:scale-[0.97] cursor-pointer"
                title="Close (Press Esc)"
              >
                <X className="w-4 h-4 text-slate-300" />
                <span className="hidden sm:inline">Close</span>
              </button>
            </div>
          </div>

          {/* Printable Report Sheet */}
          <div className="p-6 sm:p-8 space-y-6 print:p-4 print:space-y-3.5 print:text-black print:max-w-full">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 print:border-gray-800 print:pb-2.5 print-avoid-break">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight print:text-black">
                  DermaScan AI
                </h1>
                <p className="text-xs text-slate-400 print:text-gray-600 print:text-[11px]">
                  Automated Dermoscopy Analysis & Attention Saliency Screening
                </p>
              </div>
              <div className="text-right text-xs text-slate-400 print:text-gray-600 print:text-[11px]">
                <div className="flex items-center justify-end space-x-1">
                  <Calendar className="w-3.5 h-3.5 text-sky-400 print:hidden" />
                  <span>{currentDate}</span>
                </div>
                <div className="flex items-center justify-end space-x-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-sky-400 print:hidden" />
                  <span>{currentTime}</span>
                </div>
              </div>
            </div>

            {/* Patient & Examination Metadata */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-lg liquid-glass-subtle text-xs print:bg-gray-50 print:border-gray-300 print:text-black print:p-2.5 print:gap-2 print-avoid-break">
              <div>
                <p className="text-slate-500 uppercase tracking-wider text-[10px] print:text-gray-500">File Analyzed</p>
                <p className="font-semibold text-slate-300 truncate mt-0.5 print:text-black print:text-xs">{filename}</p>
              </div>
              <div>
                <p className="text-slate-500 uppercase tracking-wider text-[10px] print:text-gray-500">Model Engine</p>
                <p className="font-semibold text-slate-300 truncate mt-0.5 print:text-black print:text-xs">{modelType}</p>
              </div>
              <div>
                <p className="text-slate-500 uppercase tracking-wider text-[10px] print:text-gray-500">Confidence</p>
                <p className="font-bold text-sky-400 mt-0.5 print:text-black print:text-xs">{topDiagnosis.percentage}</p>
              </div>
              <div>
                <p className="text-slate-500 uppercase tracking-wider text-[10px] print:text-gray-500">Aggregate Malignancy</p>
                <p className={`font-bold mt-0.5 ${isMalignant ? "text-rose-400" : isPreCancer ? "text-amber-400" : "text-emerald-400"} print:text-black print:text-xs`}>
                  {malignancyScore}
                </p>
              </div>
            </div>

            {/* Primary Assessment Box */}
            <div className="p-4 rounded-lg liquid-glass-subtle space-y-2 print:border-gray-300 print:bg-white print:p-3 print:space-y-1.5 print-avoid-break">
              <div className="flex items-center space-x-2">
                {isMalignant ? (
                  <ShieldAlert className="w-4 h-4 text-rose-400 print:text-rose-600" />
                ) : isPreCancer ? (
                  <AlertCircle className="w-4 h-4 text-amber-400 print:text-amber-600" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 print:text-emerald-600" />
                )}
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 print:text-gray-700 print:text-[10px]">
                  Primary Diagnosis & Risk Tier
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                <h3 className="text-xl font-black text-white print:text-black print:text-lg">
                  {topDiagnosis.name}
                </h3>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 w-fit print:border-gray-400 print:text-black print:bg-gray-100 print:text-[10px]">
                  {topDiagnosis.risk_level} &bull; {topDiagnosis.category}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed print:text-gray-800 print:text-[11px]">
                {topDiagnosis.description}
              </p>
              <div className="text-xs font-medium text-amber-300/90 pt-1 print:text-gray-900 print:text-[11px] print:font-semibold">
                Clinical Action: {topDiagnosis.urgency}
              </div>
            </div>

            {/* Lesion Photography & Attention Saliency Images */}
            <div className="print-avoid-break">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 print:text-gray-700 print:text-[10px] print:mb-1.5">
                Dermoscopic Imaging & Multi-Layer Attention Rollout
              </h4>
              <div className="grid grid-cols-2 gap-4 print:gap-4">
                <div className="space-y-1 text-center">
                  <div className="aspect-square rounded-lg overflow-hidden border border-white/10 bg-slate-950 print:border-gray-300 print:aspect-auto print:h-44 print:w-44 print:mx-auto">
                    <img src={originalSrc} alt="Original Lesion" className="w-full h-full object-cover print:object-contain print:h-44 print:w-44 print:mx-auto" />
                  </div>
                  <p className="text-[11px] text-center text-slate-400 print:text-gray-600 print:text-[10px]">Original Macroscopic Lesion</p>
                </div>
                <div className="space-y-1 text-center">
                  <div className="aspect-square rounded-lg overflow-hidden border border-white/10 bg-slate-950 print:border-gray-300 print:aspect-auto print:h-44 print:w-44 print:mx-auto">
                    <img src={gradcamSrc} alt="Attention Saliency" className="w-full h-full object-cover print:object-contain print:h-44 print:w-44 print:mx-auto" />
                  </div>
                  <p className="text-[11px] text-center text-slate-400 print:text-gray-600 print:text-[10px]">ViT Attention Saliency Map</p>
                </div>
              </div>
            </div>

            {/* Differential Diagnosis Table */}
            <div className="print-avoid-break">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 print:text-gray-700 print:text-[10px] print:mb-1.5">
                Differential Probability Distribution (HAM10000 7-Class Taxonomy)
              </h4>
              <div className="rounded-lg border border-white/10 overflow-hidden text-xs print:border-gray-300">
                <table className="w-full text-left">
                  <thead className="bg-slate-950/80 text-slate-400 border-b border-white/10 print:bg-gray-100 print:text-black">
                    <tr>
                      <th className="px-3 py-2 print:py-1 print:px-2 print:text-[10px]">Condition</th>
                      <th className="px-3 py-2 print:py-1 print:px-2 print:text-[10px]">Category</th>
                      <th className="px-3 py-2 print:py-1 print:px-2 print:text-[10px]">Risk Level</th>
                      <th className="px-3 py-2 text-right print:py-1 print:px-2 print:text-[10px]">Probability</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 print:divide-gray-200">
                    {breakdown.slice(0, 5).map((item, idx) => (
                      <tr key={item.class_code} className={idx === 0 ? "bg-sky-500/5 font-semibold print:bg-gray-50" : ""}>
                        <td className="px-3 py-1.5 print:py-1 print:px-2 text-slate-200 print:text-black print:text-[10px]">{item.name}</td>
                        <td className="px-3 py-1.5 print:py-1 print:px-2 text-slate-400 print:text-gray-700 print:text-[10px]">{item.category}</td>
                        <td className="px-3 py-1.5 print:py-1 print:px-2 text-slate-400 print:text-gray-700 print:text-[10px]">{item.risk_level}</td>
                        <td className="px-3 py-1.5 print:py-1 print:px-2 text-right font-mono text-slate-200 print:text-black print:text-[10px]">{item.percentage}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mandatory Clinical Disclaimer */}
            <div className="p-3 rounded-lg border border-white/10 liquid-glass-subtle text-[10px] text-slate-400 leading-relaxed print:text-gray-600 print:border-gray-300 print:bg-transparent print:text-[9px] print:p-2 print-avoid-break">
              <strong>Diagnostic Disclaimer:</strong> This automated report was produced by DermaScan AI for clinical screening and research decision support. It is not an official medical biopsy or definitive diagnostic finding. Final clinical diagnosis and management remain the sole responsibility of the examining dermatologist or healthcare provider.
            </div>
          </div>

          {/* BOTTOM ACTION BAR (Hidden on print) */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-white/[0.08] bg-slate-950/80 backdrop-blur-md print:hidden">
            <p className="text-xs text-slate-500">
              Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 text-[10px] font-mono">ESC</kbd> or click outside to dismiss
            </p>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg liquid-glass-button text-slate-300 hover:text-white text-xs font-semibold transition-all duration-200 active:scale-[0.97] cursor-pointer"
              >
                Close Window
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-lg liquid-glass-primary text-white text-xs font-bold shadow-md transition-all duration-200 active:scale-[0.97] cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
