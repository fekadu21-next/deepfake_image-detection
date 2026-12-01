
import React from "react";
import {
  Clock,
  CheckCircle2,
  RefreshCw,
  Cpu,
  Activity,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import Button from "../common/Button";

export default function ResultSummary({ prediction, onReset }) {
  if (!prediction) return null;

  const processingTime = Number(prediction.processing_time);

  const formattedTime = Number.isFinite(processingTime)
    ? `${processingTime.toFixed(3)}s`
    : "N/A";

  return (
    <div className="w-full bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden mb-6 animate-fadeIn">

      {/* TOP SECTION */}
      <div className="px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">

        <div className="flex items-center gap-3">

          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Analysis Completed
            </h3>

            <p className="text-xs text-slate-400 mt-1">
              Image processing and classification finished
            </p>
          </div>

        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />

          <span className="text-xs font-bold text-emerald-700">
            Successfully Processed
          </span>
        </div>

      </div>

      {/* PERFORMANCE METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 px-6 pb-6">

        {/* INFERENCE TIME */}
        <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100">

          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
            <Clock className="w-5 h-5 text-blue-600" />
          </div>

          <div>
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Inference Time
            </p>

            <p className="text-lg font-extrabold text-slate-900 tabular-nums mt-0.5">
              {formattedTime}
            </p>
          </div>

        </div>

        {/* MODEL STATUS */}
        <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100">

          <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>

          <div>
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Probability Output
            </p>

            <p className="text-sm font-bold text-slate-900 mt-1">
              Softmax Normalized
            </p>
          </div>

        </div>

      </div>

      {/* DIVIDER */}
      <div className="border-t border-slate-100" />

      {/* BOTTOM ACTION */}
      <div className="px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Activity className="w-4 h-4 text-blue-500" />

          <span>
            Ready for another image analysis
          </span>
        </div>

        <Button
          onClick={onReset}
          variant="outline"
          className="w-full sm:w-auto text-xs py-2.5 px-5 rounded-xl font-semibold"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Analyze Another Image
          <ArrowRight className="w-3.5 h-3.5 ml-2" />
        </Button>

      </div>

    </div>
  );
}
