import React, { useState } from "react";
import { Shield, Menu, X, Eye, Cpu, ArrowUpRight, Sun, Moon } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function Navbar({ modelLoaded }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();

  const scrollTo = (id) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  /* ── Shared nav link style ── */
  const navLink = (extra = "") =>
    `px-4 py-1.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
      isDark
        ? "text-slate-300 hover:text-white hover:bg-blue-500/20"
        : "text-slate-600 hover:text-slate-900 hover:bg-blue-50"
    } ${extra}`;

  return (
    <nav
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        isDark
          ? "bg-[#030914]/95 backdrop-blur-xl border-blue-900/30 text-white"
          : "bg-white/95 backdrop-blur-xl border-slate-200 text-slate-800 shadow-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ── Brand ── */}
          <button
            onClick={() => scrollTo("hero")}
            className="flex items-center gap-2.5 select-none group shrink-0"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center p-1.5 border transition-all ${
              isDark
                ? "bg-blue-600/20 border-blue-500/40 group-hover:border-blue-400 group-hover:shadow-[0_0_16px_rgba(59,130,246,0.35)]"
                : "bg-blue-50 border-blue-200 group-hover:bg-blue-100 group-hover:border-blue-300"
            }`}>
              <img src="/logo.svg" alt="Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className={`text-base font-extrabold tracking-tight transition-colors ${
                isDark ? "text-white group-hover:text-blue-400" : "text-slate-900 group-hover:text-blue-600"
              }`}>AI Image Forensics</div>
              <div className="text-[10px] font-medium text-slate-500 -mt-0.5 hidden sm:block">
                Deepfake &amp; Tamper Verification
              </div>
            </div>
          </button>

          {/* ── Center Nav (desktop) ── */}
          <div className={`hidden md:flex items-center gap-1 p-1 rounded-xl border ${
            isDark ? "bg-slate-900/70 border-blue-900/40" : "bg-slate-100 border-slate-200"
          }`}>
            <button onClick={() => scrollTo("hero")} className={navLink()}>Home</button>
            <button onClick={() => scrollTo("analysis")} className={navLink()}>
              <Eye className="w-3.5 h-3.5 text-blue-500" />Analysis
            </button>
            <button onClick={() => scrollTo("model")} className={navLink()}>
              <Cpu className="w-3.5 h-3.5 text-indigo-500" />Model
            </button>
          </div>

          {/* ── Right: status + theme + CTA ── */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className={`p-2 rounded-xl border transition-all ${
                isDark
                  ? "bg-slate-900 border-blue-900/50 text-amber-300 hover:bg-slate-800 hover:border-amber-500/40"
                  : "bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            </button>

            {/* Status pill */}
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
              isDark
                ? "bg-slate-900/90 border-blue-900/50 text-slate-200"
                : "bg-white border-slate-200 text-slate-700 shadow-xs"
            }`}>
              <span className={`w-2 h-2 rounded-full ${
                modelLoaded === true  ? "bg-emerald-500 shadow-[0_0_8px_#10b981]"
                : modelLoaded === false ? "bg-rose-500"
                : "bg-amber-400 animate-pulse"
              }`} />
              <span className="font-semibold">
                {modelLoaded === true ? "Model Ready" : modelLoaded === false ? "API Offline" : "Connecting..."}
              </span>
            </div>

            <button
              onClick={() => scrollTo("analysis")}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-[0_0_14px_rgba(37,99,235,0.35)] transition-all hover:-translate-y-0.5"
            >
              Analyze<ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* ── Mobile bar ── */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg border ${isDark ? "bg-slate-900 border-blue-900/50 text-amber-300" : "bg-slate-100 border-slate-300 text-slate-600"}`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-lg transition ${isDark ? "text-slate-300 hover:bg-slate-800" : "text-slate-600 hover:bg-slate-100"}`}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile dropdown ── */}
      {mobileMenuOpen && (
        <div className={`md:hidden border-t px-4 pt-3 pb-5 space-y-1 ${isDark ? "border-blue-900/40 bg-[#071328]" : "border-slate-200 bg-white"}`}>
          {[["hero","Home"], ["analysis","Analysis"], ["model","Model"]].map(([id, label]) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-semibold transition ${
                isDark ? "text-slate-200 hover:bg-blue-600/20 hover:text-white" : "text-slate-700 hover:bg-slate-100 hover:text-blue-600"
              }`}
            >{label}</button>
          ))}
        </div>
      )}
    </nav>
  );
}
