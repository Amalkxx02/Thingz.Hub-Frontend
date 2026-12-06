import React from "react";

export const SectionHeader = ({
  title,
  subtitle,
  count,
  actionText,
  onAction,
  actionIcon = "plus",
  rightSlot,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/5">
      <div>
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white tracking-tight">
            {title}
          </h2>
          {count !== undefined && count !== null && (
            <span className="px-2 py-0.5 text-[11px] font-medium bg-slate-200/80 dark:bg-neutral-800/90 text-slate-700 dark:text-neutral-300 rounded-md border border-slate-300/60 dark:border-white/5">
              {count}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-xs text-slate-500 dark:text-neutral-500 mt-0.5">{subtitle}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {rightSlot}
        {actionText && onAction && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onAction();
            }}
            className="flex items-center gap-1.5 h-8 px-3 text-xs font-medium bg-emerald-500/15 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 dark:border-emerald-500/20 rounded-lg hover:bg-emerald-500/20 cursor-pointer transition-colors"
          >
            {actionIcon === "plus" ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" x2="12" y1="5" y2="19" />
                <line x1="5" x2="19" y1="12" y2="12" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
            )}
            {actionText}
          </button>
        )}
      </div>
    </div>
  );
};
