import React from "react";

export const StringStatusVisual = ({ value }) => (
  <div className="bg-slate-100/80 dark:bg-neutral-950/70 border border-slate-200 dark:border-white/5 rounded-lg p-3 font-mono text-xs text-emerald-700 dark:text-emerald-300 break-words">
    {value !== undefined && value !== null ? String(value) : "Awaiting status message..."}
  </div>
);

export default StringStatusVisual;
