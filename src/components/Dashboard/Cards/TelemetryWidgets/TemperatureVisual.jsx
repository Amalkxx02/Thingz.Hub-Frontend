import React from "react";
import { toNum, clamp, formatNum } from "./utils";

export const TemperatureVisual = ({ value, unit = "°C" }) => {
  const num = toNum(value);
  const pct = num === null ? 0 : clamp(((num - -10) / 70) * 100, 0, 100);
  const zone = num === null
    ? "Awaiting"
    : num < 15
    ? "Cool"
    : num <= 28
    ? "Optimal"
    : num <= 36
    ? "Warm"
    : "Hot";

  const zoneColor = num === null
    ? "text-slate-500 dark:text-neutral-400"
    : num < 15
    ? "text-sky-600 dark:text-sky-400"
    : num <= 28
    ? "text-emerald-600 dark:text-emerald-400"
    : num <= 36
    ? "text-amber-600 dark:text-amber-400"
    : "text-rose-600 dark:text-rose-400";

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-slate-900 dark:text-white">{formatNum(num)}</span>
          <span className="text-sm text-slate-500 dark:text-neutral-400">{unit}</span>
        </div>
        <span className={`text-xs font-medium ${zoneColor}`}>{zone}</span>
      </div>

      <div className="relative h-2 rounded-full bg-gradient-to-r from-sky-500 via-emerald-400 via-60% to-rose-500">
        {num !== null && (
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-slate-800 dark:border-neutral-950 shadow transition-all duration-500"
            style={{ left: `${pct}%` }}
          />
        )}
      </div>
      <div className="flex justify-between text-[10px] text-slate-500 dark:text-neutral-500 font-mono">
        <span>-10{unit}</span>
        <span>25{unit}</span>
        <span>60{unit}</span>
      </div>
    </div>
  );
};

export default TemperatureVisual;
