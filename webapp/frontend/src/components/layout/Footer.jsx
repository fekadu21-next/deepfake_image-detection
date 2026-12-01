import React from "react";
import { Github, Twitter, Linkedin, ExternalLink, Sparkles } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function Footer() {
  const { isDark } = useTheme();
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  /* Always dark footer regardless of theme — matches professional practice */
  return (
    <footer className="bg-[#060f24] text-slate-400 pt-14 pb-8 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* 4-col grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-white/10">

          {/* Brand col */}
          <div className="lg:col-span-5 space-y-4">
            <button onClick={() => scrollTo("hero")} className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-blue-600/30 border border-blue-500/40 flex items-center justify-center p-1.5">
                <img src="/logo.svg" alt="Logo" className="w-full h-full object-contain" />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-white group-hover:text-blue-400 transition-colors">
                AI Image Forensics
              </span>
            </button>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              Empowering digital content authenticity through high-precision deep learning forensics —
              detecting deepfakes, AI-generated imagery, and photographic tampering in real time.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-950/70 border border-blue-800/50 text-[11px] text-blue-300">
              <Sparkles className="w-3 h-3 text-blue-400" />
              EfficientNetV2-B2 · 85.18% Accuracy
            </div>
          </div>

          {/* Nav col */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Navigation</h4>
            <ul className="space-y-2 text-xs">
              {[["hero","Home"],["analysis","Analysis"],["model","Model Architecture"]].map(([id,label]) => (
                <li key={id}>
                  <button onClick={() => scrollTo(id)} className="hover:text-white transition-colors">{label}</button>
                </li>
              ))}
            </ul>
          </div>

          {/* Detection caps col */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Detection Classes</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />Authentic Camera Sensor (REAL)</li>
              <li className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-amber-400"  />Splicing &amp; Inpainting (TAMPERED)</li>
              <li className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-purple-400" />Generative AI &amp; Diffusion (SYNTHETIC)</li>
            </ul>
          </div>

          {/* Resources col */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Resources</h4>
            <ul className="space-y-2 text-xs">
              {[
                ["https://huggingface.co/Fekdu2123asf/deepfake_imageDetection","Hugging Face Hub"],
                ["http://localhost:8000/docs","FastAPI Docs"],
                ["http://localhost:8000/api/v1/health","Engine Health"],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noreferrer"
                    className="hover:text-white inline-flex items-center gap-1 transition-colors">
                    {label}<ExternalLink className="w-3 h-3 text-slate-600" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>&copy; 2026 AI Image Forensics Project. Built for authentic media verification.</span>
          <div className="flex items-center gap-2 text-slate-400">
            {[
              ["https://github.com", Github],
              ["https://twitter.com", Twitter],
              ["https://linkedin.com", Linkedin],
            ].map(([href, Icon]) => (
              <a key={href} href={href} target="_blank" rel="noreferrer"
                className="p-1.5 rounded-lg hover:text-white hover:bg-white/8 transition">
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
