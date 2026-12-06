import React from "react";

export const MotionVisual = ({ value }) => {
  const detected = Boolean(value && value !== "0" && value !== "false");
  const hasValue = value !== undefined && value !== null;

  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-3">
        <div className={`relative w-11 h-11 rounded-full flex items-center justify-center border ${
          !hasValue
            ? "border-neutral-700 bg-neutral-800/40 text-neutral-500"
            : detected
            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
            : "border-neutral-700 bg-neutral-900 text-neutral-400"
        }`}>
          {detected && (
            <span className="absolute inset-0 rounded-full border border-emerald-400/50 animate-ping" />
          )}
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
          </svg>
        </div>
        <div>
          <p className={`text-base font-semibold ${!hasValue ? "text-neutral-500" : detected ? "text-emerald-400" : "text-neutral-300"}`}>
            {!hasValue ? "Awaiting" : detected ? "Motion Detected" : "Area Clear"}
          </p>
          <p className="text-xs text-neutral-500">Real-time presence state</p>
        </div>
      </div>
    </div>
  );
};

export default MotionVisual;
