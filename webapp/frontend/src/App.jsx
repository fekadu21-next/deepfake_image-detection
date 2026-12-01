import React, { useEffect, useState } from "react";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Hero from "./components/sections/Hero";
import ModelSection from "./components/sections/ModelSection";
import ImageUploader from "./components/uploader/ImageUploader";
import PredictionResult from "./components/results/PredictionResult";
import ErrorMessage from "./components/common/ErrorMessage";
import { usePrediction } from "./hooks/usePrediction";
import { api } from "./services/api";
import { ShieldCheck } from "lucide-react";
import { useTheme } from "./context/ThemeContext";

export default function App() {
  const [modelLoaded, setModelLoaded] = useState(null);
  const { isDark } = useTheme();

  const {
    file,
    previewUrl,
    metadata,
    prediction,
    loading,
    error,
    handleUpload,
    analyzeImage,
    reset,
    clearError,
  } = usePrediction();

  useEffect(() => {
    api
      .getHealth()
      .then((data) => setModelLoaded(data.model_loaded))
      .catch(() => setModelLoaded(false));
  }, []);

  const scrollToAnalysis = () => {
    const el = document.getElementById("analysis");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      className={`min-h-screen flex flex-col font-sans transition-colors duration-300 selection:bg-blue-600 selection:text-white ${
        isDark ? "bg-[#040d1c] text-slate-100" : "bg-[#f4f7ff] text-slate-900"
      }`}
    >
      <Navbar modelLoaded={modelLoaded} />

      <Hero onGetStarted={scrollToAnalysis} />

      {/* ── Forensic Analysis Section ── */}
      <section
        id="analysis"
        className={`py-20 scroll-mt-16 relative transition-colors duration-300 ${
          isDark
            ? "bg-[#040d1c]"
            : "bg-gradient-to-b from-[#dde5fd] via-[#eef2ff] to-[#e4ebff]"
        }`}
      >
        {/* Ambient glow blobs */}
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full blur-[150px] pointer-events-none ${
          isDark ? "bg-blue-600/8" : "bg-indigo-400/18"
        }`} />
        <div className={`absolute bottom-0 right-0 w-[400px] h-[300px] rounded-full blur-[120px] pointer-events-none ${
          isDark ? "bg-violet-600/5" : "bg-violet-400/14"
        }`} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">

          {/* Section header with animated line decorations */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className={`h-px w-10 ${isDark ? "bg-blue-500/50" : "bg-indigo-400/60"}`} />
              <span className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-widest uppercase border ${
                isDark
                  ? "bg-blue-950/70 border-blue-500/30 text-blue-300"
                  : "bg-white/90 border-indigo-200 text-indigo-700 shadow-sm"
              }`}>
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-blue-500" />
                </span>
                Forensic Inspection Lab
              </span>
              <div className={`h-px w-10 ${isDark ? "bg-blue-500/50" : "bg-indigo-400/60"}`} />
            </div>

            <div className="flex items-center justify-center gap-3 mb-3">
              <div className={`hidden sm:block h-px w-20 bg-gradient-to-r from-transparent ${
                isDark ? "to-blue-500/60" : "to-indigo-400"
              }`} />
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-sm ${
                  isDark
                    ? "bg-blue-600/20 border border-blue-500/40 text-blue-400 shadow-[0_0_18px_rgba(59,130,246,0.32)]"
                    : "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/30"
                }`}>
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${
                  isDark ? "text-white" : "text-slate-900"
                }`}>
                  Image Forensic Analysis
                </h2>
              </div>
              <div className={`hidden sm:block h-px w-20 bg-gradient-to-l from-transparent ${
                isDark ? "to-blue-500/60" : "to-indigo-400"
              }`} />
            </div>

            <p className={`text-sm max-w-xl mx-auto leading-relaxed ${
              isDark ? "text-slate-400" : "text-slate-600"
            }`}>
              Upload any photo — JPEG, PNG, WEBP, BMP, TIFF and more — to inspect sensor
              fingerprints, tampering boundaries, and AI generative noise signatures.
            </p>
          </div>

          {error && <ErrorMessage message={error} onDismiss={clearError} />}

          {/* 2-col forensic console */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 flex flex-col">
              <ImageUploader
                onFileSelected={handleUpload}
                previewUrl={previewUrl}
                metadata={metadata}
                onClear={reset}
                onAnalyze={analyzeImage}
                loading={loading}
                hasPrediction={Boolean(prediction)}
              />
            </div>
            <div className="lg:col-span-7 flex flex-col">
              <PredictionResult
                previewUrl={previewUrl}
                prediction={prediction}
                loading={loading}
                onReset={reset}
              />
            </div>
          </div>
        </div>
      </section>

      <ModelSection />
      <Footer />
    </div>
  );
}
