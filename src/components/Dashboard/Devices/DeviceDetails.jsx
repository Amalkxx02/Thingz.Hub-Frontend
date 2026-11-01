import React from "react";
import { useParams, useNavigate } from "react-router-dom";

const StatCard = ({ label, value, sub }) => (
  <div className="bg-neutral-900/60 border border-white/5 rounded-xl p-4">
    <p className="text-xs text-neutral-500 mb-1.5">{label}</p>
    <p className="text-xl font-semibold text-white">{value}</p>
    {sub && <p className="text-xs text-neutral-600 mt-1">{sub}</p>}
  </div>
);

const PanelCard = ({ title, icon, children }) => (
  <div className="bg-neutral-900/60 border border-white/5 rounded-xl p-5">
    <div className="flex items-center gap-2 mb-5">
      <span className="text-neutral-500">{icon}</span>
      <h3 className="text-sm font-semibold text-neutral-200">{title}</h3>
    </div>
    {children}
  </div>
);

const DeviceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Mock status for UI preview
  const isOnline = true;

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">

      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-white transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m15 18-6-6 6-6"/>
        </svg>
        Back to Devices
      </button>

      {/* Device Header */}
      <div className="bg-neutral-900/60 border border-white/5 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Status icon */}
            <div className={`shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${isOnline ? 'bg-emerald-500/10' : 'bg-neutral-800'}`}>
              <span className={`h-2.5 w-2.5 rounded-full ${isOnline ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]' : 'bg-neutral-500'}`} />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-white">Device Node</h1>
              <p className="text-xs text-neutral-500 font-mono mt-0.5">{id}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className={`px-2.5 py-1 text-xs font-medium rounded-md border ${isOnline ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-neutral-400 bg-neutral-800 border-neutral-700'}`}>
              {isOnline ? 'Online' : 'Offline'}
            </span>
            <span className="px-2.5 py-1 bg-neutral-800 text-neutral-300 rounded-md text-xs font-medium border border-neutral-700/50">
              ESP32
            </span>
            <span className="px-2.5 py-1 bg-indigo-500/10 text-indigo-400 rounded-md text-xs font-medium border border-indigo-500/20">
              MQTT
            </span>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Uptime" value="99.9%" sub="Last 30 days" />
        <StatCard label="Last Sync" value="Just now" sub="Live connection" />
        <StatCard label="Signal" value="-42 dBm" sub="Strong" />
        <StatCard label="Messages" value="1,284" sub="Today" />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Telemetry — 2/3 width */}
        <div className="lg:col-span-2 space-y-4">
          <PanelCard
            title="Telemetry Stream"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
              </svg>
            }
          >
            <div className="h-44 flex flex-col items-center justify-center border border-dashed border-neutral-800 rounded-lg bg-neutral-950/40 gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-700">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
              </svg>
              <p className="text-xs text-neutral-600">Awaiting data payload</p>
            </div>
          </PanelCard>

          {/* Device Info Table */}
          <PanelCard
            title="Device Info"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>
              </svg>
            }
          >
            <div className="space-y-0 divide-y divide-white/5">
              {[
                { label: "Device ID", value: id },
                { label: "Protocol", value: "MQTT v5.0" },
                { label: "Firmware", value: "v2.3.1" },
                { label: "Registered", value: "Oct 12, 2026" },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between py-2.5">
                  <span className="text-xs text-neutral-500">{label}</span>
                  <span className="text-xs text-neutral-200 font-mono">{value}</span>
                </div>
              ))}
            </div>
          </PanelCard>
        </div>

        {/* Right Column — 1/3 width */}
        <div className="space-y-4">

          {/* State Control */}
          <PanelCard
            title="State Control"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>
              </svg>
            }
          >
            <button
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg text-sm transition-colors border border-neutral-700/50 font-medium"
              onClick={() => console.log("Toggle Online/Offline clicked")}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${isOnline ? 'bg-neutral-500' : 'bg-emerald-500'}`} />
              {isOnline ? 'Force Offline' : 'Bring Online'}
            </button>
          </PanelCard>

          {/* Security */}
          <PanelCard
            title="Security"
            icon={
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            }
          >
            <div className="space-y-2.5">
              <button
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-500/10 hover:bg-amber-500/15 text-amber-400 rounded-lg text-sm transition-colors border border-amber-500/20 font-medium group"
                onClick={() => console.log("Rotate Key clicked")}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:rotate-180 transition-transform duration-500">
                  <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
                </svg>
                Rotate Auth Key
              </button>

              <button
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-500/10 hover:bg-red-500/15 text-red-400 rounded-lg text-sm transition-colors border border-red-500/20 font-medium group"
                onClick={() => console.log("Revoke clicked")}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:scale-110 transition-transform duration-300">
                  <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                </svg>
                Revoke Device
              </button>
            </div>
          </PanelCard>

        </div>
      </div>

    </div>
  );
};

export default DeviceDetails;
