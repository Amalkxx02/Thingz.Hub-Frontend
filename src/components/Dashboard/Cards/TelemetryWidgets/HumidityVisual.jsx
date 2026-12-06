import React from "react";
import { toNum, clamp, formatNum } from "./utils";

export const HumidityVisual = ({ value, unit = "%RH" }) => {
  const num = toNum(value);
  const pct = num === null ? 0 : clamp(num, 0, 100);
  const status = num === null ? "Awaiting" : pct < 30 ? "Dry" : pct <= 65 ? "Comfort" : "Humid";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-slate-900 dark:text-white">{formatNum(num)}</span>
          <span className="text-xs text-slate-500 dark:text-neutral-400">{unit}</span>
        </div>
        <span className="px-2 py-0.5 text-[11px] rounded-md bg-sky-500/10 text-sky-700 dark:text-sky-400 border border-sky-500/20">
          {status}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-neutral-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export default HumidityVisual;
