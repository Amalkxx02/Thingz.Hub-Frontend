import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiDevice } from "../../../services/deviceService";
import { thingService } from "../../../services/thingService";
import { useTelemetrySocket } from "../../../hooks/useTelemetrySocket";
import { SectionHeader } from "../SectionHeader";

const StatCard = ({ label, value, sub }) => (
  <div className="bg-white/90 dark:bg-neutral-900/65 border border-slate-200 dark:border-white/5 rounded-xl p-4 shadow-xs dark:shadow-none backdrop-blur-sm">
    <p className="text-xs text-slate-500 dark:text-neutral-500 mb-1.5">{label}</p>
    <p className="text-lg font-semibold text-slate-900 dark:text-white">{value}</p>
    {sub && <p className="text-[11px] text-slate-500 dark:text-neutral-500 mt-1">{sub}</p>}
  </div>
);

const PanelCard = ({ title, icon, children }) => (
  <div className="bg-white/90 dark:bg-neutral-900/65 border border-slate-200 dark:border-white/5 rounded-xl p-5 shadow-xs dark:shadow-none backdrop-blur-sm">
    <div className="flex items-center gap-2 mb-4">
      <span className="text-slate-500 dark:text-neutral-500">{icon}</span>
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
    </div>
    {children}
  </div>
);

const DeviceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [device, setDevice] = useState(null);
  const [things, setThings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rotatedSecret, setRotatedSecret] = useState(null);

  const { onlineDevices, telemetry } = useTelemetrySocket();

  const loadDeviceAndThings = useCallback(async () => {
    setLoading(true);
    try {
      const [deviceData, thingsData] = await Promise.all([
        apiDevice.getDeviceById(id),
        thingService.getThingsByDevice(id).catch(() => []),
      ]);
      setDevice(deviceData);
      setThings(Array.isArray(thingsData) ? thingsData : []);
    } catch (err) {
      console.error("Failed to fetch device details:", err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDeviceAndThings();
  }, [loadDeviceAndThings]);

  const handleToggleDevice = async () => {
    try {
      const res = await apiDevice.toggleDevice(id);
      setDevice((prev) => (prev ? { ...prev, is_active: res.is_active } : prev));
    } catch (err) {
      console.error("Toggle failed:", err);
    }
  };

  const handleRotateKey = async () => {
    try {
      const res = await apiDevice.rotateKey(id);
      setRotatedSecret(res.api_key);
    } catch (err) {
      console.error("Key rotation failed:", err);
    }
  };

  const handleRevoke = async () => {
    try {
      await apiDevice.revokeDevice(id);
      setDevice((prev) => (prev ? { ...prev, is_revoked: true, is_active: false } : prev));
    } catch (err) {
      console.error("Revoke failed:", err);
    }
  };

  const handleDelete = async () => {
    try {
      await apiDevice.deleteDevice(id);
      navigate("/devices");
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const isLiveOnline = Boolean(onlineDevices[String(id)]);
  const isActive = Boolean(device?.is_active);
  const isRevoked = Boolean(device?.is_revoked);

  return (
    <div className="space-y-5">
      <SectionHeader
        title={device?.name || (loading ? "Loading Device..." : "Device Details")}
        subtitle={`Hardware ID: ${id}`}
        count={things.length}
        actionText={loading ? "Syncing..." : "Sync Sensors"}
        actionIcon="refresh"
        onAction={loadDeviceAndThings}
        rightSlot={
          <>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="h-8 px-3 text-xs font-medium bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-white/20 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
              Back
            </button>
            <span
              className={`h-8 px-2.5 text-xs font-medium rounded-lg border flex items-center gap-1.5 ${
                isRevoked
                  ? "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20"
                  : isLiveOnline
                  ? "text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                  : "text-slate-600 dark:text-neutral-400 bg-white dark:bg-neutral-900/80 border-slate-200 dark:border-white/10"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isRevoked ? "bg-rose-400" : isLiveOnline ? "bg-emerald-400" : "bg-neutral-500"
                }`}
              />
              {isRevoked ? "Revoked" : isLiveOnline ? "Live Online" : isActive ? "Active" : "Inactive"}
            </span>
          </>
        }
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Registered Sensors" value={things.length} sub="Auto-discovered" />
        <StatCard label="Power State" value={isActive ? "Active" : "Disabled"} sub="Software switch" />
        <StatCard label="Handshake" value={device?.is_registered ? "Verified" : "Pending"} sub="Hardware auth" />
        <StatCard label="Device Type" value={device?.type === 0 ? "Gateway Hub" : "Sensor Node"} sub={`Hint: ${device?.key_hint || "--"}`} />
      </div>

      {/* Rotated Key Banner */}
      {rotatedSecret && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1">
          <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
            New Device API Secret (copy now — shown once)
          </p>
          <p className="text-sm font-mono text-slate-900 dark:text-white break-all">{rotatedSecret}</p>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <PanelCard
            title="Device Sensors"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
              </svg>
            }
          >
            {things.length === 0 ? (
              <div className="h-56 flex flex-col items-center justify-center border border-dashed border-slate-300 dark:border-neutral-800 rounded-xl px-4 text-center">
                <p className="text-sm font-medium text-slate-600 dark:text-neutral-400">
                  {loading ? "Fetching sensors..." : "No sensors registered on this device"}
                </p>
                <p className="text-xs text-slate-500 dark:text-neutral-500 mt-1">
                  Sensors streamed by this hardware unit will appear here automatically
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-white/5">
                {things.map((thing) => {
                  const tid = String(thing.id);
                  const val = telemetry[tid];
                  return (
                    <div key={tid} className="flex items-center justify-between py-2.5 text-sm">
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 dark:text-white truncate">
                          {thing.name || thing.slug}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-neutral-500 truncate">
                          {thing.slug}
                        </p>
                      </div>
                      <span className="font-mono text-xs text-slate-700 dark:text-neutral-300 shrink-0">
                        {val !== undefined && val !== null
                          ? `${typeof val === "object" ? JSON.stringify(val) : val}${thing.unit ? ` ${thing.unit}` : ""}`
                          : "--"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </PanelCard>
        </div>

        <div className="space-y-4">
          <PanelCard
            title="State Control"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v10" /><path d="M18.4 6.6a9 9 0 1 1-12.77.04" />
              </svg>
            }
          >
            <button
              type="button"
              onClick={handleToggleDevice}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-slate-900 dark:text-white rounded-lg text-xs transition-colors border border-slate-200 dark:border-neutral-700/50 font-medium cursor-pointer"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-neutral-500" : "bg-emerald-500"}`} />
              {isActive ? "Deactivate Device" : "Activate Device"}
            </button>
          </PanelCard>

          <PanelCard
            title="Security"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            }
          >
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleRotateKey}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-500/10 hover:bg-amber-500/15 text-amber-700 dark:text-amber-400 rounded-lg text-xs transition-colors border border-amber-500/20 font-medium cursor-pointer"
              >
                Rotate Auth Key
              </button>

              <button
                type="button"
                onClick={handleRevoke}
                disabled={isRevoked}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-500/10 hover:bg-red-500/15 text-red-600 dark:text-red-400 rounded-lg text-xs transition-colors border border-red-500/20 font-medium disabled:opacity-40 cursor-pointer"
              >
                {isRevoked ? "Device Revoked" : "Revoke Device"}
              </button>

              <button
                type="button"
                onClick={handleDelete}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 hover:bg-red-50 dark:bg-neutral-900 dark:hover:bg-red-950/50 text-slate-600 hover:text-red-600 dark:text-neutral-400 dark:hover:text-red-300 rounded-lg text-xs transition-colors border border-slate-200 dark:border-white/5 cursor-pointer"
              >
                Delete Device
              </button>
            </div>
          </PanelCard>
        </div>
      </div>
    </div>
  );
};

export default DeviceDetails;
