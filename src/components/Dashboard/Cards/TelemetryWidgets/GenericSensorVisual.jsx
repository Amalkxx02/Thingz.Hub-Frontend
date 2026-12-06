import React from "react";
import { toNum, formatNum } from "./utils";

export const GenericSensorVisual = ({ value, unit = "", history = [] }) => {
  const num = toNum(value);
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

export default GenericSensorVisual;
