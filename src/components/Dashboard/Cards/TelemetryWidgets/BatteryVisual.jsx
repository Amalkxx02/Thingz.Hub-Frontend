import React from "react";
import { toNum, clamp, formatNum } from "./utils";

export const BatteryVisual = ({ value, unit = "%" }) => {
  const num = toNum(value);
  const pct = num === null ? 0 : clamp(num, 0, 100);
  const color = pct < 20 ? "bg-rose-500" : pct < 45 ? "bg-amber-400" : "bg-emerald-400";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-slate-900 dark:text-white">{formatNum(num, 0)}</span>
          <span className="text-xs text-slate-500 dark:text-neutral-400">{unit}</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-12 h-6 rounded-md border border-slate-300 dark:border-white/20 p-0.5 flex items-center">
            <div className={`h-full rounded-sm ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
          </div>
          <div className="w-1 h-2.5 rounded-r-sm bg-slate-300 dark:bg-white/30" />
        </div>
      </div>
      <p className="text-xs text-slate-500 dark:text-neutral-400">
        {num === null ? "Awaiting battery state" : pct < 20 ? "Low battery — recharge soon" : "Healthy charge level"}
      </p>
    </div>
  );
};

export default BatteryVisual;
