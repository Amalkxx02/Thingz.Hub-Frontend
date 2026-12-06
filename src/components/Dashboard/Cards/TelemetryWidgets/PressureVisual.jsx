import React from "react";
import { toNum, clamp, formatNum } from "./utils";

export const PressureVisual = ({ value, unit = "hPa" }) => {
  const num = toNum(value);
  const min = unit?.toLowerCase() === "psi" ? 0 : unit?.toLowerCase() === "bar" ? 0 : 950;
  const max = unit?.toLowerCase() === "psi" ? 100 : unit?.toLowerCase() === "bar" ? 10 : 1050;
  const pct = num === null ? 0 : clamp(((num - min) / (max - min)) * 100, 0, 100);

  const radius = 38;
  const circumference = Math.PI * radius; // semi-circle
  const dashOffset = circumference - (pct / 100) * circumference;

  const zone = num === null
    ? "Awaiting"
    : pct < 30
    ? "Low Pressure"
    : pct > 75
    ? "High Pressure"
    : "Normal Range";

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="relative w-28 h-16 flex items-end justify-center shrink-0">
        <svg viewBox="0 0 100 56" className="w-full h-full overflow-visible">
          <path
            d="M 12 50 A 38 38 0 0 1 88 50"
            fill="none"
            className="stroke-slate-200 dark:stroke-white/10"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 12 50 A 38 38 0 0 1 88 50"
            fill="none"
            stroke="#818cf8"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700"
          />
        </svg>
        <span className="absolute bottom-0 text-[10px] text-slate-500 dark:text-neutral-400 font-mono">
          {Math.round(pct)}%
        </span>
      </div>

      <div className="flex-1 text-right">
        <div className="flex items-baseline justify-end gap-1.5">
          <span className="text-2xl font-bold text-slate-900 dark:text-white">{formatNum(num)}</span>
          <span className="text-xs text-slate-500 dark:text-neutral-400">{unit}</span>
        </div>
        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-1">{zone}</p>
        <p className="text-[10px] text-slate-500 dark:text-neutral-500 mt-0.5">
          Range {min}–{max} {unit}
        </p>
      </div>
    </div>
  );
};

export default PressureVisual;
