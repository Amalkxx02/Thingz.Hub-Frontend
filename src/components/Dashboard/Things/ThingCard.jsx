import React from "react";
import { useNavigate } from "react-router-dom";

export const ThingCard = ({
  thing,
  device,
  isOnline,
  value,
  aspectRatio = "1:1",
}) => {
  const navigate = useNavigate();

  const ratioClass =
    {
      "1:1": "aspect-square",
      "1:2": "aspect-[1/2]",
      "2:1": "aspect-[2/1]",
    }[aspectRatio] ?? "aspect-square";

  const displayValue =
    value !== undefined && value !== null
      ? typeof value === "object"
        ? JSON.stringify(value)
        : String(value)
      : "--";

  const openDetails = () => navigate(`/things/${thing.id}`);

  return (
    <div
      onClick={openDetails}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDetails();
        }
      }}
      className={`group ${ratioClass} flex w-full min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white/90 p-2 shadow-xs transition-all duration-200 hover:border-emerald-500/40 hover:shadow-md dark:border-white/5 dark:bg-neutral-900/65 dark:shadow-none sm:p-3`}
    >
      {/* Header */}
      <div className="flex min-w-0 items-start justify-between gap-1.5 sm:gap-3">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">

          <div className="min-w-0">
            <h3 className="truncate text-xs font-semibold text-slate-900 dark:text-white sm:text-sm">
              {thing.name || thing.slug}
            </h3>
          </div>
        </div>

        {/* Online status */}
        <span
          className={`flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-1 text-[10px] font-medium sm:gap-1.5 sm:px-2 ${isOnline
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
              : "border-slate-200 bg-slate-100 text-slate-500 dark:border-white/5 dark:bg-neutral-800 dark:text-neutral-400"
            }`}
          aria-label={isOnline ? "Online" : "Offline"}
        >
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${isOnline ? "bg-emerald-400" : "bg-neutral-500"
              }`}
          />
          <span className="hidden sm:inline">
            {isOnline ? "Online" : "Offline"}
          </span>
        </span>
      </div>

      {/* Live value */}
      <div className="my-2 min-w-0 rounded-lg border border-slate-200 bg-slate-50 p-2 sm:my-3 sm:p-3 dark:border-white/5 dark:bg-neutral-950/60">
        <p className="mb-1 text-[9px] text-slate-500 dark:text-neutral-500 sm:text-[11px]">
          Current Value
        </p>

        <div className="flex min-w-0 items-baseline gap-1">
          <span className="min-w-0 break-all text-base font-bold text-slate-900 dark:text-white sm:text-xl lg:text-2xl">
            {displayValue}
          </span>

          {thing.unit && (
            <span className="shrink-0 text-[10px] text-slate-500 dark:text-neutral-400 sm:text-xs">
              {thing.unit}
            </span>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="flex min-w-0 items-center justify-between gap-1.5 border-t border-slate-200 pt-2 sm:gap-2 sm:pt-3 dark:border-white/5">
        <div className="min-w-0">
          <p className="text-[9px] text-slate-400 dark:text-neutral-500 sm:text-[10px]">
            Connected Device
          </p>
          <p className="truncate text-[10px] font-medium text-slate-700 dark:text-neutral-300 sm:text-xs">
            {device?.name || `Device ${thing.device_id}`}
          </p>
        </div>

        <span className="flex shrink-0 items-center gap-1 text-[10px] text-emerald-600 transition-all group-hover:gap-2 sm:text-xs dark:text-emerald-400">
          Details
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
            aria-hidden="true"
            className="h-3 w-3 sm:h-[14px] sm:w-[14px]"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </span>
      </div>
    </div>
  );
};

export const ThingGrid = ({
  things,
  devicesById,
  onlineById,
  valuesById,
  aspectRatio = "1:1",
}) => {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-4">
      {things.map((thing) => (
        <ThingCard
          key={thing.id}
          thing={thing}
          device={devicesById?.[thing.device_id]}
          isOnline={onlineById?.[thing.id] ?? false}
          value={valuesById?.[thing.id]}
          aspectRatio={aspectRatio}
        />
      ))}
    </div>
  );
};
