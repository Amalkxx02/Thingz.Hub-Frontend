import React from "react";

export const LocationVisual = ({ value }) => {
  const isObj = value && typeof value === "object";
  return (
    <div className="space-y-2">
      {isObj ? (
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(value).slice(0, 4).map(([k, v]) => (
            <div key={k} className="bg-slate-100/80 dark:bg-neutral-950/60 border border-slate-200 dark:border-white/5 rounded-lg px-2.5 py-1.5">
              <p className="text-[10px] uppercase text-slate-500 dark:text-neutral-500">{k}</p>
              <p className="text-xs font-mono text-sky-700 dark:text-sky-300 truncate">{String(v)}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-100/80 dark:bg-neutral-950/60 border border-slate-200 dark:border-white/5 rounded-lg px-3 py-2.5 font-mono text-xs text-sky-700 dark:text-sky-300 truncate">
          {value ? String(value) : "Awaiting coordinates..."}
        </div>
      )}
    </div>
  );
};

export default LocationVisual;
