
import React from "react";
import {
  X,
  ScanSearch,
  Image as ImageIcon,
  ShieldCheck,
  Maximize2,
} from "lucide-react";

export default function ImagePreview({ previewUrl, onClear, disabled }) {
  if (!previewUrl) return null;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Preview header */}
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <ImageIcon className="h-4 w-4" />
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-800">
              Image Preview
            </h3>
            <p className="text-[10px] text-slate-400">
              Review your selected image
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span className="text-[10px] font-semibold text-emerald-700">
            Image Selected
          </span>
        </div>
      </div>

      {/* Image display */}
      <div className="relative flex h-72 items-center justify-center overflow-hidden bg-slate-950 sm:h-96">
        {/* Subtle background grid */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(#94a3b8_1px,transparent_1px),linear-gradient(90deg,#94a3b8_1px,transparent_1px)] [background-size:30px_30px]" />

        <img
          src={previewUrl}
          alt="Selected image preview"
          className="relative z-10 h-full w-full object-contain"
        />

        {/* Top-left overlay */}
        <div className="absolute left-3 top-3 z-20 flex items-center gap-2 rounded-lg border border-white/10 bg-slate-900/75 px-3 py-2 text-white shadow-lg backdrop-blur-md">
          <ScanSearch className="h-4 w-4 text-blue-400" />
          <span className="text-[10px] font-semibold tracking-wide">
            PREVIEW MODE
          </span>
        </div>

        {/* Remove image button */}
        <button
          type="button"
          onClick={onClear}
          disabled={disabled}
          title="Remove and select another image"
          aria-label="Remove selected image"
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-slate-900/75 text-white shadow-lg backdrop-blur-md transition-all hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Bottom-left label */}
        <div className="absolute bottom-3 left-3 z-20 rounded-lg border border-white/10 bg-slate-900/75 px-3 py-2 backdrop-blur-md">
          <p className="text-[10px] font-medium text-slate-300">
            Image authenticity analysis
          </p>
        </div>

        {/* Fullscreen-style decorative icon */}
        <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 rounded-lg bg-slate-900/75 px-2.5 py-2 text-slate-300 backdrop-blur-md">
          <Maximize2 className="h-3 w-3" />
          <span className="text-[10px]">Image view</span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-2 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-blue-500" />
          <span className="text-xs font-medium text-slate-600">
            Ready for forensic analysis
          </span>
        </div>

        <p className="text-[10px] text-slate-400">
          Preview only · No authenticity result yet
        </p>
      </div>
    </div>
  );
}
