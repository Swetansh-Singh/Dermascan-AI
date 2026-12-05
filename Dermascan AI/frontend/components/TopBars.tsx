"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scan, BookOpen, Layers, Info } from "lucide-react";

export type InfoPanelType = "abcde" | "about" | null;

interface TopBarsProps {
  activePanel: InfoPanelType;
  onOpenPanel: (panel: InfoPanelType, highlightLetter?: string) => void;
  onResetHome?: () => void;
  hasResult?: boolean;
}

export default function TopBars({
  activePanel,
  onOpenPanel,
  onResetHome,
  hasResult = false,
}: TopBarsProps) {
  const pathname = usePathname();
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    async function checkHealth() {
      try {
        const res = await fetch("http://localhost:8000/api/health");
        if (active) setApiOnline(res.ok);
      } catch {
        if (active) setApiOnline(false);
      }
    }
    checkHealth();
    const timer = setInterval(checkHealth, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const togglePanel = (panel: Exclude<InfoPanelType, null>) => {
    onOpenPanel(activePanel === panel ? null : panel);
  };

  const isClassesPage = pathname === "/classes";

  return (
    <header className="shrink-0 w-full print:hidden">
      {/* Main Navigation Bar */}
      <div className="h-12 bg-surface border-b border-line px-5 flex items-center justify-between">
        {/* Flat 2D Brand + Model Tag with Hover Bubble */}
        <div className="flex items-center space-x-3">
          <Link
            href="/"
            onClick={() => {
              onOpenPanel(null);
              if (hasResult && onResetHome) onResetHome();
            }}
            className="flex items-center space-x-2.5 text-left"
          >
            <span className="w-6 h-6 rounded-md bg-pastel-lavender flex items-center justify-center">
              <Scan className="w-3.5 h-3.5 text-canvas" strokeWidth={2.5} />
            </span>
            <span className="text-sm font-semibold tracking-tight text-ink-primary">
              DermaScan <span className="text-pastel-lavender">AI</span>
            </span>
          </Link>

          {/* HAM10000 · ViT-B/16 Pill with Flat 2D Hover Bubble */}
          <div className="relative group hidden md:block">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-subtle border border-line text-[11px] font-mono text-ink-secondary hover:text-ink-primary hover:border-[#404055] cursor-help transition-colors">
              HAM10000 · ViT-B/16
            </span>

            <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute left-0 top-full mt-2 w-64 p-3 rounded-xl bg-surface border border-line z-50 text-[11px] leading-relaxed text-ink-secondary space-y-1.5">
              <p>
                <span className="text-pastel-lavender font-mono font-semibold">HAM10000</span>
                {" — "}10,015 dermatoscopic skin lesion images across 7 diagnostic classes.
              </p>
              <p>
                <span className="text-pastel-sky font-mono font-semibold">ViT-B/16</span>
                {" — "}Vision Transformer (16×16 patches) fine-tuned to classify lesions and highlight key regions.
              </p>
            </div>
          </div>
        </div>

        {/* Flat 2D Section Buttons */}
        <nav className="flex items-center space-x-1.5">
          <button
            type="button"
            onClick={() => togglePanel("abcde")}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
              activePanel === "abcde"
                ? "bg-pastel-sky/15 text-pastel-sky border-pastel-sky/40"
                : "bg-subtle text-ink-secondary border-line hover:text-ink-primary hover:border-[#404055]"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>ABCDE</span>
          </button>

          <Link
            href="/classes"
            onClick={() => onOpenPanel(null)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
              isClassesPage
                ? "bg-pastel-peach/15 text-pastel-peach border-pastel-peach/40"
                : "bg-subtle text-ink-secondary border-line hover:text-ink-primary hover:border-[#404055]"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>7 Classes</span>
          </Link>

          <button
            type="button"
            onClick={() => togglePanel("about")}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
              activePanel === "about"
                ? "bg-pastel-lavender/15 text-pastel-lavender border-pastel-lavender/40"
                : "bg-subtle text-ink-secondary border-line hover:text-ink-primary hover:border-[#404055]"
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>About</span>
          </button>

          {/* Minimal Flat Status Pill */}
          <div className="hidden sm:flex items-center space-x-1.5 ml-2 pl-3 border-l border-line text-[11px] font-mono text-ink-secondary">
            <span
              className={`w-2 h-2 rounded-full ${
                apiOnline === true
                  ? "bg-pastel-mint"
                  : apiOnline === false
                  ? "bg-pastel-coral"
                  : "bg-pastel-peach"
              }`}
            />
            <span>
              {apiOnline === true ? "Online" : apiOnline === false ? "Offline" : "..."}
            </span>
          </div>
        </nav>
      </div>
    </header>
  );
}
