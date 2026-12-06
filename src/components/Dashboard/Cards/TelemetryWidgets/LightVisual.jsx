import React from "react";
import { toNum, clamp, formatNum } from "./utils";

export const LightVisual = ({ value, unit = "lux" }) => {
  const num = toNum(value);
  const pct = num === null ? 0 : clamp((num / 1500) * 100, 0, 100);
  const level = num === null ? "Awaiting" : num < 20 ? "Dark" : num < 150 ? "Dim" : num < 600 ? "Indoor" : "Bright";

  return (
    <div className="flex items-center gap-4">
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center border border-amber-400/20 bg-amber-500/10 shrink-0 transition-all"
        style={{ boxShadow: num ? `0 0 ${Math.round(pct * 0.25)}px rgba(251, 191, 36, 0.35)` : "none" }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-amber-400">
          <circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{formatNum(num, 0)}</span>
            <span className="text-xs text-slate-500 dark:text-neutral-400">{unit}</span>
          </div>
          <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">{level}</span>
        </div>
        <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200 dark:bg-neutral-800 overflow-hidden">
          <div className="h-full rounded-full bg-amber-400 transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
};

export default LightVisual;
