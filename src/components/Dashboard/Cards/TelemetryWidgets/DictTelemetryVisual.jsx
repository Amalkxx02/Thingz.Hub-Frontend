import React from "react";

export const DictTelemetryVisual = ({ value }) => {
  const entries = value && typeof value === "object" ? Object.entries(value) : [];
  if (entries.length === 0) {
    return (
      <div className="text-xs text-slate-500 dark:text-neutral-500 py-3 text-center border border-dashed border-slate-300 dark:border-neutral-800 rounded-lg">
        Awaiting telemetry object...
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      {entries.slice(0, 6).map(([k, v]) => (
        <div key={k} className="bg-slate-100/80 dark:bg-neutral-950/60 border border-slate-200 dark:border-white/5 rounded-lg px-2.5 py-1.5">
          <p className="text-[10px] uppercase text-slate-500 dark:text-neutral-500 truncate">{k}</p>
          <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{String(v)}</p>
        </div>
      ))}
    </div>
  );
};

export default DictTelemetryVisual;
