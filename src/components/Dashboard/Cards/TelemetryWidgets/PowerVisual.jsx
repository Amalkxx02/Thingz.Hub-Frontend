import React from "react";
import { toNum, clamp, formatNum } from "./utils";

export const PowerVisual = ({ value, unit = "W" }) => {
  const isDict = value && typeof value === "object";
  const num = isDict ? toNum(value.power ?? value.watts ?? value.w) : toNum(value);
  const pct = num === null ? 0 : clamp((num / 2500) * 100, 0, 100);

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-slate-900 dark:text-white">{formatNum(num)}</span>
          <span className="text-xs text-slate-500 dark:text-neutral-400">{unit}</span>
        </div>
        <span className="text-[11px] text-amber-600 dark:text-amber-400 font-mono">
          {num !== null ? `${Math.round(pct)}% Load` : "--"}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-neutral-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      {isDict && (
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(value).slice(0, 3).map(([k, v]) => (
            <div key={k} className="bg-slate-100/80 dark:bg-neutral-950/50 border border-slate-200 dark:border-white/5 rounded-lg px-2 py-1">
              <p className="text-[10px] uppercase text-slate-500 dark:text-neutral-500">{k}</p>
              <p className="text-xs font-semibold text-slate-800 dark:text-neutral-200">{String(v)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PowerVisual;
