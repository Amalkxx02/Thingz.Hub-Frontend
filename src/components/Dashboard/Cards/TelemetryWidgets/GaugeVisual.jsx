import React from "react";
import { toNum, clamp, formatNum } from "./utils";

const inferRange = (unit = "") => {
  const u = unit.toLowerCase();
  if (u === "°c" || u === "c") return { min: -10, max: 60 };
  if (u === "°f" || u === "f") return { min: 0, max: 140 };
  if (u === "hpa" || u === "mbar") return { min: 950, max: 1050 };
  if (u === "psi") return { min: 0, max: 100 };
  if (u === "bar") return { min: 0, max: 10 };
  if (u === "aqi") return { min: 0, max: 300 };
  if (u === "w") return { min: 0, max: 2500 };
  return { min: 0, max: 100 };
};

export const GaugeVisual = ({ value, unit = "" }) => {
  const isDict = value && typeof value === "object";
  const num = isDict
    ? toNum(value.value ?? value.aqi ?? value.pressure ?? value.temp ?? Object.values(value)[0])
    : toNum(value);
  const { min, max } = inferRange(unit);
  const pct = num === null ? 0 : clamp(((num - min) / (max - min)) * 100, 0, 100);

  const radius = 38;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  const zone =
    num === null
      ? "Awaiting"
      : pct < 25
      ? "Low"
      : pct > 80
      ? "High"
      : "Normal";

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
            stroke="#6366f1"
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

export default GaugeVisual;
