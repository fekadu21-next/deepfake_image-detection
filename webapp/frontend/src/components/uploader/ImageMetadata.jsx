
import React from "react";
import {
  FileImage,
  Maximize2,
  HardDrive,
  CheckCircle2,
  FileType,
} from "lucide-react";
import { formatFileSize } from "../../utils/formatFileSize";

export default function ImageMetadata({ metadata }) {
  if (!metadata) return null;

  const hasDimensions = metadata.width && metadata.height;

  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <FileImage className="h-4 w-4" />
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-800">
              Uploaded Image
            </h3>
            <p className="text-[10px] text-slate-400">
              File information
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1">
          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
          <span className="text-[10px] font-semibold text-emerald-700">
            Selected
          </span>
        </div>
      </div>

      {/* Metadata details */}
      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
        {/* File name */}
        <div className="min-w-0 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
          <div className="mb-2 flex items-center gap-2">
            <FileType className="h-4 w-4 flex-shrink-0 text-blue-500" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              File Name
            </span>
          </div>

          <p
            className="truncate text-xs font-semibold text-slate-800"
            title={metadata.name || "Unknown file"}
          >
            {metadata.name || "Unknown file"}
          </p>
        </div>

        {/* Dimensions */}
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
          <div className="mb-2 flex items-center gap-2">
            <Maximize2 className="h-4 w-4 flex-shrink-0 text-purple-500" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Dimensions
            </span>
          </div>

          <p className="text-xs font-semibold text-slate-800">
            {hasDimensions
              ? `${metadata.width} × ${metadata.height} px`
              : "Not available"}
          </p>
        </div>

        {/* File size */}
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
          <div className="mb-2 flex items-center gap-2">
            <HardDrive className="h-4 w-4 flex-shrink-0 text-emerald-500" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              File Size
            </span>
          </div>

          <p className="text-xs font-semibold text-slate-800">
            {metadata.size != null
              ? formatFileSize(metadata.size)
              : "Not available"}
          </p>
        </div>
      </div>
    </div>
  );
}
