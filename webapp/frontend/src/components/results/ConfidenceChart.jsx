
import React from "react";
import {
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  ChartNoAxesColumnIncreasing,
  Info,
  TrendingUp,
} from "lucide-react";

const BARS = [
  {
    key: "REAL",
    label: "Authentic Image",
    description: "Original camera capture",
    color: "bg-emerald-500",
    gradient: "from-emerald-400 to-emerald-600",
    lightColor: "bg-emerald-50",
    border: "border-emerald-100",
    text: "text-emerald-700",
    icon: ShieldCheck,
  },
  {
    key: "TAMPERED",
    label: "Manipulated Image",
    description: "Digitally altered content",
    color: "bg-amber-500",
    gradient: "from-amber-400 to-orange-500",
    lightColor: "bg-amber-50",
    border: "border-amber-100",
    text: "text-amber-700",
    icon: AlertTriangle,
  },
  {
    key: "SYNTHETIC",
    label: "AI Generated Image",
    description: "Generative AI content",
    color: "bg-purple-600",
    gradient: "from-purple-500 to-indigo-600",
    lightColor: "bg-purple-50",
    border: "border-purple-100",
    text: "text-purple-700",
    icon: Sparkles,
  },
];

export default function ConfidenceChart({ probabilities }) {
  if (!probabilities) return null;

  const scores = BARS.map((bar) => ({
    ...bar,
    score: Number(probabilities[bar.key]) || 0,
  }));

  const highest = [...scores].sort(
    (a, b) => b.score - a.score
  )[0];

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">

      {/* HEADER */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <ChartNoAxesColumnIncreasing className="w-5 h-5 text-blue-600" />
          </div>

          <div>
            <h3 className="text-base font-bold text-slate-900">
              Confidence Analysis
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Class probability distribution
            </p>
          </div>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-600">
          <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
          Model Output
        </span>

      </div>

      {/* HIGHEST PROBABILITY */}
      <div className="px-6 pt-5">

        <div className={`flex items-center justify-between gap-3 p-4 rounded-xl border ${highest.lightColor} ${highest.border}`}>

          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl bg-white flex items-center justify-center ${highest.text}`}>
              <highest.icon className="w-5 h-5" />
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                Highest Probability
              </p>
              <p className={`text-sm font-bold ${highest.text}`}>
                {highest.key}
              </p>
            </div>
          </div>

          <p className={`text-2xl font-extrabold tabular-nums ${highest.text}`}>
            {highest.score.toFixed(2)}%
          </p>

        </div>

      </div>

      {/* PROBABILITY BARS */}
      <div className="px-6 py-6">

        <div className="flex items-center justify-between mb-5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Class Comparison
          </h4>

          <span className="text-xs text-slate-400">
            Probability (%)
          </span>
        </div>

        <div className="space-y-6">

          {scores.map((bar) => {
            const Icon = bar.icon;
            const isHighest = bar.key === highest.key;
            const safeScore = Math.min(100, Math.max(0, bar.score));

            return (
              <div key={bar.key}>

                {/* LABEL AND SCORE */}
                <div className="flex items-center justify-between mb-2.5">

                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-lg ${bar.lightColor} flex items-center justify-center`}>
                      <Icon className={`w-4 h-4 ${bar.text}`} />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-slate-800">
                          {bar.label}
                        </p>

                        {isHighest && (
                          <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold ${bar.lightColor} ${bar.text}`}>
                            TOP SCORE
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {bar.description}
                      </p>
                    </div>
                  </div>

                  <span className={`text-sm font-extrabold font-mono tabular-nums ${bar.text}`}>
                    {bar.score.toFixed(2)}%
                  </span>

                </div>

                {/* PROGRESS BAR */}
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">

                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${bar.gradient} transition-all duration-1000 ease-out`}
                    style={{
                      width: `${safeScore}%`,
                    }}
                  />

                </div>

              </div>
            );
          })}

        </div>

      </div>

      {/* FOOTER INFORMATION */}
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">

        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />

          <p className="text-xs leading-relaxed text-slate-500">
            These percentages represent the model's predicted class
            probabilities. The highest probability indicates the
            model's selected classification, not a guarantee of
            image authenticity or forensic certainty.
          </p>
        </div>

      </div>

    </div>
  );
}
