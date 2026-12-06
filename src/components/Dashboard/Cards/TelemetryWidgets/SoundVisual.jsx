import React from "react";
import { toNum, clamp, formatNum } from "./utils";

export const SoundVisual = ({ value, unit = "dB" }) => {
  const num = toNum(value);
  const pct = num === null ? 0 : clamp(((num - 20) / 100) * 100, 0, 100);
  const bars = 10;
  const activeBars = Math.round((pct / 100) * bars);

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-slate-900 dark:text-white">{formatNum(num)}</span>
          <span className="text-xs text-slate-500 dark:text-neutral-400">{unit}</span>
        </div>
        <span className="text-xs text-violet-600 dark:text-violet-400 font-medium">
          {num === null ? "Awaiting" : num < 45 ? "Quiet" : num < 75 ? "Moderate" : "Loud"}
        </span>
      </div>
      <div className="flex items-end gap-1.5 h-8">
        {Array.from({ length: bars }).map((_, idx) => {
          const active = idx < activeBars;
          const barColor = idx > 7 ? "bg-rose-400" : idx > 5 ? "bg-amber-400" : "bg-violet-400";
          return (
            <div
              key={idx}
              className={`flex-1 rounded-sm transition-all duration-300 ${active ? barColor : "bg-slate-200 dark:bg-neutral-800"}`}
              style={{ height: `${30 + idx * 7}%` }}
            />
          );
        })}
      </div>
    </div>
  );
};

export default SoundVisual;
