import React from "react";
import { toNum, clamp, formatNum } from "./utils";

export const Vector3Visual = ({ value, unit = "" }) => {
  let x = null, y = null, z = null;
  if (Array.isArray(value) && value.length === 3) {
    [x, y, z] = value;
  } else if (value && typeof value === "object") {
    x = value.x;
    y = value.y;
    z = value.z;
  }

  const axes = [
    { label: "X", val: toNum(x), color: "bg-rose-400" },
    { label: "Y", val: toNum(y), color: "bg-emerald-400" },
    { label: "Z", val: toNum(z), color: "bg-sky-400" },
  ];

  return (
    <div className="space-y-2">
      {axes.map((ax) => {
        const pct = ax.val === null ? 0 : clamp((Math.abs(ax.val) / 15) * 100, 4, 100);
        return (
          <div key={ax.label} className="flex items-center gap-2.5 text-xs">
            <span className="w-4 font-bold text-slate-500 dark:text-neutral-400">{ax.label}</span>
            <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-neutral-800 overflow-hidden">
              <div className={`h-full rounded-full ${ax.color} transition-all duration-300`} style={{ width: `${pct}%` }} />
            </div>
            <span className="w-16 text-right font-mono text-slate-800 dark:text-neutral-200">
              {formatNum(ax.val, 2)} {unit}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default Vector3Visual;
