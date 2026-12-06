import React, { useState, useEffect, useCallback } from "react";
import { SectionHeader } from "../SectionHeader";
import { thingService } from "../../../services/thingService";
import { apiDevice } from "../../../services/deviceService";
import { useTelemetrySocket } from "../../../hooks/useTelemetrySocket";

const ThingsManager = () => {
  const [things, setThings] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const { onlineDevices, telemetry } = useTelemetrySocket();

  const loadThings = useCallback(async () => {
    setLoading(true);
    try {
      const [thingsData, devicesData] = await Promise.all([
        thingService.getThings().catch(() => []),
        apiDevice.getDevices().catch(() => []),
      ]);

      const safeThings = Array.isArray(thingsData) ? thingsData : [];
      const safeDevices = Array.isArray(devicesData) ? devicesData : [];

      setThings(safeThings);
      setDevices(safeDevices);
      localStorage.setItem("things", JSON.stringify(safeThings));
      localStorage.setItem("devices", JSON.stringify(safeDevices));
    } catch (error) {
      console.error("Failed to fetch user things", error);
      setThings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadThings();
  }, [loadThings]);

  const deviceMap = new Map(devices.map((d) => [String(d.id), d]));

  const filtered = things.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const devName = deviceMap.get(String(t.device_id))?.name || "";
    return (
      (t.name || "").toLowerCase().includes(q) ||
      (t.slug || "").toLowerCase().includes(q) ||
      devName.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Things"
        subtitle="All registered sensors & actuators"
        count={filtered.length}
        actionText={loading ? "Syncing..." : "Sync Things"}
        actionIcon="refresh"
        onAction={loadThings}
        rightSlot={
          things.length > 0 ? (
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by name, slug, device..."
              className="h-8 bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-white/10 rounded-lg px-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-neutral-500 outline-none focus:border-emerald-500/40"
            />
          ) : null
        }
      />

      {filtered.length === 0 ? (
        <div className="h-56 flex flex-col items-center justify-center border border-dashed border-slate-300 dark:border-neutral-800 rounded-xl px-4 text-center">
          <div className="mb-3 text-slate-400 dark:text-neutral-700">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <p className="text-sm font-medium text-slate-600 dark:text-neutral-400">
            {loading ? "Fetching things..." : "No things found"}
          </p>
          <p className="text-xs text-slate-500 dark:text-neutral-500 mt-1">
            Register devices and stream sensors to see them here
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-white/5 border border-slate-200 dark:border-white/5 rounded-xl bg-white/90 dark:bg-neutral-900/65 overflow-hidden">
          {filtered.map((thing) => {
            const id = String(thing.id);
            const device = deviceMap.get(String(thing.device_id));
            const isOnline = Boolean(onlineDevices[String(thing.device_id)]);
            const val = telemetry[id];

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

                <div className="text-right shrink-0 font-mono text-xs text-slate-700 dark:text-neutral-300">
                  {val !== undefined && val !== null
                    ? `${typeof val === "object" ? JSON.stringify(val) : val}${thing.unit ? ` ${thing.unit}` : ""}`
                    : "--"}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ThingsManager;
