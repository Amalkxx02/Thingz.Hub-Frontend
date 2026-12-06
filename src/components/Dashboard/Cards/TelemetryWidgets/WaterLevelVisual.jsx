import React from "react";
import { toNum, clamp, formatNum } from "./utils";

export const WaterLevelVisual = ({ value, unit = "%" }) => {
  const num = toNum(value);
  const pct = num === null ? 0 : clamp(num, 0, 100);
  const isCriticalLow = num !== null && pct < 15;
  const isLow = num !== null && pct >= 15 && pct < 30;
  const isOverflow = num !== null && pct > 92;

  const palette =
    isCriticalLow || isOverflow
      ? {
          grad: "from-rose-600/80 via-rose-500/60 to-rose-400/40",
          waveFront: "rgba(251, 113, 133, 0.55)",
          waveBack: "rgba(244, 63, 94, 0.3)",
          border: "border-rose-400/30 dark:border-rose-400/20",
          text: "text-rose-600 dark:text-rose-400",
          bar: "bg-rose-400",
        }
      : isLow
      ? {
          grad: "from-amber-600/80 via-amber-500/60 to-amber-400/40",
          waveFront: "rgba(251, 191, 36, 0.55)",
          waveBack: "rgba(245, 158, 11, 0.3)",
          border: "border-amber-400/30 dark:border-amber-400/20",
          text: "text-amber-600 dark:text-amber-400",
          bar: "bg-amber-400",
        }
      : {
          grad: "from-cyan-600/80 via-sky-500/60 to-cyan-400/40",
          waveFront: "rgba(56, 189, 248, 0.55)",
          waveBack: "rgba(6, 182, 212, 0.3)",
          border: "border-cyan-400/30 dark:border-cyan-400/20",
          text: "text-cyan-700 dark:text-cyan-400",
          bar: "bg-cyan-400",
        };

  const statusText =
    num === null
      ? "No Data"
      : isOverflow
      ? "High / Overflow"
      : isCriticalLow
      ? "Critical Low"
      : isLow
      ? "Low Level"
      : "Optimal";

  return (
    <div
      className={`relative overflow-hidden rounded-xl border ${palette.border} bg-slate-100/80 dark:bg-neutral-950/60 p-3.5 transition-colors duration-500`}
    >
      <style>{`
        @keyframes water-wave-fwd {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes water-wave-rev {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
        @keyframes water-bubble {
          0% { transform: translateY(0) scale(0.8); opacity: 0; }
          35% { opacity: 0.55; }
          100% { transform: translateY(-68px) scale(1.15); opacity: 0; }
        }
      `}</style>

      {/* Full-card animated liquid fill */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 transition-all duration-700 ease-out"
        style={{ height: `${pct}%` }}
      >
        {/* Back wave */}
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="absolute -top-3.5 left-0 w-[200%] h-4"
          style={{ animation: "water-wave-rev 7s linear infinite" }}
        >
          <path
            d="M0,48 C200,96 400,0 600,48 C800,96 1000,0 1200,48 L1200,120 L0,120 Z"
            fill={palette.waveBack}
          />
        </svg>

        {/* Front wave */}
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="absolute -top-2.5 left-0 w-[200%] h-4"
          style={{ animation: "water-wave-fwd 4.5s linear infinite" }}
        >
          <path
            d="M0,56 C150,12 300,100 450,56 C600,12 750,100 900,56 C1050,12 1150,80 1200,56 L1200,120 L0,120 Z"
            fill={palette.waveFront}
          />
        </svg>

        {/* Water body */}
        <div className={`w-full h-full bg-gradient-to-t ${palette.grad}`} />

        {/* Subtle rising bubbles when water is present */}
        {pct > 12 && (
          <>
            <span
              className="absolute bottom-2 left-[18%] w-1.5 h-1.5 rounded-full bg-white/40"
              style={{ animation: "water-bubble 3.6s ease-in infinite" }}
            />
            <span
              className="absolute bottom-3 left-[55%] w-1 h-1 rounded-full bg-white/35"
              style={{ animation: "water-bubble 4.4s ease-in 1.3s infinite" }}
            />
            <span
              className="absolute bottom-1 left-[82%] w-1.5 h-1.5 rounded-full bg-white/30"
              style={{ animation: "water-bubble 3.9s ease-in 2.1s infinite" }}
            />
          </>
        )}
      </div>

      {/* Foreground readout */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight drop-shadow-sm">
              {formatNum(num)}
            </span>
            <span className="text-xs text-slate-600 dark:text-neutral-300 font-medium">{unit}</span>
          </div>
          <p className={`text-xs font-medium mt-1 ${palette.text}`}>
            {statusText}
          </p>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full ${palette.bar} transition-all duration-500`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Minimal depth scale ticks on the right edge */}
        <div className="flex flex-col justify-between items-end h-16 py-0.5 text-[9px] font-mono text-slate-500/70 dark:text-white/35 select-none shrink-0">
          <span>100</span>
          <span>50</span>
          <span>0</span>
        </div>
      </div>
    </div>
  );
};

export default WaterLevelVisual;