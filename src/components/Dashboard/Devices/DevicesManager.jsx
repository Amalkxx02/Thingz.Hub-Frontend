import React, { useState, useEffect } from "react";
 // Assuming this exists based on AuthPage
import { DeviceForm } from "./DeviceForm";
import { DeviceCard } from "./DeviceCard";
import { apiDevice } from "../../../services/deviceService";
import { SectionHeader } from "../SectionHeader";

const DevicesManager = () => {
  const [devices, setDevices] = useState(() => {
    const saved = localStorage.getItem("devices");
    return saved ? JSON.parse(saved) : [];
  });
  const [showForm, setShowForm] = useState(false);

  const loadDevices = async () => {
    try {
      const devicesData = await apiDevice.getDevices();
      setDevices(devicesData);
      localStorage.setItem("devices", JSON.stringify(devicesData));
    } catch (error) {
      console.error("Failed to fetch user devices", error);
      setDevices([])
    } finally {
    }
  };
  
  useEffect(() => {
    loadDevices();
  }, []);


  return (
    <div className="space-y-4">
      <SectionHeader 
        title="TELEMETRY_NODES" 
        count={devices.length} 
        actionText="Add Device" 
        onAction={() => setShowForm(true)} 
      />

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className={`w-full max-w-md bg-neutral-900 border border-neutral-800/80 p-8 rounded-2xl shadow-2xl`}>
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
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {devices.length === 0 ? (
            <div
              className={`col-span-full h-56 flex flex-col items-center justify-center border border-dashed border-neutral-800 rounded-xl`}
            >
              <div className="text-3xl mb-3 text-neutral-700">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>
                </svg>
              </div>
              <p className="text-sm text-neutral-600 font-medium">No devices registered</p>
              <p className="text-xs text-neutral-700 mt-1">Add your first device to get started</p>
            </div>
          ) : (
            devices.map((device, index) => (
              <DeviceCard key={index} device={device} />
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default DevicesManager;
