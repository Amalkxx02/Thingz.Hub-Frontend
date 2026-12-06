import React from "react";
import { toNum, clamp, formatNum } from "./utils";

export const SoilVisual = ({ value, unit = "%" }) => {
  const num = toNum(value);
  const isPh = unit?.toLowerCase() === "ph";
  const pct = num === null ? 0 : isPh ? clamp((num / 14) * 100, 0, 100) : clamp(num, 0, 100);

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-slate-900 dark:text-white">{formatNum(num)}</span>
          <span className="text-xs text-slate-500 dark:text-neutral-400">{unit}</span>
        </div>
        <span className="text-xs text-lime-700 dark:text-lime-400 font-medium">
          {num === null ? "Awaiting" : isPh ? (num < 6 ? "Acidic" : num > 7.5 ? "Alkaline" : "Neutral") : pct < 30 ? "Dry Soil" : "Optimal"}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-neutral-800 overflow-hidden">
        <div className="h-full rounded-full bg-gradient-to-r from-amber-500 via-lime-400 to-emerald-500 transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

export default SoilVisual;
