import React, { useEffect, useState } from "react";
import { ShieldCheck, Fingerprint, Cpu, Scan, Zap, Eye } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

/* Animated scanning beam that sweeps over the uploaded image preview */
function ScanBeam({ isDark }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
      {/* Horizontal scan line sweeping top to bottom */}
      <div
        className="absolute left-0 right-0 h-[3px] animate-forensic-scan"
        style={{
          background: isDark
            ? "linear-gradient(90deg, transparent 0%, rgba(34,211,238,0.9) 20%, rgba(99,102,241,1) 50%, rgba(34,211,238,0.9) 80%, transparent 100%)"
            : "linear-gradient(90deg, transparent 0%, rgba(99,102,241,0.8) 20%, rgba(79,70,229,1) 50%, rgba(99,102,241,0.8) 80%, transparent 100%)",
          boxShadow: isDark
            ? "0 0 12px 4px rgba(34,211,238,0.5)"
            : "0 0 12px 4px rgba(99,102,241,0.4)",
        }}
      />
      {/* Vertical scan line sweeping left to right */}
      <div
        className="absolute top-0 bottom-0 w-[2px] animate-forensic-scan-h"
        style={{
          background: isDark
            ? "linear-gradient(180deg, transparent 0%, rgba(34,211,238,0.6) 50%, transparent 100%)"
            : "linear-gradient(180deg, transparent 0%, rgba(99,102,241,0.5) 50%, transparent 100%)",
          boxShadow: isDark
            ? "0 0 8px 2px rgba(34,211,238,0.3)"
            : "0 0 8px 2px rgba(99,102,241,0.3)",
        }}
      />
      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: isDark
            ? "linear-gradient(rgba(34,211,238,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.3) 1px, transparent 1px)"
            : "linear-gradient(rgba(99,102,241,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.25) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      {/* Corner reticles */}
      {[
        "top-2 left-2 border-t-2 border-l-2",
        "top-2 right-2 border-t-2 border-r-2",
        "bottom-2 left-2 border-b-2 border-l-2",
        "bottom-2 right-2 border-b-2 border-r-2",
      ].map((pos, i) => (
        <span
          key={i}
          className={`absolute w-5 h-5 ${pos} ${
            isDark ? "border-cyan-400" : "border-indigo-500"
          } animate-pulse`}
        />
      ))}
    </div>
  );
}

/* Animated step pipeline shown during loading */
const STEPS = [
  { icon: Eye,         label: "Decoding image pixels",          color: "text-blue-400",    ms: 0    },
  { icon: Scan,        label: "Extracting frequency features",   color: "text-cyan-400",    ms: 600  },
  { icon: Fingerprint, label: "PRNU & compression analysis",     color: "text-violet-400",  ms: 1200 },
  { icon: Cpu,         label: "EfficientNetV2-B2 inference",     color: "text-indigo-400",  ms: 1800 },
  { icon: Zap,         label: "Softmax class probabilities",     color: "text-emerald-400", ms: 2400 },
  { icon: ShieldCheck, label: "Generating forensic verdict",     color: "text-blue-400",    ms: 3000 },
];

export default function LoadingState({ previewUrl, message }) {
  const { isDark } = useTheme();
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Advance steps on a staggered timer
    const timers = STEPS.map((step, i) =>
      setTimeout(() => setActiveStep(i), step.ms)
    );
    // Smooth progress bar animation
    const start = Date.now();
    const duration = 3600;
    const raf = setInterval(() => {
      const elapsed = Date.now() - start;
      setProgress(Math.min(95, (elapsed / duration) * 100));
    }, 50);
    return () => {
      timers.forEach(clearTimeout);
      clearInterval(raf);
    };
  }, []);

  return (
    <div className="flex flex-col h-full w-full gap-4">
      {/* Top: Uploaded image with scanning overlay */}
      {previewUrl && (
        <div className={`relative rounded-xl overflow-hidden border ${
          isDark ? "border-blue-500/40" : "border-indigo-300"
        }`} style={{ aspectRatio: "4/3" }}>
          <img
            src={previewUrl}
            alt="Scanning"
            className="w-full h-full object-cover"
          />
          {/* Dark overlay */}
          <div className={`absolute inset-0 ${
            isDark ? "bg-black/55" : "bg-indigo-900/35"
          }`} />
          <ScanBeam isDark={isDark} />
          {/* Center scanning label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 pointer-events-none">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold backdrop-blur-md border ${
              isDark
                ? "bg-black/60 border-cyan-400/40 text-cyan-300"
                : "bg-white/80 border-indigo-300 text-indigo-700"
            }`}>
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500" />
              </span>
              Forensic Scan Active
            </div>
          </div>
        </div>
      )}

      {/* Bottom: Pipeline steps + progress */}
      <div className={`flex-1 rounded-xl border p-4 ${
        isDark
          ? "bg-[#060f20] border-blue-900/50"
          : "bg-white border-indigo-100 shadow-sm"
      }`}>
        {/* Title row */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
              isDark
                ? "bg-blue-600/20 border border-blue-500/30 text-blue-400"
                : "bg-gradient-to-br from-blue-500 to-indigo-600 text-white"
            }`}>
              <Fingerprint className="w-4 h-4" />
            </div>
            <span className={`text-sm font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
              Neural Forensic Analysis
            </span>
          </div>
          <span className={`text-[10px] font-mono font-bold px-2 py-1 rounded-full border ${
            isDark
              ? "bg-blue-950 border-blue-500/30 text-blue-300"
              : "bg-indigo-50 border-indigo-200 text-indigo-700"
          }`}>
            EfficientNetV2-B2
          </span>
        </div>

        {/* Step pipeline */}
        <div className="space-y-2.5 mb-4">
          {STEPS.map((step, i) => {
            const StepIcon = step.icon;
            const done = i < activeStep;
            const active = i === activeStep;
            return (
              <div
                key={i}
                className={`flex items-center gap-3 transition-all duration-400 ${
                  done ? "opacity-50" : active ? "opacity-100" : "opacity-25"
                }`}
              >
                {/* Status dot */}
                <div className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center transition-all duration-300 ${
                  done
                    ? "bg-emerald-500/20 border border-emerald-500/50"
                    : active
                    ? isDark ? "bg-blue-600/30 border border-blue-400/60 animate-pulse" : "bg-indigo-50 border border-indigo-400 animate-pulse"
                    : isDark ? "bg-slate-800 border border-slate-700" : "bg-slate-100 border border-slate-200"
                }`}>
                  {done ? (
                    <svg className="w-3 h-3 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <StepIcon className={`w-2.5 h-2.5 ${active ? step.color : isDark ? "text-slate-600" : "text-slate-400"}`} />
                  )}
                </div>
                {/* Label */}
                <span className={`text-xs font-medium flex-1 ${
                  done
                    ? isDark ? "text-slate-500 line-through decoration-slate-700" : "text-slate-400 line-through"
                    : active
                    ? isDark ? "text-white font-bold" : "text-slate-900 font-bold"
                    : isDark ? "text-slate-600" : "text-slate-400"
                }`}>
                  {step.label}
                </span>
                {/* Running indicator */}
                {active && (
                  <span className="flex gap-0.5">
                    {[0, 1, 2].map((d) => (
                      <span
                        key={d}
                        className={`w-1 h-1 rounded-full animate-bounce ${step.color.replace("text-", "bg-")}`}
                        style={{ animationDelay: `${d * 150}ms` }}
                      />
                    ))}
                  </span>
                )}
                {done && (
                  <span className={`text-[9px] font-mono ${isDark ? "text-slate-600" : "text-slate-400"}`}>✓</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Progress bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-[10px]">
            <span className={`font-mono ${isDark ? "text-slate-500" : "text-slate-400"}`}>
              Inference Pass
            </span>
            <span className={`font-mono font-bold ${isDark ? "text-blue-400" : "text-indigo-600"}`}>
              {Math.round(progress)}%
            </span>
          </div>
          <div className={`h-1.5 w-full rounded-full overflow-hidden ${isDark ? "bg-slate-800" : "bg-slate-100"}`}>
            <div
              className="h-full rounded-full transition-all duration-100 ease-linear bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
