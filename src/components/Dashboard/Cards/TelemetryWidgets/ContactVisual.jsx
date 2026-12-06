import React from "react";

export const ContactVisual = ({ value }) => {
  const isOpen = Boolean(value && value !== "0" && value !== "false");
  const hasValue = value !== undefined && value !== null;

  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-3">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${
          !hasValue
            ? "border-slate-300 dark:border-neutral-700 bg-slate-100 dark:bg-neutral-800/40 text-slate-500 dark:text-neutral-500"
            : isOpen
            ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
            : "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        }`}>
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {isOpen ? (
              <><rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 9.9-1" /></>
            ) : (
              <><rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>
            )}
          </svg>
        </div>
        <div>
          <p className={`text-base font-semibold ${!hasValue ? "text-slate-500 dark:text-neutral-500" : isOpen ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}`}>
            {!hasValue ? "Awaiting" : isOpen ? "Open / Triggered" : "Closed / Secure"}
          </p>
          <p className="text-xs text-slate-500 dark:text-neutral-500">Contact sensor</p>
        </div>
      </div>
    </div>
  );
};

export default ContactVisual;
