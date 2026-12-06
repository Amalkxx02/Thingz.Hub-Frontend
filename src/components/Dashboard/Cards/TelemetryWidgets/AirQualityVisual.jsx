import React from "react";
import { toNum, clamp, formatNum } from "./utils";

export const AirQualityVisual = ({ value, unit = "AQI" }) => {
  const isDict = value && typeof value === "object";
  const mainVal = isDict ? toNum(value.aqi ?? value.co2 ?? value.pm25) : toNum(value);
  const pct = mainVal === null ? 0 : clamp((mainVal / 300) * 100, 0, 100);

  let band = { label: "Awaiting", color: "text-slate-500 dark:text-neutral-400", bg: "bg-slate-500/10 border-slate-500/20" };
  if (mainVal !== null) {
    if (mainVal <= 50) band = { label: "Good", color: "text-emerald-700 dark:text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" };
    else if (mainVal <= 100) band = { label: "Moderate", color: "text-amber-700 dark:text-amber-300", bg: "bg-amber-500/10 border-amber-500/20" };
    else if (mainVal <= 150) band = { label: "Sensitive", color: "text-orange-700 dark:text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" };
    else if (mainVal <= 200) band = { label: "Unhealthy", color: "text-rose-700 dark:text-rose-400", bg: "bg-rose-500/10 border-rose-500/20" };
    else band = { label: "Hazardous", color: "text-purple-700 dark:text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" };
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-slate-900 dark:text-white">{formatNum(mainVal, 0)}</span>
          <span className="text-xs text-slate-500 dark:text-neutral-400">{unit}</span>
        </div>
        <span className={`px-2 py-0.5 text-[11px] font-medium rounded-md border ${band.bg} ${band.color}`}>
          {band.label}
        </span>
      </div>

      {/* Segmented AQI bar */}
      <div className="relative pt-1">
        <div className="grid grid-cols-5 gap-1 h-2 rounded-full overflow-hidden">
          <div className="bg-emerald-500/70" />
          <div className="bg-amber-400/70" />
          <div className="bg-orange-500/70" />
          <div className="bg-rose-500/70" />
          <div className="bg-purple-500/70" />
        </div>
        {mainVal !== null && (
          <div
            className="absolute top-0 w-2.5 h-3.5 -ml-1.5 rounded-sm bg-slate-900 dark:bg-white shadow ring-2 ring-white dark:ring-neutral-950 transition-all duration-500"
            style={{ left: `${pct}%` }}
          />
        )}
      </div>

      {isDict && (
        <div className="grid grid-cols-3 gap-2 pt-1">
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

export default AirQualityVisual;
