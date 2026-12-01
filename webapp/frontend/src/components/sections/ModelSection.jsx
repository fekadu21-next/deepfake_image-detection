import React, { useState } from "react";
import {
  ShieldCheck,
  Zap,
  Sparkles,
  Camera,
  Scissors,
  Bot,
  Lock,
  Layers,
  CheckCircle,
  ArrowRight,
  Cpu,
  BarChart2,
  Clock,
  Fingerprint,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function ModelSection() {
  const [activeCard, setActiveCard] = useState(null);
  const { isDark } = useTheme();

  const capabilities = [
    {
      id: "real",
      title: "Optical Capture Authentication",
      badge: "REAL PHOTO VERIFICATION",
      badgeColor: isDark ? "bg-emerald-950/80 text-emerald-400 border-emerald-500/40" : "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon: Camera,
      iconColor: "text-emerald-500",
      iconBg: isDark ? "bg-emerald-500/20 border-emerald-500/30" : "bg-emerald-50 border-emerald-200",
      headline: "Authentic Hardware Sensor Validation",
      description: "Verifies authentic camera optical signatures, uniform illumination geometry, and genuine sensor response without digital alterations.",
      metricValue: "80.6%",
      metricLabel: "REAL F1 Score",
      tags: ["Physical Optics", "Sensor Noise", "Hardware Provenance"],
      cardBorder: isDark ? "hover:border-emerald-500/50 hover:shadow-[0_15px_30px_rgba(16,185,129,0.15)]" : "hover:border-emerald-400 hover:shadow-xl",
      accentBar: "from-emerald-500 to-teal-400",
    },
    {
      id: "tampered",
      title: "Digital Forgery & Splice Defense",
      badge: "MANIPULATION DETECTION",
      badgeColor: isDark ? "bg-amber-950/80 text-amber-400 border-amber-500/40" : "bg-amber-50 text-amber-700 border-amber-200",
      icon: Scissors,
      iconColor: "text-amber-500",
      iconBg: isDark ? "bg-amber-500/20 border-amber-500/30" : "bg-amber-50 border-amber-200",
      headline: "Localized Splicing & Editing Boundaries",
      description: "Pinpoints copy-move forgery, object insertion/removal, retouching, and boundary compression mismatches across spliced photo regions.",
      metricValue: "82.0%",
      metricLabel: "TAMPERED F1 Score",
      tags: ["Copy-Move Defense", "Seam Carving", "Inpainting Artifacts"],
      cardBorder: isDark ? "hover:border-amber-500/50 hover:shadow-[0_15px_30px_rgba(245,158,11,0.15)]" : "hover:border-amber-400 hover:shadow-xl",
      accentBar: "from-amber-500 to-orange-400",
    },
    {
      id: "synthetic",
      title: "Generative AI & Deepfake Recognition",
      badge: "SYNTHETIC MEDIA DETECTION",
      badgeColor: isDark ? "bg-purple-950/80 text-purple-400 border-purple-500/40" : "bg-purple-50 text-purple-700 border-purple-200",
      icon: Bot,
      iconColor: "text-purple-500",
      iconBg: isDark ? "bg-purple-500/20 border-purple-500/30" : "bg-purple-50 border-purple-200",
      headline: "Diffusion & GAN Signature Analysis",
      description: "Detects frequency anomalies, unnatural textures, and latent grid artifacts produced by Stable Diffusion, Midjourney, DALL-E, and facial deepfakes.",
      metricValue: "92.8%",
      metricLabel: "SYNTHETIC F1 Score",
      tags: ["Diffusion Latents", "Frequency Domain", "Facial Warp Defense"],
      cardBorder: isDark ? "hover:border-purple-500/50 hover:shadow-[0_15px_30px_rgba(168,85,247,0.15)]" : "hover:border-purple-400 hover:shadow-xl",
      accentBar: "from-purple-500 to-indigo-500",
    },
  ];

  const pillars = [
    {
      icon: Zap,
      title: "Real-Time Edge Inference",
      description: "Sub-50ms CPU latency powered by optimized TensorFlow Lite with XNNPACK acceleration.",
    },
    {
      icon: Lock,
      title: "Privacy-First Architecture",
      description: "Zero data retention. Uploaded images are validated strictly in-memory and never stored on disk.",
    },
    {
      icon: Layers,
      title: "120K Multi-Domain Dataset",
      description: "Trained across portraiture, landscapes, architecture, and documents for unbiased forensic coverage.",
    },
    {
      icon: Fingerprint,
      title: "Three-Class Softmax Output",
      description: "Provides full transparency with normalized probability distributions for REAL, TAMPERED, and SYNTHETIC.",
    },
  ];

  return (
    <section
      id="model"
      className={`py-20 transition-colors duration-300 relative overflow-hidden border-t scroll-mt-12 ${
        isDark
          ? "bg-[#030914] text-white border-blue-900/40"
          : "bg-gradient-to-b from-[#eef2ff] via-[#f4f7ff] to-[#e8eeff] text-slate-900 border-indigo-200/70"
      }`}
    >
      {/* Subtle ambient lighting */}
      <div
        className={`absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[500px] rounded-full blur-[140px] pointer-events-none ${
          isDark ? "bg-blue-600/10" : "bg-indigo-400/18"
        }`}
      />
      <div
        className={`absolute bottom-0 right-0 w-[400px] h-[300px] rounded-full blur-[120px] pointer-events-none ${
          isDark ? "bg-violet-600/5" : "bg-violet-400/14"
        }`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold mb-4 border ${
              isDark
                ? "bg-blue-950/80 border-blue-500/30 text-blue-300 shadow-[0_0_15px_rgba(59,130,246,0.2)]"
                : "bg-white/90 border-indigo-200 text-indigo-700 shadow-sm"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            <span>Forensic Capabilities &amp; Verification Technology</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
            How Our Forensic Engine Protects Media Integrity
          </h2>
          <p
            className={`mt-4 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto ${
              isDark ? "text-slate-400" : "text-slate-600"
            }`}
          >
            Built on a fine-tuned EfficientNetV2-B2 architecture engineered to examine digital images
            across spatial, pixel-consistency, and generative frequency domains.
          </p>
        </div>

        {/* 3 Interactive Capability Showcase Cards with 3D Hover & Glow */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16 items-stretch">
          {capabilities.map((item) => {
            const IconComponent = item.icon;
            const isHovered = activeCard === item.id;

            return (
              <div
                key={item.id}
                onMouseEnter={() => setActiveCard(item.id)}
                onMouseLeave={() => setActiveCard(null)}
                className={`group relative rounded-3xl p-8 border flex flex-col justify-between transition-all duration-300 transform hover:-translate-y-2 ${
                  isDark
                    ? `bg-[#0b162b]/85 backdrop-blur-xl border-blue-900/40 ${item.cardBorder}`
                    : `bg-white/90 backdrop-blur-md border-indigo-100 shadow-[0_12px_36px_rgba(67,56,202,0.08)] ${item.cardBorder}`
                }`}
              >
                {/* Top Badge & Metric */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-6">
                    <span
                      className={`text-[11px] font-extrabold px-3 py-1 rounded-full border tracking-wider uppercase ${item.badgeColor}`}
                    >
                      {item.badge}
                    </span>
                    <div className="text-right">
                      <div className="text-xl font-black tracking-tight">{item.metricValue}</div>
                      <div className={`text-[10px] font-medium ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                        {item.metricLabel}
                      </div>
                    </div>
                  </div>

                  {/* Icon & Title */}
                  <div className="flex items-center gap-3.5 mb-4">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-110 shadow-xs ${item.iconBg}`}
                    >
                      <IconComponent className={`w-6 h-6 ${item.iconColor}`} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold tracking-tight">{item.title}</h3>
                      <p className={`text-xs font-semibold ${item.iconColor}`}>{item.headline}</p>
                    </div>
                  </div>

                  {/* Description */}
                  <p
                    className={`text-sm leading-relaxed mb-6 ${
                      isDark ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {item.description}
                  </p>
                </div>

                {/* Bottom Tags & Accent Line */}
                <div>
                  <div className={`flex flex-wrap gap-2 pt-4 border-t ${isDark ? "border-slate-800" : "border-slate-200/60"}`}>
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className={`text-[11px] font-medium px-2.5 py-1 rounded-lg border ${
                          isDark
                            ? "bg-slate-900/90 border-blue-900/40 text-slate-300"
                            : "bg-slate-100 border-slate-200 text-slate-700"
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className={`mt-5 w-full rounded-full h-1.5 overflow-hidden ${isDark ? "bg-slate-800" : "bg-slate-200"}`}>
                    <div
                      className={`bg-gradient-to-r ${item.accentBar} h-full rounded-full transition-all duration-500 ${
                        isHovered ? "w-full" : "w-1/3"
                      }`}
                    />
                  </div>
                </div>

              </div>
            );
          })}
        </div>

        {/* 4 Architectural Pillars Grid */}
        <div
          className={`rounded-3xl p-8 sm:p-10 border transition-all ${
            isDark
              ? "bg-[#061024]/90 border-blue-900/50 backdrop-blur-xl shadow-2xl"
              : "bg-white/80 backdrop-blur-md border-indigo-100 shadow-[0_12px_40px_rgba(67,56,202,0.06)]"
          }`}
        >
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
              Enterprise AI Forensics Architecture
            </h3>
            <p className={`text-xs sm:text-sm mt-1.5 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
              Engineered with modern safety standards and high-throughput deployment specifications.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillars.map((pillar, idx) => {
              const PillarIcon = pillar.icon;
              return (
                <div
                  key={idx}
                  className={`p-5 rounded-2xl border transition-all duration-300 hover:-translate-y-1 ${
                    isDark
                      ? "bg-[#0b162b]/80 border-blue-900/40 hover:border-blue-400/50 hover:shadow-lg"
                      : "bg-white border-slate-200 hover:border-indigo-300 hover:shadow-[0_8px_28px_rgba(67,56,202,0.12)]"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${
                      isDark
                        ? "bg-blue-600/20 border border-blue-500/40 text-blue-400"
                        : "bg-blue-50 border border-blue-200 text-blue-600"
                    }`}
                  >
                    <PillarIcon className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold tracking-tight mb-1.5">{pillar.title}</h4>
                  <p className={`text-xs leading-relaxed ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </section>
  );
}
