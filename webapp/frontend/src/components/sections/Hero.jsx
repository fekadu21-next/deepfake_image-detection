import React from "react";
import { Search, ArrowRight, Cpu } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

/* ─── Board tile definitions ─────────────────────────────────────────────── */
const BOARD_TILES = [
  {
    id: "syn-portrait",
    src: "/board/board_syn_portrait.jpg",
    alt: "AI-generated synthetic portrait",
    spanClass: "col-span-7 row-span-4",
    animClass: "animate-kenburns-a",
    // Violet ring + badge = Synthetic
    ring: "ring-violet-400/85",
    bracket: "border-violet-300",
    glow: "group-hover/tile:shadow-[inset_0_0_28px_4px_rgba(139,92,246,0.22)]",
    objectPos: "object-top",
  },
  {
    id: "real-landscape",
    src: "/board/board_real_landscape.jpg",
    alt: "Edited & tampered people composite",
    spanClass: "col-span-5 row-span-3",
    animClass: "animate-kenburns-b",
    // Amber = Tampered
    ring: "ring-amber-400/85",
    bracket: "border-amber-300",
    glow: "group-hover/tile:shadow-[inset_0_0_28px_4px_rgba(245,158,11,0.22)]",
    objectPos: "object-center",
  },
  {
    id: "tampered",
    src: "/board/board_tampered.jpg",
    alt: "Tampered & spliced forensic sample",
    spanClass: "col-span-5 row-span-3",
    animClass: "animate-kenburns-a",
    // Amber = Tampered
    ring: "ring-amber-400/85",
    bracket: "border-amber-300",
    glow: "group-hover/tile:shadow-[inset_0_0_28px_4px_rgba(245,158,11,0.22)]",
    objectPos: "object-center",
  },
  {
    id: "real-portrait",
    src: "/board/board_real_portrait.jpg",
    alt: "Authentic real portrait photograph",
    spanClass: "col-span-4 row-span-2",
    animClass: "animate-kenburns-b",
    // Emerald = Real
    ring: "ring-emerald-400/85",
    bracket: "border-emerald-300",
    glow: "group-hover/tile:shadow-[inset_0_0_28px_4px_rgba(16,185,129,0.22)]",
    objectPos: "object-top",
  },
  {
    id: "syn-scene",
    src: "/board/board_syn_scene.jpg",
    alt: "AI-generated synthetic scene",
    spanClass: "col-span-3 row-span-2",
    animClass: "animate-kenburns-a",
    // Violet = Synthetic
    ring: "ring-violet-400/85",
    bracket: "border-violet-300",
    glow: "group-hover/tile:shadow-[inset_0_0_28px_4px_rgba(139,92,246,0.22)]",
    objectPos: "object-center",
  },
];

/* ─── Individual tile with all hover effects ─────────────────────────────── */
function BoardTile({ tile }) {
  return (
    <div
      className={`${tile.spanClass} relative overflow-hidden group/tile cursor-pointer
        transition-all duration-500 ease-out
        group-hover/board:[&:not(:hover)]:opacity-60
        group-hover/board:[&:not(:hover)]:saturate-50
        group-hover/board:[&:not(:hover)]:brightness-90`}
    >
      {/* Image with Ken Burns + zoom on hover */}
      <img
        src={tile.src}
        alt={tile.alt}
        draggable={false}
        className={`w-full h-full object-cover ${tile.objectPos ?? "object-center"} ${tile.animClass}
          transition-all duration-700 ease-out select-none
          group-hover/tile:scale-[1.12]
          group-hover/tile:brightness-[1.12]
          group-hover/tile:saturate-[1.18]`}
      />

      {/* Inner color glow on hover */}
      <div className={`pointer-events-none absolute inset-0 transition-all duration-400 ${tile.glow}`} />

      {/* Diagonal glass shimmer sweep on hover */}
      <div
        className="pointer-events-none absolute inset-y-0 w-[55%] -left-[55%]
          bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-20deg]
          group-hover/tile:-translate-x-0 translate-x-0
          group-hover/tile:translate-x-[290%] transition-transform duration-900 ease-out"
      />

      {/* Inner ring glow on hover */}
      <div
        className={`pointer-events-none absolute inset-0 ring-0 transition-all duration-300
          group-hover/tile:ring-2 group-hover/tile:ring-inset ${tile.ring}`}
      />

      {/* Corner scanner brackets — appear on hover, animated scale */}
      <span
        className={`pointer-events-none absolute top-2.5 left-2.5 w-4 h-4
          border-t-2 border-l-2 rounded-tl ${tile.bracket}
          opacity-0 scale-150
          group-hover/tile:opacity-100 group-hover/tile:scale-100
          transition-all duration-350 ease-out`}
      />
      <span
        className={`pointer-events-none absolute top-2.5 right-2.5 w-4 h-4
          border-t-2 border-r-2 rounded-tr ${tile.bracket}
          opacity-0 scale-150
          group-hover/tile:opacity-100 group-hover/tile:scale-100
          transition-all duration-350 ease-out delay-[30ms]`}
      />
      <span
        className={`pointer-events-none absolute bottom-2.5 left-2.5 w-4 h-4
          border-b-2 border-l-2 rounded-bl ${tile.bracket}
          opacity-0 scale-150
          group-hover/tile:opacity-100 group-hover/tile:scale-100
          transition-all duration-350 ease-out delay-[60ms]`}
      />
      <span
        className={`pointer-events-none absolute bottom-2.5 right-2.5 w-4 h-4
          border-b-2 border-r-2 rounded-br ${tile.bracket}
          opacity-0 scale-150
          group-hover/tile:opacity-100 group-hover/tile:scale-100
          transition-all duration-350 ease-out delay-[90ms]`}
      />
    </div>
  );
}

/* ─── Unified forensic paint-board ───────────────────────────────────────── */
function HeroUnifiedBoard({ isDark }) {
  return (
    <div className="relative w-full">
      {/* Pulsing aurora halo (always active) */}
      <div
        className={`animate-aurora absolute -inset-5 sm:-inset-7 rounded-[38px] blur-3xl pointer-events-none ${
          isDark
            ? "bg-gradient-to-tr from-blue-600/40 via-violet-600/28 to-cyan-500/28"
            : "bg-gradient-to-tr from-indigo-500/35 via-blue-400/28 to-violet-500/28"
        }`}
      />

      {/* Studio frame border with hover lift + glow */}
      <div
        className={`relative overflow-hidden rounded-[27px] p-[3px]
          transition-all duration-500 hover:-translate-y-2 ${
          isDark
            ? "bg-gradient-to-br from-cyan-400/50 via-blue-500/38 to-violet-500/50 shadow-[0_32px_90px_rgba(0,0,0,0.65)] hover:shadow-[0_44px_120px_rgba(37,99,235,0.42)]"
            : "bg-gradient-to-br from-indigo-400/80 via-blue-400/65 to-violet-400/80 shadow-[0_28px_80px_rgba(67,56,202,0.22)] hover:shadow-[0_42px_110px_rgba(79,70,229,0.38)]"
        }`}
      >
        {/* Single unified paint-board canvas */}
        <div
          className={`group/board relative grid grid-cols-12 grid-rows-6
            gap-[2px] h-[400px] sm:h-[480px] lg:h-[540px]
            rounded-[24px] overflow-hidden ${
            isDark ? "bg-[#060f20]" : "bg-[#c8d4f7]"
          }`}
        >
          {BOARD_TILES.map((tile) => (
            <BoardTile key={tile.id} tile={tile} />
          ))}

          {/* Vignette to unify edges */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: isDark
                ? "radial-gradient(ellipse at center, transparent 55%, rgba(4,13,28,0.42) 100%)"
                : "radial-gradient(ellipse at center, transparent 60%, rgba(30,41,59,0.16) 100%)",
            }}
          />

          {/* Continuous diagonal holographic shimmer */}
          <div className="pointer-events-none absolute inset-y-0 w-1/3 animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />

          {/* Continuous scan beam (always on) */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 animate-scanbeam">
            <div
              className={`w-full h-full ${
                isDark
                  ? "bg-gradient-to-b from-transparent via-cyan-400/22 to-cyan-300/48 border-b border-cyan-300/70"
                  : "bg-gradient-to-b from-transparent via-indigo-500/16 to-blue-500/36 border-b border-indigo-400/65"
              }`}
            />
          </div>

          {/* Outer corner reticles (always visible, zero text) */}
          {[
            "top-3 left-3 border-t-2 border-l-2 rounded-tl",
            "top-3 right-3 border-t-2 border-r-2 rounded-tr",
            "bottom-3 left-3 border-b-2 border-l-2 rounded-bl",
            "bottom-3 right-3 border-b-2 border-r-2 rounded-br",
          ].map((pos, i) => (
            <span
              key={i}
              className={`pointer-events-none absolute w-5 h-5 ${pos} ${
                isDark ? "border-cyan-400/55" : "border-indigo-500/50"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Main Hero section ──────────────────────────────────────────────────── */
export default function Hero({ onGetStarted }) {
  const { isDark } = useTheme();

  const classes = [
    {
      name: "REAL",
      description: "Authentic",
      dot: "bg-emerald-500",
      light: "border-emerald-300/80 bg-white/80 text-emerald-800 shadow-xs hover:bg-white",
      dark: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20",
    },
    {
      name: "TAMPERED",
      description: "Manipulated",
      dot: "bg-amber-500",
      light: "border-amber-300/80 bg-white/80 text-amber-800 shadow-xs hover:bg-white",
      dark: "border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20",
    },
    {
      name: "SYNTHETIC",
      description: "AI-generated",
      dot: "bg-violet-500",
      light: "border-violet-300/80 bg-white/80 text-violet-800 shadow-xs hover:bg-white",
      dark: "border-violet-500/30 bg-violet-500/10 text-violet-300 hover:bg-violet-500/20",
    },
  ];

  return (
    <section
      id="hero"
      className={`relative overflow-hidden border-b transition-colors duration-300 ${
        isDark
          ? "bg-gradient-to-br from-[#040d1c] via-[#071426] to-[#0a1a33] text-white border-slate-800/80"
          : "bg-gradient-to-br from-[#d8e2fd] via-[#e6ecff] to-[#d2dcfc] text-slate-900 border-indigo-200/80"
      }`}
    >
      {/* Background ambient blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className={`absolute -top-40 -right-28 w-[520px] h-[520px] rounded-full blur-[130px] ${
            isDark ? "bg-blue-600/16" : "bg-indigo-400/28"
          }`}
        />
        <div
          className={`absolute -bottom-20 -left-20 w-[420px] h-[320px] rounded-full blur-[120px] ${
            isDark ? "bg-indigo-600/12" : "bg-blue-400/22"
          }`}
        />
        <div
          className={`absolute top-1/2 left-1/3 w-[300px] h-[300px] rounded-full blur-[100px] ${
            isDark ? "bg-violet-600/10" : "bg-violet-400/22"
          }`}
        />
        {/* Dot grid */}
        <div
          className="absolute inset-0 opacity-[0.038]"
          style={{
            backgroundImage: `radial-gradient(${isDark ? "#6366f1" : "#4338ca"} 1px, transparent 1px)`,
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.3fr] gap-10 lg:gap-14 items-center">

          {/* ── Left column: text content ── */}
          <div className="max-w-xl">
            {/* Live pill */}
            <div
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 mb-5 border text-xs font-semibold tracking-wide ${
                isDark
                  ? "bg-blue-500/10 border-blue-400/22 text-blue-300"
                  : "bg-white/80 border-indigo-200 text-indigo-700 shadow-xs"
              }`}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-55" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500" />
              </span>
              <span>AI-POWERED DIGITAL IMAGE FORENSICS</span>
            </div>

            <h1
              className={`text-[2.6rem] sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.06] ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              Discover
              <br />
              What&apos;s{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-600">
                Real
              </span>{" "}
              or{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-purple-500 to-pink-500">
                Fake.
              </span>
            </h1>

            <p
              className={`mt-5 text-sm sm:text-base leading-7 ${
                isDark ? "text-slate-300" : "text-slate-700"
              }`}
            >
              Identify authentic photographs, uncover digital manipulations, and detect
              AI-generated deepfakes with advanced forensic computer vision — supporting
              any image format up to 15 MB.
            </p>

            {/* Class badges */}
            <div className="flex flex-wrap gap-2 mt-6">
              {classes.map((item) => (
                <div
                  key={item.name}
                  className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 ${
                    isDark ? item.dark : item.light
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                  {item.name}
                  <span className="font-normal opacity-70">{item.description}</span>
                </div>
              ))}
            </div>

            {/* CTA buttons */}
            <div className="flex flex-wrap items-center gap-3 mt-8">
              <button
                type="button"
                onClick={onGetStarted}
                className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-bold shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 transition-all duration-200 hover:-translate-y-0.5"
              >
                <Search className="w-4 h-4" />
                Analyze an Image
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() =>
                  document.getElementById("model")?.scrollIntoView({ behavior: "smooth" })
                }
                className={`inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
                  isDark
                    ? "border-slate-700 text-slate-200 hover:bg-white/5 hover:border-slate-500"
                    : "border-indigo-200 bg-white/85 text-indigo-700 hover:bg-white hover:border-indigo-300 shadow-xs"
                }`}
              >
                <Cpu className="w-4 h-4" />
                Explore the Model
              </button>
            </div>
          </div>

          {/* ── Right column: unified forensic board ── */}
          <HeroUnifiedBoard isDark={isDark} />
        </div>
      </div>
    </section>
  );
}
