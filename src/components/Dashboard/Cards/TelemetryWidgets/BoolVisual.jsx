import React from "react";

export const BoolVisual = ({ value, onCommand, disabled }) => {
  const hasValue = value !== undefined && value !== null;
  const isOn = Boolean(value && value !== "0" && value !== "false");
  const isControllable = Boolean(onCommand);

  if (isControllable) {
    return (
      <div className="flex items-center justify-between py-2">
        <div>
          <p
            className={`text-base font-semibold ${
              isOn ? "text-emerald-600 dark:text-emerald-400" : "text-slate-500 dark:text-neutral-400"
            }`}
          >
            {isOn ? "Active / On" : "Standby / Off"}
          </p>
          <p className="text-xs text-slate-500 dark:text-neutral-500">Click switch to toggle</p>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onCommand(!isOn)}
          aria-label="Toggle switch"
          className={`relative w-14 h-8 rounded-full transition-all duration-300 border ${
            disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"
          } ${
            isOn
              ? "bg-emerald-500/20 border-emerald-500/50 shadow-[0_0_14px_rgba(16,185,129,0.25)]"
              : "bg-slate-200 border-slate-300 dark:bg-neutral-800 dark:border-neutral-700"
          }`}
        >
          <span
            className={`absolute top-1 left-1 w-5.5 h-5.5 rounded-full transition-transform duration-300 ${
              isOn
                ? "translate-x-6 bg-emerald-500 dark:bg-emerald-400"
                : "translate-x-0 bg-white dark:bg-neutral-400"
            }`}
          />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-3">
        <div
          className={`relative w-11 h-11 rounded-full flex items-center justify-center border ${
            !hasValue
              ? "border-slate-300 dark:border-neutral-700 bg-slate-100 dark:bg-neutral-800/40 text-slate-500 dark:text-neutral-500"
              : isOn
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              : "border-slate-300 dark:border-neutral-700 bg-slate-100 dark:bg-neutral-900 text-slate-500 dark:text-neutral-400"
          }`}
        >
          {isOn && (
            <span className="absolute inset-0 rounded-full border border-emerald-400/50 animate-ping" />
          )}
          <span
            className={`w-3 h-3 rounded-full ${
              !hasValue
                ? "bg-slate-400 dark:bg-neutral-600"
                : isOn
                ? "bg-emerald-500 dark:bg-emerald-400"
                : "bg-slate-400 dark:bg-neutral-500"
            }`}
          />
        </div>
        <div>
          <p
            className={`text-base font-semibold ${
              !hasValue
                ? "text-slate-500 dark:text-neutral-500"
                : isOn
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-slate-700 dark:text-neutral-300"
            }`}
          >
            {!hasValue ? "Awaiting" : isOn ? "True / Active" : "False / Clear"}
          </p>
          <p className="text-xs text-slate-500 dark:text-neutral-500">Boolean state</p>
        </div>
      </div>
    </div>
  );
};

export default BoolVisual;
