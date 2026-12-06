import React, { useState, useEffect, useCallback } from "react";
import { SectionHeader } from "./SectionHeader";
import { apiDevice } from "../../services/deviceService";
import { thingService } from "../../services/thingService";
import { useTelemetrySocket } from "../../hooks/useTelemetrySocket";

const HomeManager = () => {
  const [things, setThings] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState("all");

  const { wsStatus, onlineDevices, telemetry, lastUpdatedAt } = useTelemetrySocket();

  const syncOverview = useCallback(async () => {
    setLoading(true);
    try {
      const [devicesData, thingsData] = await Promise.all([
        apiDevice.getDevices().catch(() => []),
        thingService.getThings().catch(() => []),
      ]);

      const safeDevices = Array.isArray(devicesData) ? devicesData : [];
      const safeThings = Array.isArray(thingsData) ? thingsData : [];

      setDevices(safeDevices);
      setThings(safeThings);
      localStorage.setItem("devices", JSON.stringify(safeDevices));
      localStorage.setItem("things", JSON.stringify(safeThings));
    } catch (err) {
      console.error("Failed to sync overview:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    syncOverview();
  }, [syncOverview]);

  const deviceMap = new Map(devices.map((d) => [String(d.id), d]));

  const filteredThings = things.filter((t) => {
    if (selectedDevice !== "all" && String(t.device_id) !== selectedDevice) {
      return false;
    }
    return true;
  });

  const wsLabel =
    wsStatus === "connected"
      ? "Live Connected"
      : wsStatus === "connecting"
      ? "Connecting..."
      : "Standby";

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Overview"
        subtitle="Live telemetry & connected devices"
        count={filteredThings.length}
        actionText={loading ? "Syncing..." : "Sync"}
        actionIcon="refresh"
        onAction={syncOverview}
        rightSlot={
          <span
            className={`h-8 px-2.5 text-xs font-medium rounded-lg border flex items-center gap-1.5 ${
              wsStatus === "connected"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                : "border-slate-200 dark:border-white/10 bg-white dark:bg-neutral-900/80 text-slate-600 dark:text-neutral-400"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                wsStatus === "connected" ? "bg-emerald-400" : "bg-neutral-500"
              }`}
            />
            {wsLabel}
          </span>
        }
      />

      {devices.length > 0 && (
        <div className="flex items-center justify-end">
          <select
            value={selectedDevice}
            onChange={(e) => setSelectedDevice(e.target.value)}
            className="h-8 bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-white/10 rounded-lg px-3 text-xs text-slate-800 dark:text-neutral-200 outline-none"
          >
            <option value="all">All Devices ({devices.length})</option>
            {devices.map((d) => (
              <option key={d.id} value={String(d.id)}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {filteredThings.length === 0 ? (
        <div className="h-56 flex flex-col items-center justify-center border border-dashed border-slate-300 dark:border-neutral-800 rounded-xl px-4 text-center">
          <div className="mb-3 text-slate-400 dark:text-neutral-700">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <p className="text-sm font-medium text-slate-600 dark:text-neutral-400">
            {loading ? "Fetching sensors..." : "No sensors registered yet"}
          </p>
          <p className="text-xs text-slate-500 dark:text-neutral-500 mt-1 max-w-md">
            Sensors streamed from your devices will appear here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-white/5 border border-slate-200 dark:border-white/5 rounded-xl bg-white/90 dark:bg-neutral-900/65 overflow-hidden">
          {filteredThings.map((thing) => {
            const id = String(thing.id);
            const device = deviceMap.get(String(thing.device_id));
            const isOnline = Boolean(onlineDevices[String(thing.device_id)]);
            const val = telemetry[id];
            const updated = lastUpdatedAt[id];

            return (
              <div
                key={id}
                className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full shrink-0 ${
                        isOnline ? "bg-emerald-400" : "bg-neutral-500"
                      }`}
                    />
                    <span className="font-medium text-slate-900 dark:text-white truncate">
                      {thing.name || thing.slug}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-neutral-500 pl-4 truncate">
                    {device?.name || `Device ${String(thing.device_id).slice(0, 6)}`} · {thing.slug}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-mono font-semibold text-slate-900 dark:text-white">
                    {val !== undefined && val !== null
                      ? `${typeof val === "object" ? JSON.stringify(val) : val}${thing.unit ? ` ${thing.unit}` : ""}`
                      : "--"}
                  </p>
                  <p className="text-[10px] font-mono text-slate-400 dark:text-neutral-500">
                    {updated ? new Date(updated).toLocaleTimeString() : isOnline ? "Live" : "Standby"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default HomeManager;
