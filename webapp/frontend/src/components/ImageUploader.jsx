
import { useRef, useState } from "react";
import {
  Upload,
  X,
  Sparkles,
  Image as ImageIcon,
  FileImage,
  ShieldCheck,
  ScanSearch,
  CheckCircle2,
  AlertCircle,
  HardDrive,
} from "lucide-react";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function ImageUploader({
  previewUrl,
  selectedFile,
  isLoading,
  onFileSelect,
  onClear,
  onAnalyze,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = (files) => {
    const file = files?.[0];

    if (!file) return;

    setError("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Unsupported format. Please upload JPG, PNG, or WEBP.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("File exceeds the 10 MB limit. Please choose a smaller image.");
      return;
    }

    onFileSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();

    setIsDragging(false);

    if (isLoading) return;

    handleFiles(e.dataTransfer.files);
  };

  const handleInputChange = (e) => {
    handleFiles(e.target.files);

    // Allows selecting the same file again.
    e.target.value = "";
  };

  const openFilePicker = () => {
    if (!isLoading) {
      inputRef.current?.click();
    }
  };

  const handleClear = () => {
    if (isLoading) return;

    setError("");
    onClear();
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 shadow-xl shadow-black/10">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
            <ScanSearch className="h-5 w-5" />
          </div>

          <div>
            <h2 className="text-sm font-bold text-white">
              Image Analysis
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Upload and inspect your image
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span className="text-[10px] font-semibold text-emerald-400">
            Forensic Engine
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {!previewUrl ? (
          <>
            {/* Upload area */}
            <div
              onClick={openFilePicker}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openFilePicker();
                }
              }}
              onDragEnter={(e) => {
                e.preventDefault();
                if (!isLoading) setIsDragging(true);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                if (!isLoading) setIsDragging(true);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  setIsDragging(false);
                }
              }}
              onDrop={handleDrop}
              role="button"
              tabIndex={isLoading ? -1 : 0}
              aria-disabled={isLoading}
              className={`group relative flex min-h-[280px] flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed px-5 py-10 text-center outline-none transition-all duration-300 sm:min-h-[320px] ${isDragging
                  ? "scale-[0.99] border-indigo-400 bg-indigo-500/10"
                  : "border-slate-700 bg-slate-950/40 hover:border-indigo-500/60 hover:bg-indigo-500/[0.04]"
                } ${isLoading
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer focus-visible:ring-2 focus-visible:ring-indigo-400"
                }`}
            >
              {/* Decorative background */}
              <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl transition-all group-hover:bg-indigo-500/20" />

              <div
                className={`relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl transition-all duration-300 ${isDragging
                    ? "scale-110 bg-indigo-500 text-white"
                    : "bg-slate-800 text-indigo-400 group-hover:-translate-y-1 group-hover:bg-indigo-500/15"
                  }`}
              >
                <Upload className="h-8 w-8" />
              </div>

              <h3 className="relative text-base font-bold text-slate-100 sm:text-lg">
                {isDragging
                  ? "Drop your image here"
                  : "Upload an Image"}
              </h3>

              <p className="relative mt-2 max-w-xs text-xs leading-6 text-slate-400">
                Drag and drop your image here, or browse your computer to
                select a file for forensic analysis.
              </p>

              <div className="relative mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-600/20 transition-all hover:bg-indigo-500">
                <FileImage className="h-4 w-4" />
                Browse Image
              </div>

              {/* Supported formats */}
              <div className="relative mt-6 flex flex-wrap items-center justify-center gap-2">
                {["JPG", "PNG", "WEBP"].map((format) => (
                  <span
                    key={format}
                    className="rounded-md border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-[10px] font-bold tracking-wider text-slate-400"
                  >
                    {format}
                  </span>
                ))}

                <span className="mx-1 h-3 w-px bg-slate-700" />

                <span className="text-[10px] font-medium text-slate-500">
                  Maximum 10 MB
                </span>
              </div>
            </div>

            {/* Upload guidance */}
            <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Image format and size validation enabled</span>
            </div>
          </>
        ) : (
          <div className="space-y-5">
            {/* Image preview */}
            <div className="relative overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
              <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/80 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 text-indigo-400" />
                  <span className="text-[11px] font-semibold text-slate-300">
                    Selected Image
                  </span>
                </div>

                <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" />
                  Ready
                </span>
              </div>

              <div className="relative flex h-64 items-center justify-center bg-slate-950 sm:h-80">
                <div className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:linear-gradient(#94a3b8_1px,transparent_1px),linear-gradient(90deg,#94a3b8_1px,transparent_1px)] [background-size:30px_30px]" />

                <img
                  src={previewUrl}
                  alt="Selected image preview"
                  className="relative z-10 h-full w-full object-contain"
                />

                <button
                  type="button"
                  onClick={handleClear}
                  disabled={isLoading}
                  aria-label="Remove selected image"
                  title="Remove image"
                  className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-900/90 text-slate-300 shadow-lg backdrop-blur transition hover:border-red-500/50 hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* File information */}
            <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/50 p-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
                  <FileImage className="h-4 w-4" />
                </div>

                <div className="min-w-0">
                  <p
                    className="truncate text-xs font-semibold text-slate-200"
                    title={selectedFile?.name}
                  >
                    {selectedFile?.name || "Selected image"}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    {selectedFile?.type || "Image file"}
                  </p>
                </div>
              </div>

              <div className="flex flex-shrink-0 items-center gap-1.5 text-xs font-medium text-slate-400">
                <HardDrive className="h-3.5 w-3.5" />
                {selectedFile
                  ? `${(selectedFile.size / 1024).toFixed(1)} KB`
                  : ""}
              </div>
            </div>

            {/* Analyze button */}
            <button
              type="button"
              onClick={onAnalyze}
              disabled={isLoading || !selectedFile}
              className="group flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:from-indigo-500 hover:to-blue-500 hover:shadow-xl hover:shadow-indigo-600/25 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Analyzing Image...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 transition-transform group-hover:rotate-12" />
                  Analyze Image
                  <ScanSearch className="h-4 w-4 opacity-80" />
                </>
              )}
            </button>

            <p className="text-center text-[10px] leading-5 text-slate-500">
              The AI model will analyze visual patterns and classify the image
              as REAL, TAMPERED, or SYNTHETIC.
            </p>
          </div>
        )}

        {/* Validation error */}
        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
}
