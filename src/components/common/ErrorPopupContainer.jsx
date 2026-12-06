import React, { useEffect, useState, useCallback, useRef } from "react";
import { subscribeBackendErrors } from "../../utils/errorBus";

const AUTO_DISMISS_MS = 6500;
const MAX_VISIBLE = 4;

const getStatusStyle = (status) => {
  const code = Number(status);
  if (status === "NETWORK" || status === "WS") {
    return {
      badge: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
      border: "border-amber-500/30 dark:border-amber-500/25",
      bar: "bg-amber-500",
      icon: "text-amber-600 dark:text-amber-400",
    };
  }
  if (code >= 500) {
    return {
      badge: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
      border: "border-rose-500/35 dark:border-rose-500/30",
      bar: "bg-rose-500",
      icon: "text-rose-600 dark:text-rose-400",
    };
  }
  return {
    badge: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
    border: "border-red-500/30 dark:border-red-500/25",
    bar: "bg-red-500",
    icon: "text-red-600 dark:text-red-400",
  };
};

export const ErrorPopupContainer = () => {
  const [errors, setErrors] = useState([]);
  const timersRef = useRef({});

  const dismiss = useCallback((id) => {
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    setErrors((prev) => prev.filter((e) => e.id !== id));
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeBackendErrors((err) => {
      setErrors((prev) => {
        // Deduplicate identical errors within 2.5 seconds
        const isDuplicate = prev.some(
          (item) =>
            item.status === err.status &&
            item.message === err.message &&
            item.endpoint === err.endpoint &&
            err.timestamp - item.timestamp < 2500
        );
        if (isDuplicate) return prev;

        const next = [err, ...prev].slice(0, MAX_VISIBLE);
        return next;
      });

      timersRef.current[err.id] = setTimeout(() => {
        dismiss(err.id);
      }, AUTO_DISMISS_MS);
    });

    return () => {
      unsubscribe();
      Object.values(timersRef.current).forEach(clearTimeout);
      timersRef.current = {};
    };
  }, [dismiss]);

  if (errors.length === 0) return null;

  return (
    <div
      aria-live="assertive"
      className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
    >
      {errors.map((err) => {
        const style = getStatusStyle(err.status);
        return (
          <div
            key={err.id}
            role="alert"
            className={`pointer-events-auto relative overflow-hidden rounded-xl border ${style.border} bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md shadow-xl p-3.5 animate-fade-in-up`}
          >
            <div className="flex items-start gap-3">
              {/* Alert Icon */}
              <div className={`shrink-0 mt-0.5 ${style.icon}`}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" x2="12" y1="8" y2="12" />
                  <line x1="12" x2="12.01" y1="16" y2="16" />
                </svg>
              </div>

              {/* Body */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded border ${style.badge}`}
                  >
                    {err.status}
                  </span>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {err.title}
                  </h4>
                </div>

                <p className="text-xs text-slate-600 dark:text-neutral-300 mt-1 break-words leading-relaxed">
                  {err.message}
                </p>

                {err.endpoint && (
                  <p className="text-[10px] font-mono text-slate-400 dark:text-neutral-500 mt-1.5 truncate">
                    {err.method ? `${err.method} ` : ""}
                    {err.endpoint}
                  </p>
                )}
              </div>

              {/* Close button */}
              <button
                type="button"
                onClick={() => dismiss(err.id)}
                aria-label="Dismiss error"
                className="shrink-0 p-1 rounded-md text-slate-400 dark:text-neutral-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" x2="6" y1="6" y2="18" />
                  <line x1="6" x2="18" y1="6" y2="18" />
                </svg>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
