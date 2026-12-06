import React from "react";
import { toNum, clamp, formatNum } from "./utils";

export const ActuatorSliderVisual = ({ value, unit = "%", onCommand, disabled }) => {
  const num = toNum(value, 0);
  const pct = clamp(num, 0, 100);

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-slate-900 dark:text-white">{formatNum(num, 0)}</span>
          <span className="text-xs text-slate-500 dark:text-neutral-400">{unit}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onCommand && onCommand(clamp(num - 10, 0, 100))}
            className="w-7 h-7 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white disabled:opacity-40"
          >
            -
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onCommand && onCommand(clamp(num + 10, 0, 100))}
            className="w-7 h-7 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={pct}
        disabled={disabled}
        onChange={(e) => onCommand && onCommand(Number(e.target.value))}
        className="w-full accent-emerald-600 dark:accent-emerald-400 cursor-pointer disabled:opacity-40"
      />
    </div>
  );
};

export default ActuatorSliderVisual;
