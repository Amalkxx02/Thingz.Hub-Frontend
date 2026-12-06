import React from "react";

export const ActuatorSwitchVisual = ({ value, onCommand, disabled }) => {
  const isOn = Boolean(value);

  return (
    <div className="flex items-center justify-between py-2">
      <div>
        <p className={`text-base font-semibold ${isOn ? "text-emerald-600 dark:text-emerald-400" : "text-slate-500 dark:text-neutral-400"}`}>
          {isOn ? "Active / On" : "Standby / Off"}
        </p>
        <p className="text-xs text-slate-500 dark:text-neutral-500">Click switch to toggle</p>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onCommand && onCommand(!isOn)}
        aria-label="Toggle actuator"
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
            isOn ? "translate-x-6 bg-emerald-500 dark:bg-emerald-400" : "translate-x-0 bg-white dark:bg-neutral-400"
          }`}
        />
      </button>
    </div>
  );
};

export default ActuatorSwitchVisual;
