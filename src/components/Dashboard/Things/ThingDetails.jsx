
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { thingService } from "../../../services/thingService";
import { apiDevice } from "../../../services/deviceService";
import { useTelemetrySocket } from "../../../hooks/useTelemetrySocket";
import { SectionHeader } from "../SectionHeader";

const StatCard = ({ label, value, sub }) => (
  <div className="bg-white/90 dark:bg-neutral-900/65 border border-slate-200 dark:border-white/5 rounded-xl p-4 shadow-xs dark:shadow-none">
    <p className="text-xs text-slate-500 dark:text-neutral-500 mb-1.5">
      {label}
    </p>
    <p className="text-lg font-semibold text-slate-900 dark:text-white break-all">
      {value ?? "--"}
    </p>
    {sub && (
      <p className="text-[11px] text-slate-500 dark:text-neutral-500 mt-1">
        {sub}
      </p>
    )}
  </div>
);

const PanelCard = ({ title, icon, children }) => (
  <div className="bg-white/90 dark:bg-neutral-900/65 border border-slate-200 dark:border-white/5 rounded-xl p-5 shadow-xs dark:shadow-none">
    <div className="flex items-center gap-2 mb-4">
      <span className="text-slate-500 dark:text-neutral-500">{icon}</span>
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
        {title}
      </h3>
    </div>
    {children}
  </div>
);

const ThingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [thing, setThing] = useState(null);
  const [device, setDevice] = useState(null);
  const [loading, setLoading] = useState(true);

  const { onlineDevices, telemetry } = useTelemetrySocket();

  const loadThingDetails = useCallback(async () => {
    setLoading(true);

    try {
      // Fetch all things and locate the requested thing.
      // This uses the existing getThings() service.
      const [thingsData, devicesData] = await Promise.all([
        thingService.getThings(),
        apiDevice.getDevices(),
      ]);

      const safeThings = Array.isArray(thingsData) ? thingsData : [];
      const safeDevices = Array.isArray(devicesData) ? devicesData : [];

      const foundThing = safeThings.find(
        (item) => String(item.id) === String(id)
      );

      if (!foundThing) {
        setThing(null);
        setDevice(null);
        return;
      }

      setThing(foundThing);

      const foundDevice = safeDevices.find(
        (item) => String(item.id) === String(foundThing.device_id)
      );

      setDevice(foundDevice || null);
    } catch (error) {
      console.error("Failed to fetch thing details:", error);
      setThing(null);
      setDevice(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadThingDetails();
  }, [loadThingDetails]);

  const tid = String(id);
  const deviceId = String(thing?.device_id ?? "");

  const value = telemetry[tid];

  const isOnline = Boolean(
    deviceId && onlineDevices[deviceId]
  );

  const displayValue =
    value !== undefined && value !== null
      ? typeof value === "object"
        ? JSON.stringify(value)
        : String(value)
      : "--";

  return (
    <div className="space-y-5">
      <SectionHeader
        title={
          thing?.name ||
          (loading ? "Loading Thing..." : "Thing Details")
        }
        subtitle={`Thing ID: ${id}`}
        count={thing ? 1 : 0}
        actionText={loading ? "Syncing..." : "Refresh"}
        actionIcon="refresh"
        onAction={loadThingDetails}
        rightSlot={
          <>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="h-8 px-3 text-xs font-medium bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-300 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
              Back
            </button>

            <span
              className={`h-8 px-2.5 text-xs font-medium rounded-lg border flex items-center gap-1.5 ${
                isOnline
                  ? "text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                  : "text-slate-600 dark:text-neutral-400 bg-white dark:bg-neutral-900/80 border-slate-200 dark:border-white/10"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isOnline ? "bg-emerald-400" : "bg-neutral-500"
                }`}
              />
              {isOnline ? "Live Online" : "Offline"}
            </span>
          </>
        }
      />

      {!loading && !thing ? (
        <div className="h-56 flex flex-col items-center justify-center border border-dashed border-slate-300 dark:border-neutral-800 rounded-xl px-4 text-center">
          <p className="text-sm font-medium text-slate-600 dark:text-neutral-400">
            Thing not found
          </p>
          <p className="text-xs text-slate-500 mt-1">
            This thing may have been deleted or does not exist.
          </p>
          <button
            onClick={() => navigate("/things")}
            className="mt-4 px-4 py-2 rounded-lg text-xs bg-slate-900 text-white dark:bg-white dark:text-black"
          >
            Back to Things
          </button>
        </div>
      ) : thing && (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              label="Current Value"
              value={displayValue}
              sub={thing.unit || "Live telemetry"}
            />

            <StatCard
              label="Connection"
              value={isOnline ? "Online" : "Offline"}
              sub="Parent device status"
            />

            <StatCard
              label="Thing Type"
              value={thing.type || "Sensor"}
              sub="Registered hardware"
            />

            <StatCard
              label="Unit"
              value={thing.unit || "--"}
              sub="Measurement unit"
            />
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 space-y-4">
              <PanelCard
                title="Live Telemetry"
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                  </svg>
                }
              >
                <div className="rounded-xl bg-slate-50 dark:bg-neutral-950/70 border border-slate-200 dark:border-white/5 p-6">
                  <p className="text-xs text-slate-500 dark:text-neutral-500 mb-2">
                    Current Sensor Reading
                  </p>

                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold font-mono text-slate-900 dark:text-white break-all">
                      {displayValue}
                    </span>

                    {thing.unit && (
                      <span className="text-sm text-slate-500 dark:text-neutral-400">
                        {thing.unit}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 mt-4">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isOnline
                          ? "bg-emerald-400 animate-pulse"
                          : "bg-neutral-500"
                      }`}
                    />
                    <span className="text-xs text-slate-500 dark:text-neutral-400">
                      {isOnline
                        ? "Receiving live device connection"
                        : "Device currently offline"}
                    </span>
                  </div>
                </div>
              </PanelCard>

              <PanelCard
                title="Thing Information"
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                }
              >
                <div className="divide-y divide-slate-200 dark:divide-white/5">
                  {[
                    ["Name", thing.name],
                    ["Slug", thing.slug],
                    ["Thing ID", thing.id],
                    ["Device ID", thing.device_id],
                    ["Unit", thing.unit],
                    ["Type", thing.type],
                  ].map(([label, val]) => (
                    <div
                      key={label}
                      className="flex justify-between gap-4 py-3 text-sm"
                    >
                      <span className="text-slate-500 dark:text-neutral-500">
                        {label}
                      </span>
                      <span className="text-slate-900 dark:text-white font-medium text-right break-all">
                        {val ?? "--"}
                      </span>
                    </div>
                  ))}
                </div>
              </PanelCard>
            </div>

            <div className="space-y-4">
              <PanelCard
                title="Parent Device"
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="14" x="2" y="3" rx="2" />
                    <path d="M8 21h8" />
                    <path d="M12 17v4" />
                  </svg>
                }
              >
                {device ? (
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-neutral-500">
                        Device Name
                      </p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
                        {device.name}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500 dark:text-neutral-500">
                        Hardware ID
                      </p>
                      <p className="text-xs font-mono text-slate-700 dark:text-neutral-300 mt-1 break-all">
                        {device.id}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500 dark:text-neutral-500">
                        Device Status
                      </p>
                      <p className="text-sm font-medium text-slate-900 dark:text-white mt-1">
                        {isOnline ? "Online" : "Offline"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/devices/${device.id}`)}
                      className="w-full px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-slate-900 dark:text-white rounded-lg text-xs transition-colors border border-slate-200 dark:border-neutral-700/50 font-medium"
                    >
                      View Device Details
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-neutral-400">
                    Parent device information unavailable.
                  </p>
                )}
              </PanelCard>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ThingDetails;
