import React from "react";
import { toNum, formatNum } from "./utils";

export const SimpleVisual = ({ value, unit = "", history = [] }) => {
  // Object / Dictionary payload
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const entries = Object.entries(value);
    if (entries.length === 0) {
      return (
        <div className="text-xs text-slate-500 dark:text-neutral-500 py-3 text-center border border-dashed border-slate-300 dark:border-neutral-800 rounded-lg">
          Awaiting telemetry...
        </div>
      );
    }
    return (
      <div className="grid grid-cols-2 gap-2">
        {entries.slice(0, 6).map(([k, v]) => (
          <div
            key={k}
            className="bg-slate-100/80 dark:bg-neutral-950/60 border border-slate-200 dark:border-white/5 rounded-lg px-2.5 py-1.5"
          >
            <p className="text-[10px] uppercase text-slate-500 dark:text-neutral-500 truncate">{k}</p>
            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{String(v)}</p>
          </div>
        ))}
      </div>
    );
  }

  // Non-numeric string payload
  const num = toNum(value);
  if (typeof value === "string" && num === null) {
    return (
      <div className="bg-slate-100/80 dark:bg-neutral-950/70 border border-slate-200 dark:border-white/5 rounded-lg p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300 break-words">
        {value}
      </div>
    );
  }

  // Numeric payload with optional sparkline
  const pts = history.length > 1 ? history : num !== null ? [num, num] : [];
  let polyline = "";
  if (pts.length > 1) {
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const span = max - min || 1;
    polyline = pts
      .map((p, i) => {
        const x = (i / (pts.length - 1)) * 120;
        const y = 28 - ((p - min) / span) * 24;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }

  return (
    <div className="flex items-end justify-between gap-3">
      <div className="flex items-baseline gap-1.5">
        <span className="text-3xl font-bold text-slate-900 dark:text-white">{formatNum(num)}</span>
        <span className="text-xs text-slate-500 dark:text-neutral-400">{unit}</span>
      </div>
      {polyline && (
        <svg viewBox="0 0 120 32" className="w-28 h-8 overflow-visible shrink-0">
          <polyline
            fill="none"
            stroke="#10b981"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyline}
          />
        </svg>
      )}
    </div>
  );
};

export default SimpleVisual;
