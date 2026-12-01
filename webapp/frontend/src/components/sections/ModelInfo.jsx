import React from "react";
import { Settings, Cpu, Database, TrendingUp } from "lucide-react";

export default function ModelInfo() {
  return (
    <section id="model-info" className="py-10 bg-slate-50/70 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Strip container matching bottom cards in reference image */}
        <div className="bg-[#eff6ff] rounded-2xl p-5 border border-blue-200/80 shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            
            {/* Left title & badge */}
            <div className="md:col-span-4 flex items-center gap-3.5 border-b md:border-b-0 md:border-r border-blue-200/70 pb-4 md:pb-0 md:pr-4">
              <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-sm shadow-blue-500/20">
                <Settings className="w-5 h-5 animate-spin-slow" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 tracking-tight">
                  Forensic Architecture &amp; Training Details
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-tight">
                  Trained on 120,000 images across 10 semantic domains for robust detection.
                </p>
              </div>
            </div>

            {/* 3 Spec items matching reference */}
            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* Backbone */}
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Cpu className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Backbone</div>
                  <div className="text-[11px] text-slate-600 font-medium">EfficientNetV2-B2</div>
                  <div className="text-[10px] text-slate-400">(~9.1M params)</div>
                </div>
              </div>

              {/* Dataset */}
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Dataset</div>
                  <div className="text-[11px] text-slate-600 font-medium">96K Train &bull; 12K Val &bull; 12K Test</div>
                  <div className="text-[10px] text-slate-400">(10 balanced classes)</div>
                </div>
              </div>

              {/* Performance */}
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Performance</div>
                  <div className="text-[11px] text-slate-900 font-bold">85.18% Overall Accuracy</div>
                  <div className="text-[10px] text-purple-700 font-semibold">92.81% Synthetic F1</div>
                </div>
              </div>

            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
