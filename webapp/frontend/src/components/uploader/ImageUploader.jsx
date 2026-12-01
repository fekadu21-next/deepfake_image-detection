import React, { useRef, useState } from "react";
import { UploadCloud, Image as ImageIcon, X, Sparkles, FileCheck } from "lucide-react";
import { formatFileSize } from "../../utils/formatFileSize";
import { useTheme } from "../../context/ThemeContext";

export default function ImageUploader({ onFileSelected, previewUrl, metadata, onClear, onAnalyze, loading }) {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);
  const { isDark } = useTheme();

  const handleDrag = (e) => {
    e.preventDefault(); e.stopPropagation();
    setIsDragOver(e.type === "dragover" || e.type === "dragenter");
  };
  const handleDrop = (e) => {
    e.preventDefault(); e.stopPropagation();
    setIsDragOver(false);
    if (!loading && e.dataTransfer.files?.[0]) onFileSelected(e.dataTransfer.files[0]);
  };
  const handleChange = (e) => { if (e.target.files?.[0]) onFileSelected(e.target.files[0]); };

  /* ── Token shorthands ── */
  const card = isDark
    ? "bg-[#0b162b]/90 border-blue-900/40 shadow-2xl"
    : "bg-white border-slate-200 shadow-sm";
  const hdr  = isDark
    ? "bg-[#071426] border-blue-900/40 text-white"
    : "bg-slate-900 border-slate-800 text-white";
  const zone = isDark
    ? (isDragOver
      ? "border-blue-400 bg-blue-900/30 shadow-[0_0_20px_rgba(59,130,246,0.25)]"
      : "border-blue-900/60 bg-[#071328]/50 hover:border-blue-500/40 hover:bg-blue-950/30")
    : (isDragOver
      ? "border-blue-500 bg-blue-50 shadow-md"
      : "border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/60");
  const meta  = isDark ? "bg-[#060f20] border-blue-900/50" : "bg-slate-50 border-slate-200";
  const fname = isDark ? "text-slate-200" : "text-slate-800";
  const fsz   = isDark ? "text-slate-400" : "text-slate-500";

  return (
    <div className={`rounded-2xl border transition-all duration-300 overflow-hidden flex flex-col h-full ${card}`}>

      {/* Header — always dark for professional console feel */}
      <div className={`px-5 py-3.5 flex items-center justify-between border-b ${hdr}`}>
        <div className="flex items-center gap-2 font-bold text-sm tracking-wide">
          <div className="w-5 h-5 rounded bg-blue-500/30 border border-blue-400/40 flex items-center justify-center text-blue-300">
            <UploadCloud className="w-3 h-3" />
          </div>
          <span>1. Input Image</span>
        </div>
        <span className="text-[11px] font-semibold text-blue-300/90 bg-blue-900/40 px-2 py-0.5 rounded-full border border-blue-700/40">
          Raw Ingestion
        </span>
      </div>

      <div className="p-5 flex flex-col flex-1 gap-4">

        {/* Drop Zone */}
        <div
          onDragEnter={handleDrag} onDragOver={handleDrag}
          onDragLeave={handleDrag} onDrop={handleDrop}
          onClick={() => !loading && fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-6 sm:p-8 text-center cursor-pointer transition-all duration-200 group ${zone} ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleChange}
            disabled={loading}
            className="hidden"
          />

          <div className={`w-13 h-13 mx-auto mb-3 rounded-2xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${
            isDark ? "bg-blue-600/20 border border-blue-500/30 text-blue-400" : "bg-blue-50 border border-blue-200 text-blue-500"
          }`}>
            <UploadCloud className="w-7 h-7" />
          </div>

          <h4 className={`text-sm font-bold mb-1 group-hover:text-blue-500 transition-colors ${isDark ? "text-white" : "text-slate-800"}`}>
            Drag &amp; drop image here
          </h4>
          <p className={`text-xs mb-3 ${isDark ? "text-slate-400" : "text-slate-500"}`}>
            or <span className="text-blue-500 font-semibold underline underline-offset-2">browse files</span>
          </p>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border ${
            isDark ? "bg-slate-900/80 border-blue-900/60 text-slate-300" : "bg-white border-slate-200 text-slate-500 shadow-xs"
          }`}>
            <ImageIcon className="w-3.5 h-3.5 text-blue-400" />
            Any Image Format &middot; Max 15 MB
          </span>
        </div>

        {/* Selected file preview */}
        {previewUrl && (
          <div className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${meta}`}>
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-11 h-11 rounded-lg overflow-hidden border flex-shrink-0 ${isDark ? "border-blue-900/60" : "border-slate-200"}`}>
                <img src={previewUrl} alt="preview" className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <div className={`text-xs font-bold truncate flex items-center gap-1 ${fname}`}>
                  <FileCheck className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                  <span className="truncate">{metadata?.name || "image"}</span>
                </div>
                <div className={`text-[11px] font-mono mt-0.5 ${fsz}`}>
                  {formatFileSize(metadata?.size)} &middot; {metadata?.width ? `${metadata.width}×${metadata.height}` : "—"}
                </div>
              </div>
            </div>
            <button
              onClick={onClear}
              disabled={loading}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 border border-transparent hover:border-rose-400/20 transition flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* CTA Button */}
        <button
          onClick={onAnalyze}
          disabled={!previewUrl || loading}
          className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2.5 transition-all duration-300 ${
            !previewUrl || loading
              ? isDark
                ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50"
                : "bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200"
              : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-[0_4px_20px_rgba(37,99,235,0.35)] hover:shadow-[0_4px_28px_rgba(37,99,235,0.55)] transform hover:-translate-y-0.5"
          }`}
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Running Neural Inference…</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-sky-200" />
              <span>Analyze Forensic Integrity</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
