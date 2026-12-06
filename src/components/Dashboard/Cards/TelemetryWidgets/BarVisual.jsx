import React from "react";
import { toNum, clamp, formatNum } from "./utils";

export const BarVisual = ({ value, unit = "%", min = 0, max = 100, onCommand, disabled }) => {
  const isDict = value && typeof value === "object";
  const num = isDict
    ? toNum(value.value ?? value.power ?? value.watts ?? value.level ?? Object.values(value)[0])
    : toNum(value);
  const span = max - min || 100;
  const pct = num === null ? 0 : clamp(((num - min) / span) * 100, 0, 100);
  const isControllable = Boolean(onCommand);

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-slate-900 dark:text-white">
            {formatNum(num, isControllable ? 0 : 1)}
          </span>
          <span className="text-xs text-slate-500 dark:text-neutral-400">{unit}</span>
        </div>

        {isControllable ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={disabled}
              onClick={() => onCommand(clamp((num ?? 0) - 10, min, max))}
              className="w-7 h-7 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white disabled:opacity-40 cursor-pointer"
            >
              -
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onCommand(clamp((num ?? 0) + 10, min, max))}
              className="w-7 h-7 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white disabled:opacity-40 cursor-pointer"
            >
              +
            </button>
          </div>
        ) : (
          <span className="text-xs text-sky-600 dark:text-sky-400 font-mono">
            {num !== null ? `${Math.round(pct)}%` : "Awaiting"}
          </span>
        )}
      </div>

      {isControllable ? (
        <input
          type="range"
          min={min}
          max={max}
          value={num ?? min}
          disabled={disabled}
          onChange={(e) => onCommand(Number(e.target.value))}
          className="w-full accent-emerald-600 dark:accent-emerald-400 cursor-pointer disabled:opacity-40"
        />
      ) : (
        <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-neutral-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      )}

      {isDict && (
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(value)
            .slice(0, 3)
            .map(([k, v]) => (
              <div
                key={k}
                className="bg-slate-100/80 dark:bg-neutral-950/50 border border-slate-200 dark:border-white/5 rounded-lg px-2 py-1"
              >
                <p className="text-[10px] uppercase text-slate-500 dark:text-neutral-500 truncate">{k}</p>
                <p className="text-xs font-semibold text-slate-800 dark:text-neutral-200 truncate">
                  {String(v)}
                </p>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default BarVisual;
