"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, BookOpen } from "lucide-react";

export default function AbcdeModal() {
  const [isOpen, setIsOpen] = useState(false);

  const criteria = [
    { letter: "A", name: "Asymmetry", desc: "One half of the spot does not match the other half in shape or outline." },
    { letter: "B", name: "Border", desc: "The edges are irregular, ragged, notched, blurred, or poorly defined." },
    { letter: "C", name: "Color", desc: "The color is not uniform; shades of tan, brown, black, or red/white patches." },
    { letter: "D", name: "Diameter", desc: "Spot is larger than 6 millimeters across (~pencil eraser), though melanomas can be smaller." },
    { letter: "E", name: "Evolving", desc: "The spot is changing in size, shape, color, surface texture, or begins itching or bleeding." },
  ];

  return (
    <div className="rounded-xl bg-slate-900/80 border border-slate-800 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-800/40 transition-colors"
      >
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-200">
          <BookOpen className="w-4 h-4 text-sky-400" />
          <span>Melanoma ABCDE Diagnostic Criteria Reference</span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>

      {isOpen && (
        <div className="p-4 pt-2 border-t border-slate-800/80 space-y-2.5">
          {criteria.map((c) => (
            <div key={c.letter} className="flex items-start space-x-3 text-xs">
              <span className="w-6 h-6 rounded-md bg-sky-500/15 border border-sky-500/30 text-sky-400 font-bold flex items-center justify-center shrink-0">
                {c.letter}
              </span>
              <div>
                <span className="font-bold text-slate-200">{c.name}: </span>
                <span className="text-slate-400">{c.desc}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

