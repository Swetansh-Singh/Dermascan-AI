"use client";

interface ClassBreakdownItem {
  class_code: string;
  name: string;
  short_name: string;
  category: "Malignant" | "Pre-cancerous" | "Benign";
  risk_level: string;
  badge_color: string;
  probability: number;
  percentage: string;
  description: string;
}

interface ProbabilityBreakdownProps {
  items: ClassBreakdownItem[];
}

export default function ProbabilityBreakdown({ items }: ProbabilityBreakdownProps) {
  return (
    <div className="p-5 sm:p-6 rounded-xl liquid-glass relative overflow-hidden">
      <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-white/[0.08]">
        <div>
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
            Differential Diagnosis Distribution
          </h3>
          <p className="text-[11px] text-slate-400 font-medium mt-0.5">
            Full 7-Class Softmax Probability Distribution
          </p>
        </div>
        <span className="text-[10px] text-sky-400 font-mono px-2 py-0.5 rounded liquid-glass-subtle">
          ViT-B/16
        </span>
      </div>

      <div className="space-y-3">
        {items.map((item, index) => {
          const isMalignant = item.category === "Malignant";
          const isPreCancer = item.category === "Pre-cancerous";
          const barColor = isMalignant
            ? "from-rose-500 to-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.5)]"
            : isPreCancer
            ? "from-amber-500 to-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.5)]"
            : "from-emerald-500 to-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]";

          const categoryBadge = isMalignant
            ? "text-rose-400 bg-rose-500/10 border-rose-500/20"
            : isPreCancer
            ? "text-amber-400 bg-amber-500/10 border-amber-500/20"
            : "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";

          return (
            <div key={item.class_code} className="group p-2 rounded-lg hover:bg-white/[0.03] transition-colors">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-[10px] text-slate-500 font-bold">
                    #{String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-semibold text-slate-200 group-hover:text-white transition-colors">
                    {item.name}
                  </span>
                  <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded border ${categoryBadge}`}>
                    {item.category}
                  </span>
                </div>
                <span className="font-mono font-bold text-slate-200 text-xs">
                  {item.percentage}
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-1.5 rounded-full bg-slate-900/80 border border-white/[0.05] overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ease-out ${barColor}`}
                  style={{ width: `${Math.max(item.probability * 100, 1.5)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

