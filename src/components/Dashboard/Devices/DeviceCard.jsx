import React from "react";
import { Link } from "react-router-dom";

const typeMap = {
  0: {
    label: "Gateway Hub",
    badgeClass: "text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  1: {
    label: "Sensor Node",
    badgeClass: "text-slate-600 dark:text-slate-300 bg-slate-500/10 border-slate-500/20",
  },
};

export const DeviceCard = ({ device }) => {
  const isRevoked = Boolean(device.is_revoked ?? device.revoked);
  const typeConfig = typeMap[device.type] || typeMap[1];
  const isActive = Boolean(device.is_active);
  const isRegistered = Boolean(device.is_registered);

  const statusDot = isRevoked
    ? "bg-rose-400"
    : isActive
    ? "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.5)]"
    : "bg-neutral-500";

  const statusLabel = isRevoked ? "Revoked" : isActive ? "Active" : "Inactive";
  const statusColor = isRevoked
    ? "text-rose-600 dark:text-rose-400"
    : isActive
    ? "text-emerald-600 dark:text-emerald-400"
    : "text-slate-500 dark:text-neutral-400";

  const cardBorder = isRevoked
    ? "border-rose-500/25 dark:border-rose-500/15 hover:border-rose-500/40 dark:hover:border-rose-500/30"
    : "border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10";

  return (
    <Link
      to={`/device/${device.id}`}
      className={`flex flex-col p-5 bg-white/90 dark:bg-neutral-900/60 border ${cardBorder} rounded-xl shadow-xs dark:shadow-none backdrop-blur-sm transition-all duration-200 hover:bg-white dark:hover:bg-neutral-900/80 group`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`shrink-0 h-2 w-2 rounded-full ${statusDot}`} />
          <h4
            className="font-semibold text-[15px] text-slate-900 dark:text-white truncate"
            title={device.name}
          >
            {device.name}
          </h4>
        </div>
        <span
          className={`shrink-0 px-2 py-0.5 text-[11px] font-medium rounded-md border ${typeConfig.badgeClass}`}
        >
          {typeConfig.label}
        </span>
      </div>

      {/* Divider */}
      <div className="h-px bg-slate-200/80 dark:bg-white/5 mb-4 w-full" />

      {/* Metrics */}
      <div className="flex flex-col gap-2 flex-1">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500 dark:text-neutral-500">Status</span>
          <span className={`font-medium ${statusColor}`}>{statusLabel}</span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500 dark:text-neutral-500">Hardware Handshake</span>
          <span className={`font-medium ${isRegistered ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
            {isRegistered ? "Verified" : "Pending"}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-white/5">
        <p className="text-[11px] text-slate-400 dark:text-neutral-600 font-mono truncate">
          {device.id}
        </p>
      </div>
    </Link>
  );
};
