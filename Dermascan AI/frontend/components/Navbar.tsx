"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Activity, Info, LayoutDashboard } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    async function checkHealth() {
      try {
        const res = await fetch("http://localhost:8000/api/health");
        if (res.ok) {
          setApiOnline(true);
        } else {
          setApiOnline(false);
        }
      } catch (err) {
        setApiOnline(false);
      }
    }
    checkHealth();
    const interval = setInterval(checkHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  const navLinks = [
    {
      href: "/",
      label: "Scanner HUD",
      icon: LayoutDashboard,
      isActive: pathname === "/",
    },
    {
      href: "/about",
      label: "About Project",
      icon: Info,
      isActive: pathname === "/about",
    },
  ];

  return (
    <header className="sticky top-0 z-50 px-3 sm:px-6 pt-2 sm:pt-3 print:hidden">
      <div className="max-w-7xl mx-auto liquid-glass rounded-xl px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between transition-all">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center space-x-3 group active:scale-[0.97] transition-all duration-200 shrink-0"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center shadow-[0_0_16px_rgba(56,189,248,0.4)] group-hover:scale-105 transition-transform">
            <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-slate-950 font-bold" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-sm sm:text-base text-white tracking-tight">
                DermaScan <span className="text-sky-400">AI</span>
              </span>
              <span className="text-[9px] uppercase font-mono tracking-widest px-2 py-0.5 rounded-md bg-white/[0.06] text-sky-300 border border-white/[0.08] shadow-inner">
                v2.0 PRO
              </span>
            </div>
            <p className="text-[10px] text-slate-400 hidden md:block font-medium">
              Clinical Lesion Screening & Attention Rollout
            </p>
          </div>
        </Link>

        {/* Center / Right Navigation Tabs */}
        <div className="flex items-center space-x-1.5 sm:space-x-2.5">
          <nav className="flex items-center space-x-1 sm:space-x-1.5">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold active:scale-[0.97] transition-all duration-200 ${
                    item.isActive
                      ? "liquid-glass-primary text-white shadow-sm"
                      : "liquid-glass-button text-slate-300 hover:text-white"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${item.isActive ? "text-white" : "text-sky-400"}`} />
                  <span className="hidden xs:inline sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* API Health Status Ticker */}
          <div className="hidden lg:flex items-center space-x-2 px-3 py-1.5 rounded-lg liquid-glass-subtle text-xs">
            <span
              className={`w-2 h-2 rounded-full ${
                apiOnline === true
                  ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] animate-pulse"
                  : apiOnline === false
                  ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.9)]"
                  : "bg-amber-400 animate-ping"
              }`}
            />
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-300">
              {apiOnline === true ? "FastAPI: Online [8000]" : apiOnline === false ? "FastAPI: Offline" : "Connecting..."}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
