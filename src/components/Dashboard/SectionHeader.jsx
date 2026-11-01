import React from 'react';

export const SectionHeader = ({ title, count, actionText, onAction }) => {

  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2.5">
        <h2 className="text-sm font-semibold text-neutral-200 tracking-wide">
          {title}
        </h2>
        {count !== undefined && count !== null && (
          <span className="px-2 py-0.5 text-xs font-medium bg-neutral-800 text-neutral-400 rounded-md">
            {count}
          </span>
        )}
      </div>
      
      {actionText && onAction && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onAction();
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg hover:bg-emerald-500/20 cursor-pointer transition-colors`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/>
          </svg>
          {actionText}
        </button>
      )}
    </div>
  );
};
