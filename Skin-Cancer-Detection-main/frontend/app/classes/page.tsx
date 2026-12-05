"use client";

import { useState } from "react";
import Link from "next/link";
import TopBars, { InfoPanelType } from "@/components/TopBars";
import InfoModal from "@/components/InfoModal";
import { SEVEN_CLASSES, LesionClassInfo } from "@/lib/lesionClasses";
import { getCachedAnalysis } from "@/lib/analysisCache";
import { ArrowLeft, Info, AlertTriangle, Stethoscope, ShieldCheck } from "lucide-react";

function getCategoryBadge(category: LesionClassInfo["category"]) {
  if (category === "Malignant") {
    return "bg-[#FCA5A5]/15 text-[#FCA5A5] border-[#FCA5A5]/30";
  }
  if (category === "Pre-cancerous") {
    return "bg-[#FDE68A]/15 text-[#FDE68A] border-[#FDE68A]/30";
  }
  return "bg-[#A7F3D0]/15 text-[#A7F3D0] border-[#A7F3D0]/30";
}

function getCategoryDot(category: LesionClassInfo["category"]) {
  if (category === "Malignant") return "bg-[#FCA5A5]";
  if (category === "Pre-cancerous") return "bg-[#FDE68A]";
  return "bg-[#A7F3D0]";
}

export default function SevenClassesPage() {
  const cachedResult = getCachedAnalysis().result;
  const initialCode = cachedResult?.top_diagnosis?.code?.toLowerCase() || "mel";

  const [selectedCode, setSelectedCode] = useState<string>(initialCode);
  const [activePanel, setActivePanel] = useState<InfoPanelType>(null);

  const selected =
    SEVEN_CLASSES.find((item) => item.code === selectedCode) || SEVEN_CLASSES[0];

  return (
    <div className="h-dvh w-screen overflow-hidden flex flex-col bg-canvas text-ink-primary">
      <TopBars
        activePanel={activePanel}
        onOpenPanel={(panel) => setActivePanel(panel)}
      />

      <main className="flex-1 min-h-0 max-w-6xl w-full mx-auto px-5 py-5 flex flex-col overflow-hidden">
        {/* Compact Page Header */}
        <div className="flex items-center justify-between mb-4 shrink-0">
          <div className="flex items-center space-x-3">
            <Link
              href="/"
              className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-surface border border-line text-xs text-ink-secondary hover:text-ink-primary hover:border-[#404055] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{cachedResult ? "Back to Result" : "Back"}</span>
            </Link>
            <h1 className="text-sm font-semibold text-ink-primary">
              7 Skin Lesion Classes
            </h1>
          </div>
          <span className="text-[11px] font-mono text-ink-muted hidden sm:inline">
            Select a class to read details, cause, treatment &amp; tips
          </span>
        </div>

        {/* Master-Detail Single-Viewport Layout */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 gap-4 overflow-hidden">
          {/* Left Rail: 7 Classes Selector */}
          <aside className="md:col-span-4 bg-surface border border-line rounded-2xl p-3 flex flex-col space-y-1.5 overflow-y-auto">
            {SEVEN_CLASSES.map((item) => {
              const isSelected = item.code === selected.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setSelectedCode(item.code)}
                  className={`w-full text-left px-3.5 py-3 rounded-xl border transition-colors flex items-center justify-between ${
                    isSelected
                      ? "bg-subtle border-pastel-peach/45 text-ink-primary"
                      : "bg-canvas border-line text-ink-secondary hover:text-ink-primary hover:border-[#404055]"
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${getCategoryDot(
                        item.category
                      )}`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{item.shortName}</p>
                      <p className="text-[10px] font-mono uppercase text-ink-muted">
                        {item.code}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded border shrink-0 ${getCategoryBadge(
                      item.category
                    )}`}
                  >
                    {item.category}
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Right Pane: Selected Class Explanation */}
          <section className="md:col-span-8 bg-surface border border-line rounded-2xl p-5 flex flex-col min-h-0 overflow-y-auto">
            {/* Title Bar */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-line shrink-0">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-[11px] uppercase px-2 py-0.5 rounded bg-subtle border border-line text-ink-secondary">
                    {selected.code}
                  </span>
                  <span
                    className={`text-[11px] font-medium px-2.5 py-0.5 rounded border ${getCategoryBadge(
                      selected.category
                    )}`}
                  >
                    {selected.category}
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-ink-primary mt-2 tracking-tight">
                  {selected.name}
                </h2>
              </div>
            </div>

            {/* 4 Structured Flat 2D Sections */}
            <div className="mt-4 grid grid-cols-1 gap-3 flex-1">
              {/* Details */}
              <div className="p-3.5 rounded-xl bg-canvas border border-line">
                <div className="flex items-center space-x-2 mb-1.5">
                  <Info className="w-3.5 h-3.5 text-pastel-sky" />
                  <h3 className="text-xs font-semibold text-pastel-sky uppercase tracking-wider font-mono">
                    Details
                  </h3>
                </div>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  {selected.details}
                </p>
              </div>

              {/* Cause & Treatment side by side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-canvas border border-line">
                  <div className="flex items-center space-x-2 mb-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-pastel-peach" />
                    <h3 className="text-xs font-semibold text-pastel-peach uppercase tracking-wider font-mono">
                      Cause
                    </h3>
                  </div>
                  <p className="text-xs text-ink-secondary leading-relaxed">
                    {selected.cause}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-canvas border border-line">
                  <div className="flex items-center space-x-2 mb-1.5">
                    <Stethoscope className="w-3.5 h-3.5 text-pastel-lavender" />
                    <h3 className="text-xs font-semibold text-pastel-lavender uppercase tracking-wider font-mono">
                      Treatment
                    </h3>
                  </div>
                  <p className="text-xs text-ink-secondary leading-relaxed">
                    {selected.treatment}
                  </p>
                </div>
              </div>

              {/* Tips to Deal With It */}
              <div className="p-3.5 rounded-xl bg-canvas border border-line">
                <div className="flex items-center space-x-2 mb-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-pastel-mint" />
                  <h3 className="text-xs font-semibold text-pastel-mint uppercase tracking-wider font-mono">
                    Tips to Deal With It
                  </h3>
                </div>
                <ul className="space-y-1.5">
                  {selected.tips.map((tip, idx) => (
                    <li
                      key={idx}
                      className="flex items-start space-x-2 text-xs text-ink-secondary leading-relaxed"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-pastel-mint mt-1.5 shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Compact Disclaimer */}
            <p className="mt-3 pt-3 border-t border-line text-[11px] text-ink-muted shrink-0">
              Educational reference only — always consult a board-certified dermatologist for diagnosis or medical treatment.
            </p>
          </section>
        </div>
      </main>

      <InfoModal panel={activePanel} onClose={() => setActivePanel(null)} />
    </div>
  );
}
