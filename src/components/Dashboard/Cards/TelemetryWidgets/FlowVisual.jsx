import React from "react";
import { toNum, clamp, formatNum } from "./utils";

export const FlowVisual = ({ value, unit = "L/min" }) => {
  const num = toNum(value);
  const pct = num === null ? 0 : clamp((num / 60) * 100, 0, 100);

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-slate-900 dark:text-white">{formatNum(num)}</span>
          <span className="text-xs text-slate-500 dark:text-neutral-400">{unit}</span>
        </div>
        <span className="text-xs text-cyan-600 dark:text-cyan-400 font-medium">
          {num === null ? "Awaiting" : num > 0 ? "Active Flow" : "Idle"}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-neutral-800 overflow-hidden">
        <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-teal-400 transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

export default FlowVisual;
