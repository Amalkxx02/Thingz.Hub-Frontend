import React from "react";

export const StringStatusVisual = ({ value }) => (
  <div className="bg-neutral-950/70 border border-white/5 rounded-lg p-3 font-mono text-xs text-emerald-300 break-words">
    {value !== undefined && value !== null ? String(value) : "Awaiting status message..."}
  </div>
);

export default StringStatusVisual;
