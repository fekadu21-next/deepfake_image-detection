import React from "react";
import { AlertTriangle, X } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function ErrorMessage({ message, onDismiss }) {
  const { isDark } = useTheme();
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`mb-6 rounded-2xl border p-4 flex items-start gap-3.5 transition-all relative z-10 ${
        isDark
          ? "bg-rose-950/60 border-rose-500/40 text-rose-100 shadow-lg"
          : "bg-rose-50 border-rose-200 text-rose-900 shadow-sm"
      }`}
    >
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
          isDark
            ? "bg-rose-500/20 border border-rose-500/40 text-rose-400"
            : "bg-rose-100 border border-rose-200 text-rose-600"
        }`}
      >
        <AlertTriangle className="w-5 h-5" />
      </div>

      <div className="flex-1 min-w-0 pt-0.5">
        <h4 className={`text-sm font-bold ${isDark ? "text-rose-300" : "text-rose-800"}`}>
          Forensic Inspection Error
        </h4>
        <p className={`text-xs mt-0.5 leading-relaxed ${isDark ? "text-rose-200/90" : "text-rose-700"}`}>
          {message}
        </p>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className={`p-1.5 rounded-lg transition flex-shrink-0 ${
            isDark
              ? "text-rose-300 hover:text-white hover:bg-rose-500/20"
              : "text-rose-500 hover:text-rose-800 hover:bg-rose-100"
          }`}
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
