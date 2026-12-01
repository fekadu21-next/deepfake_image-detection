import React, { useEffect, useRef, useState } from "react";
import {
  Check, Clock, Database, RefreshCw, Percent, SlidersHorizontal,
  Activity, ShieldCheck, AlertTriangle, Cpu, Zap, TrendingUp,
} from "lucide-react";
import LoadingState from "../common/LoadingState";
import { useTheme } from "../../context/ThemeContext";

/* ══════════════════════════════════════════════════════════════
   Animated confidence bar — uses CSS animation so it fires on mount
══════════════════════════════════════════════════════════════ */
function AnimatedBar({ label, pct, grad, dotClass, textClass, delay = 0 }) {
  const { isDark } = useTheme();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  return (
    <div className={`transition-all duration-500 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}>
      <div className="flex justify-between text-xs mb-1.5">
        <span className={`font-semibold flex items-center gap-1.5 ${textClass}`}>
          <span className={`w-2 h-2 rounded-full ${dotClass}`} />
          {label}
        </span>
        <span className={`font-mono font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
          {pct.toFixed(2)}%
        </span>
      </div>
      <div className={`w-full rounded-full h-2.5 overflow-hidden ${isDark ? "bg-slate-800/80" : "bg-slate-100"}`}>
        <div
          className={`bg-gradient-to-r ${grad} h-full rounded-full`}
          style={{
            width: visible ? `${Math.max(pct, 0.4)}%` : "0%",
            transition: `width 0.9s cubic-bezier(0.4,0,0.2,1) ${delay}ms`,
          }}
        />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   Circular gauge for the main confidence score
══════════════════════════════════════════════════════════════ */
function CircleGauge({ pct, colorClass, glowColor }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const [drawn, setDrawn] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setDrawn(pct), 200);
    return () => clearTimeout(t);
  }, [pct]);

  const dash = (drawn / 100) * circ;

  return (
    <svg width="96" height="96" viewBox="0 0 96 96" className="rotate-[-90deg]">
      {/* track */}
      <circle cx="48" cy="48" r={r} fill="none" strokeWidth="8"
        className="stroke-slate-200 dark:stroke-slate-800" />
      {/* fill */}
      <circle
        cx="48" cy="48" r={r} fill="none" strokeWidth="8"
        strokeLinecap="round"
        style={{
          strokeDasharray: `${dash} ${circ - dash}`,
          transition: "stroke-dasharray 1s cubic-bezier(0.4,0,0.2,1) 0.2s",
          filter: `drop-shadow(0 0 6px ${glowColor})`,
        }}
        className={colorClass}
      />
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════
   Metric chip
══════════════════════════════════════════════════════════════ */
function Chip({ icon: Icon, iconClass, label, value }) {
  const { isDark } = useTheme();
  const inner = isDark
    ? "bg-[#060f20] border-blue-900/50 hover:border-blue-700/60"
    : "bg-white/80 border-slate-200 hover:border-indigo-200 shadow-xs";
  const txt = isDark ? "text-white" : "text-slate-900";
  const sub = isDark ? "text-slate-400" : "text-slate-500";

  return (
    <div className={`p-2.5 rounded-xl border text-center transition-all duration-200 ${inner}`}>
      <div className={`text-[10px] font-medium flex items-center justify-center gap-1 ${sub}`}>
        <Icon className={`w-3 h-3 ${iconClass}`} />{label}
      </div>
      <div className={`text-xs font-bold mt-0.5 font-mono ${txt}`}>{value}</div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   Verdict icon — big animated icon for the classification
══════════════════════════════════════════════════════════════ */
function VerdictIcon({ prediction }) {
  if (prediction === "REAL")
    return <ShieldCheck className="w-7 h-7 stroke-[2.5]" />;
  if (prediction === "TAMPERED")
    return <AlertTriangle className="w-7 h-7 stroke-[2.5]" />;
  return <Cpu className="w-7 h-7 stroke-[2.5]" />;
}

/* ══════════════════════════════════════════════════════════════
   Main component
══════════════════════════════════════════════════════════════ */
export default function PredictionResult({ previewUrl, prediction, loading, onReset }) {
  const { isDark } = useTheme();
  const [revealed, setRevealed] = useState(false);

  /* Trigger reveal animation when results arrive */
  useEffect(() => {
    if (prediction && !loading) {
      setRevealed(false);
      const t = setTimeout(() => setRevealed(true), 60);
      return () => clearTimeout(t);
    }
  }, [prediction, loading]);

  /* ── Extract probabilities safely ── */
  const getProbs = () => {
    if (!prediction) return { real: 0, tampered: 0, synthetic: 0, mainConf: 0 };
    const p = prediction.probabilities || {};
    const real      = Number(p.REAL      ?? p.real      ?? 0);
    const tampered  = Number(p.TAMPERED  ?? p.tampered  ?? 0);
    const synthetic = Number(p.SYNTHETIC ?? p.synthetic ?? 0);
    const mainConf  = typeof prediction.confidence === "number"
      ? prediction.confidence
      : prediction.prediction === "REAL" ? real
      : prediction.prediction === "TAMPERED" ? tampered
      : synthetic;
    return {
      real:      Math.min(100, Math.max(0, real)),
      tampered:  Math.min(100, Math.max(0, tampered)),
      synthetic: Math.min(100, Math.max(0, synthetic)),
      mainConf:  Math.min(100, Math.max(0, mainConf)),
    };
  };
  const { real, tampered, synthetic, mainConf } = getProbs();

  /* ── Class theme tokens ── */
  const cls = {
    REAL: {
      banner:    isDark
        ? "bg-gradient-to-br from-emerald-950/70 to-teal-950/50 border-emerald-500/40"
        : "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200",
      iconBg:    isDark
        ? "bg-gradient-to-br from-emerald-500 to-teal-500 shadow-[0_0_20px_rgba(16,185,129,0.5)]"
        : "bg-gradient-to-br from-emerald-500 to-teal-500 shadow-[0_4px_16px_rgba(16,185,129,0.4)]",
      label:     isDark ? "text-emerald-300" : "text-emerald-700",
      sublabel:  isDark ? "text-emerald-400/70" : "text-emerald-600/80",
      gaugeClr:  "stroke-emerald-500",
      gaugeGlow: "rgba(16,185,129,0.6)",
      badge:     isDark ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" : "bg-emerald-100 text-emerald-800 border-emerald-200",
      desc:      "Camera-sensor authentic. No synthetic noise or splicing patterns detected.",
    },
    TAMPERED: {
      banner:    isDark
        ? "bg-gradient-to-br from-amber-950/70 to-orange-950/50 border-amber-500/40"
        : "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200",
      iconBg:    isDark
        ? "bg-gradient-to-br from-amber-500 to-orange-500 shadow-[0_0_20px_rgba(245,158,11,0.5)]"
        : "bg-gradient-to-br from-amber-500 to-orange-500 shadow-[0_4px_16px_rgba(245,158,11,0.4)]",
      label:     isDark ? "text-amber-300" : "text-amber-700",
      sublabel:  isDark ? "text-amber-400/70" : "text-amber-600/80",
      gaugeClr:  "stroke-amber-500",
      gaugeGlow: "rgba(245,158,11,0.6)",
      badge:     isDark ? "bg-amber-500/15 text-amber-300 border-amber-500/30" : "bg-amber-100 text-amber-800 border-amber-200",
      desc:      "Localized pixel inconsistencies, copy-move artifacts, or splicing detected.",
    },
    SYNTHETIC: {
      banner:    isDark
        ? "bg-gradient-to-br from-purple-950/70 to-indigo-950/50 border-purple-500/40"
        : "bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200",
      iconBg:    isDark
        ? "bg-gradient-to-br from-purple-600 to-indigo-600 shadow-[0_0_20px_rgba(168,85,247,0.5)]"
        : "bg-gradient-to-br from-purple-600 to-indigo-600 shadow-[0_4px_16px_rgba(168,85,247,0.4)]",
      label:     isDark ? "text-purple-300" : "text-purple-700",
      sublabel:  isDark ? "text-purple-400/70" : "text-purple-600/80",
      gaugeClr:  "stroke-purple-500",
      gaugeGlow: "rgba(168,85,247,0.6)",
      badge:     isDark ? "bg-purple-500/15 text-purple-300 border-purple-500/30" : "bg-purple-100 text-purple-800 border-purple-200",
      desc:      "AI diffusion-model fingerprints detected (DALL-E / Midjourney / Stable Diffusion).",
    },
  };
  const t = prediction ? (cls[prediction.prediction] ?? cls.SYNTHETIC) : null;

  /* ── Token shorthands ── */
  const card  = isDark
    ? "bg-[#0b162b]/95 border-blue-900/40 shadow-2xl backdrop-blur-sm"
    : "bg-white/95 border-slate-200/80 shadow-lg backdrop-blur-sm";
  const hdr   = isDark
    ? "bg-gradient-to-r from-[#071426] to-[#0a1a33] border-blue-900/40 text-white"
    : "bg-gradient-to-r from-slate-900 to-slate-800 border-slate-800 text-white";
  const inner = isDark
    ? "bg-[#060f20]/80 border-blue-900/40"
    : "bg-slate-50/80 border-slate-200";
  const txt   = isDark ? "text-white" : "text-slate-900";
  const sub   = isDark ? "text-slate-400" : "text-slate-500";

  /* ── Empty state ── */
  const emptyState = (
    <div className={`flex flex-col items-center justify-center flex-1 min-h-[280px] ${sub}`}>
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 border transition-all ${
        isDark ? "bg-blue-500/10 border-blue-500/20" : "bg-blue-50 border-blue-100"
      }`}>
        <SlidersHorizontal className="w-8 h-8 text-blue-500 opacity-60" />
      </div>
      <p className={`text-sm font-semibold mb-1 ${txt}`}>Awaiting Analysis</p>
      <p className={`text-xs text-center max-w-[220px] leading-relaxed ${sub}`}>
        Upload an image on the left and click{" "}
        <span className="font-bold text-blue-500">Analyze</span> to run forensic inference
      </p>
    </div>
  );

  return (
    <div className={`rounded-2xl border transition-all duration-300 overflow-hidden flex flex-col h-full ${card}`}>
      {/* ── Header ── always dark */}
      <div className={`px-5 py-3.5 flex items-center justify-between border-b ${hdr}`}>
        <div className="flex items-center gap-2 font-bold text-sm tracking-wide">
          <div className="w-5 h-5 rounded bg-blue-500/30 border border-blue-400/40 flex items-center justify-center text-blue-300">
            <SlidersHorizontal className="w-3 h-3" />
          </div>
          <span>2. Forensic Result</span>
        </div>
        <span className="text-[11px] font-semibold text-blue-300/90 bg-blue-900/40 px-2 py-0.5 rounded-full border border-blue-700/40">
          3-Class Softmax
        </span>
      </div>

      <div className="flex flex-col flex-1 p-5 gap-4 overflow-y-auto">
        {/* Loading */}
        {loading && <LoadingState previewUrl={previewUrl} />}

        {/* Empty */}
        {!loading && !prediction && emptyState}

        {/* Result */}
        {!loading && prediction && t && (
          <div
            className={`flex flex-col gap-4 transition-all duration-500 ${
              revealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            {/* ── Top row: image + verdict ── */}
            <div className="grid md:grid-cols-12 gap-4">

              {/* Analyzed image */}
              <div className="md:col-span-5">
                <div
                  className="relative rounded-xl overflow-hidden border shadow-md"
                  style={{ aspectRatio: "4/3" }}
                >
                  <img
                    src={previewUrl}
                    alt="Analyzed"
                    className="w-full h-full object-cover"
                  />
                  {/* gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />
                  {/* verdict badge on image */}
                  <div className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full border backdrop-blur-md ${t.badge}`}>
                    {prediction.prediction}
                  </div>
                  {/* bottom bar */}
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-mono text-slate-300 bg-black/60 px-2.5 py-1 rounded-lg backdrop-blur-md border border-white/10">
                    <span>224×224 RGB</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <Check className="w-3 h-3" /> Verified
                    </span>
                  </div>
                </div>
              </div>

              {/* Verdict panel */}
              <div className="md:col-span-7 flex flex-col gap-3">

                {/* Big verdict banner */}
                <div className={`animate-verdict-pop p-4 rounded-2xl border flex items-center gap-4 ${t.banner}`}>
                  {/* Circular gauge + icon */}
                  <div className="relative flex-shrink-0 w-24 h-24 flex items-center justify-center">
                    <CircleGauge
                      pct={mainConf}
                      colorClass={t.gaugeClr}
                      glowColor={t.gaugeGlow}
                    />
                    <div className={`absolute inset-0 flex flex-col items-center justify-center`}>
                      <span className={`text-[11px] font-black font-mono ${t.label}`}>
                        {mainConf.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {/* Verdict text */}
                  <div className="flex-1 min-w-0">
                    <div className={`text-[11px] font-bold uppercase tracking-widest mb-0.5 ${t.sublabel}`}>
                      Classification Verdict
                    </div>
                    <div className={`text-2xl font-black tracking-tight leading-none ${t.label}`}>
                      {prediction.prediction}
                    </div>
                    <p className={`text-xs mt-1.5 leading-relaxed ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                      {t.desc}
                    </p>
                  </div>
                </div>

                {/* 4 metric chips */}
                <div className="grid grid-cols-4 gap-2">
                  <Chip icon={Percent}    iconClass="text-blue-500"    label="Confidence" value={`${mainConf.toFixed(1)}%`} />
                  <Chip icon={Clock}      iconClass="text-blue-400"    label="Latency"    value={`~${Math.round((prediction.processing_time || 0) * 1000)}ms`} />
                  <Chip icon={TrendingUp} iconClass="text-emerald-500" label="Softmax"    value="Norm." />
                  <Chip icon={Database}   iconClass="text-indigo-400"  label="Model"      value="EffNet" />
                </div>
              </div>
            </div>

            {/* ── Confidence breakdown ── */}
            <div className={`p-4 rounded-2xl border space-y-3.5 ${inner}`}>
              <div className={`text-xs font-bold flex items-center justify-between mb-0.5 ${txt}`}>
                <span className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-blue-500" />
                  Class Confidence Breakdown
                </span>
                <span className={`text-[10px] font-mono ${sub}`}>
                  Σ = {(real + tampered + synthetic).toFixed(1)}%
                </span>
              </div>

              <AnimatedBar
                label="REAL (Authentic)"
                pct={real}
                grad="from-emerald-500 to-teal-400"
                dotClass="bg-emerald-500 shadow-[0_0_6px_#34d399]"
                textClass={isDark ? "text-emerald-400" : "text-emerald-700"}
                delay={100}
              />
              <AnimatedBar
                label="TAMPERED (Edited)"
                pct={tampered}
                grad="from-amber-500 to-orange-400"
                dotClass="bg-amber-500 shadow-[0_0_6px_#fbbf24]"
                textClass={isDark ? "text-amber-400" : "text-amber-700"}
                delay={250}
              />
              <AnimatedBar
                label="SYNTHETIC (AI Gen.)"
                pct={synthetic}
                grad="from-purple-500 to-indigo-500"
                dotClass="bg-purple-500 shadow-[0_0_6px_#c084fc]"
                textClass={isDark ? "text-purple-400" : "text-purple-700"}
                delay={400}
              />

              {/* Ratio strip */}
              <div className={`pt-2 border-t flex items-center justify-between text-[11px] font-mono ${
                isDark ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"
              }`}>
                <span>Ratio:</span>
                <span>
                  <span className="text-emerald-500 font-bold">{real.toFixed(1)}%R</span>
                  {" : "}
                  <span className="text-amber-500 font-bold">{tampered.toFixed(1)}%T</span>
                  {" : "}
                  <span className="text-purple-500 font-bold">{synthetic.toFixed(1)}%S</span>
                </span>
              </div>
            </div>

            {/* ── Reset ── */}
            <button
              onClick={onReset}
              className={`w-full py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-200 group ${
                isDark
                  ? "border-blue-900/60 bg-[#061024] hover:bg-blue-900/30 text-slate-300 hover:text-white hover:border-blue-700/60"
                  : "border-slate-200 bg-white hover:bg-indigo-50 text-slate-700 hover:border-indigo-300 hover:text-indigo-700 shadow-xs"
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
              Analyze Another Photo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
