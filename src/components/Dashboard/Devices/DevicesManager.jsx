import React, { useState, useEffect, useCallback } from "react";
import { DeviceForm } from "./DeviceForm";
import { DeviceCard } from "./DeviceCard";
import { apiDevice } from "../../../services/deviceService";
import { SectionHeader } from "../SectionHeader";

const DevicesManager = () => {
  const [devices, setDevices] = useState(() => {
    const saved = localStorage.getItem("devices");
    return saved ? JSON.parse(saved) : [];
  });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const loadDevices = useCallback(async () => {
    setLoading(true);
    try {
      const devicesData = await apiDevice.getDevices();
      const safeDevices = Array.isArray(devicesData) ? devicesData : [];
      setDevices(safeDevices);
      localStorage.setItem("devices", JSON.stringify(safeDevices));
    } catch (error) {
      console.error("Failed to fetch user devices", error);
      setDevices([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDevices();
  }, [loadDevices]);

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Devices"
        subtitle="Registered hardware hubs & sensor nodes"
        count={devices.length}
        actionText="Add Device"
        actionIcon="plus"
        onAction={() => setShowForm(true)}
        rightSlot={
          <button
            type="button"
            onClick={loadDevices}
            className="h-8 px-3 text-xs font-medium bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-white/20 rounded-lg transition-colors cursor-pointer"
          >
            {loading ? "Syncing..." : "Refresh"}
          </button>
        }
      />

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 dark:bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800/80 p-8 rounded-2xl shadow-2xl">
            <DeviceForm
              onSuccess={(newDevice) => {
                setDevices((prev) => [...prev, newDevice]);
                setShowForm(false);
              }}
              onCancel={() => setShowForm(false)}
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {devices.length === 0 ? (
            <div className="col-span-full h-56 flex flex-col items-center justify-center border border-dashed border-slate-300 dark:border-neutral-800 rounded-xl px-4 text-center">
              <div className="mb-3 text-slate-400 dark:text-neutral-700">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="14" x="2" y="3" rx="2" />
                  <line x1="8" x2="16" y1="21" y2="21" />
                  <line x1="12" x2="12" y1="17" y2="21" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-600 dark:text-neutral-400">
                {loading ? "Fetching devices..." : "No devices registered"}
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                Add your first device to get started
              </p>
            </div>
          ) : (
            devices.map((device) => (
              <DeviceCard key={device.id} device={device} />
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default DevicesManager;
