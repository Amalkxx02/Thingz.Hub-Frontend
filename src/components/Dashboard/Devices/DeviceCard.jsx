import React from "react";
import { Link } from "react-router-dom";

const typeMap = {
  0: {
    label: "Gateway Hub",
    badgeClass: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  1: {
    label: "Sensor Node",
    badgeClass: "text-slate-300 bg-slate-500/10 border-slate-500/20",
  },
  2: {
    label: "Edge Router",
    badgeClass: "text-rose-300 bg-rose-500/10 border-rose-500/20",
  },
};

export const DeviceCard = ({ device }) => {
  let typeConfig = typeMap[device.type];
  if (!typeConfig) {
    typeConfig = device.revoked ? typeMap[2] : typeMap[1];
  }

  const isRevoked = device.revoked;
  const isOnline = !isRevoked && device.is_active;

  const statusDot = isRevoked
    ? "bg-rose-400"
    : isOnline
    ? "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.5)]"
    : "bg-neutral-500";

  const statusLabel = isRevoked ? "Revoked" : isOnline ? "Online" : "Offline";
  const statusColor = isRevoked
    ? "text-rose-400"
    : isOnline
    ? "text-emerald-400"
    : "text-neutral-400";

  const cardBorder = isRevoked
    ? "border-rose-500/15 hover:border-rose-500/30"
    : "border-white/5 hover:border-white/10";

  return (
    <Link
      to={`/device/${device.id}`}
      className={`flex flex-col p-5 bg-neutral-900/60 border ${cardBorder} rounded-xl backdrop-blur-sm transition-all duration-200 hover:bg-neutral-900/80 group`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`shrink-0 h-2 w-2 rounded-full ${statusDot}`} />
          <h4
            className="font-semibold text-[15px] text-white truncate"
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
      <div className="h-px bg-white/5 mb-4 w-full" />

      {/* Metrics */}
      <div className="flex flex-col gap-2 flex-1">
        <div className="flex items-center justify-between text-xs">
          <span className="text-neutral-500">Status</span>
          <span className={`font-medium ${statusColor}`}>{statusLabel}</span>
        </div>

        {isRevoked ? (
          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-500">Reason</span>
            <span className="text-rose-400 font-medium">Auth Failure</span>
          </div>
        ) : typeConfig.label === "Gateway Hub" ? (
          <>
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-500">Uptime</span>
              <span className="text-neutral-200 font-mono">242:12:08</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-neutral-500">Signal</span>
              <span className="text-neutral-200 font-mono">-42 dBm</span>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-500">Last seen</span>
            <span className="text-neutral-200 font-mono">12m ago</span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-white/5">
        <p className="text-[11px] text-neutral-600 font-mono truncate">
          {device.id}
        </p>
      </div>
    </Link>
  );
};