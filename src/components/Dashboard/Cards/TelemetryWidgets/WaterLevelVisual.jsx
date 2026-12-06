import React from "react";
import { toNum, clamp, formatNum } from "./utils";

export const WaterLevelVisual = ({ value, unit = "%" }) => {
  const num = toNum(value);
  const pct = num === null ? 0 : clamp(num, 0, 100);
  const isCriticalLow = num !== null && pct < 15;
  const isLow = num !== null && pct >= 15 && pct < 30;
  const isOverflow = num !== null && pct > 92;

  const fillGrad = isCriticalLow || isOverflow
    ? "from-rose-500/80 to-rose-400/50"
    : isLow
    ? "from-amber-500/80 to-amber-400/50"
    : "from-cyan-500/80 to-sky-400/50";

  const statusText = num === null
    ? "No Data"
    : isOverflow
    ? "High / Overflow"
    : isCriticalLow
    ? "Critical Low"
    : isLow
    ? "Low Level"
    : "Optimal";

  const statusColor = isCriticalLow || isOverflow
    ? "text-rose-400"
    : isLow
    ? "text-amber-400"
    : "text-cyan-400";

  return (
    <div className="flex items-center gap-4">
      {/* Tank visualizer */}
      <div className="relative w-14 h-24 rounded-lg border border-white/10 bg-neutral-950/70 overflow-hidden shrink-0">
        <div
          className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t ${fillGrad} transition-all duration-700 ease-out`}
          style={{ height: `${pct}%` }}
        >
          <div className="w-full h-1.5 bg-white/30 blur-[1px]" />
        </div>
        {/* Scale ticks */}
        <div className="absolute inset-y-2 right-1 flex flex-col justify-between pointer-events-none">
          {[1, 2, 3, 4].map((t) => (
            <span key={t} className="w-1.5 h-px bg-white/25" />
          ))}
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-white tracking-tight">
            {formatNum(num)}
          </span>
          <span className="text-xs text-neutral-400 font-medium">{unit}</span>
        </div>
        <p className={`text-xs font-medium mt-1 ${statusColor}`}>{statusText}</p>
        <div className="mt-2.5 h-1.5 w-full rounded-full bg-neutral-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-cyan-400 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default WaterLevelVisual;
