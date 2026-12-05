import React from "react";

const toNum = (v, fallback = null) => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v))) {
    return Number(v);
  }
  return fallback;
};

const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

const formatNum = (val, decimals = 1) => {
  if (val === null || val === undefined) return "--";
  return Number.isInteger(val) ? String(val) : val.toFixed(decimals);
};

/* 1. WATER LEVEL */
export const WaterLevelVisual = ({ value, unit = "%" }) => {
  const num = toNum(value);
  const pct = num === null ? 0 : clamp(num, 0, 100);
  const isCriticalLow = num !== null && pct < 15;
  const isLow = num !== null && pct >= 15 && pct < 30;
  const isOverflow = num !== null && pct > 92;

  const fillGrad = isCriticalLow || isOverflow
    ? "from-rose-500/80 to-rose-400/50"
    : isLow
    ? "from-amber-500/80 to-amber-400/50"
    : "from-cyan-500/80 to-sky-400/50";

  const statusText = num === null
    ? "No Data"
    : isOverflow
    ? "High / Overflow"
    : isCriticalLow
    ? "Critical Low"
    : isLow
    ? "Low Level"
    : "Optimal";

  const statusColor = isCriticalLow || isOverflow
    ? "text-rose-400"
    : isLow
    ? "text-amber-400"
    : "text-cyan-400";

  return (
    <div className="flex items-center gap-4">
      {/* Tank visualizer */}
      <div className="relative w-14 h-24 rounded-lg border border-white/10 bg-neutral-950/70 overflow-hidden shrink-0">
        <div
          className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t ${fillGrad} transition-all duration-700 ease-out`}
          style={{ height: `${pct}%` }}
        >
          <div className="w-full h-1.5 bg-white/30 blur-[1px]" />
        </div>
        {/* Scale ticks */}
        <div className="absolute inset-y-2 right-1 flex flex-col justify-between pointer-events-none">
          {[1, 2, 3, 4].map((t) => (
            <span key={t} className="w-1.5 h-px bg-white/25" />
          ))}
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-white tracking-tight">
            {formatNum(num)}
          </span>
          <span className="text-xs text-neutral-400 font-medium">{unit}</span>
        </div>
        <p className={`text-xs font-medium mt-1 ${statusColor}`}>{statusText}</p>
        <div className="mt-2.5 h-1.5 w-full rounded-full bg-neutral-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-cyan-400 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
};

/* 2. AIR QUALITY */
export const AirQualityVisual = ({ value, unit = "AQI" }) => {
  const isDict = value && typeof value === "object";
  const mainVal = isDict ? toNum(value.aqi ?? value.co2 ?? value.pm25) : toNum(value);
  const pct = mainVal === null ? 0 : clamp((mainVal / 300) * 100, 0, 100);

  let band = { label: "Awaiting", color: "text-neutral-400", bg: "bg-neutral-500/10 border-neutral-500/20" };
  if (mainVal !== null) {
    if (mainVal <= 50) band = { label: "Good", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" };
    else if (mainVal <= 100) band = { label: "Moderate", color: "text-amber-300", bg: "bg-amber-500/10 border-amber-500/20" };
    else if (mainVal <= 150) band = { label: "Sensitive", color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" };
    else if (mainVal <= 200) band = { label: "Unhealthy", color: "text-rose-400", bg: "bg-rose-500/10 border-rose-500/20" };
    else band = { label: "Hazardous", color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" };
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-white">{formatNum(mainVal, 0)}</span>
          <span className="text-xs text-neutral-400">{unit}</span>
        </div>
        <span className={`px-2 py-0.5 text-[11px] font-medium rounded-md border ${band.bg} ${band.color}`}>
          {band.label}
        </span>
      </div>

      {/* Segmented AQI bar */}
      <div className="relative pt-1">
        <div className="grid grid-cols-5 gap-1 h-2 rounded-full overflow-hidden">
          <div className="bg-emerald-500/70" />
          <div className="bg-amber-400/70" />
          <div className="bg-orange-500/70" />
          <div className="bg-rose-500/70" />
          <div className="bg-purple-500/70" />
        </div>
        {mainVal !== null && (
          <div
            className="absolute top-0 w-2.5 h-3.5 -ml-1.5 rounded-sm bg-white shadow ring-2 ring-neutral-950 transition-all duration-500"
            style={{ left: `${pct}%` }}
          />
        )}
      </div>

      {isDict && (
        <div className="grid grid-cols-3 gap-2 pt-1">
          {Object.entries(value).slice(0, 3).map(([k, v]) => (
            <div key={k} className="bg-neutral-950/50 border border-white/5 rounded-lg px-2 py-1">
              <p className="text-[10px] uppercase text-neutral-500">{k}</p>
              <p className="text-xs font-semibold text-neutral-200">{String(v)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* 3. PRESSURE (ARC GAUGE) */
export const PressureVisual = ({ value, unit = "hPa" }) => {
  const num = toNum(value);
  const min = unit?.toLowerCase() === "psi" ? 0 : unit?.toLowerCase() === "bar" ? 0 : 950;
  const max = unit?.toLowerCase() === "psi" ? 100 : unit?.toLowerCase() === "bar" ? 10 : 1050;
  const pct = num === null ? 0 : clamp(((num - min) / (max - min)) * 100, 0, 100);

  const radius = 38;
  const circumference = Math.PI * radius; // semi-circle
  const dashOffset = circumference - (pct / 100) * circumference;

  const zone = num === null
    ? "Awaiting"
    : pct < 30
    ? "Low Pressure"
    : pct > 75
    ? "High Pressure"
    : "Normal Range";

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="relative w-28 h-16 flex items-end justify-center shrink-0">
        <svg viewBox="0 0 100 56" className="w-full h-full overflow-visible">
          <path
            d="M 12 50 A 38 38 0 0 1 88 50"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 12 50 A 38 38 0 0 1 88 50"
            fill="none"
            stroke="#818cf8"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-700"
          />
        </svg>
        <span className="absolute bottom-0 text-[10px] text-neutral-400 font-mono">
          {Math.round(pct)}%
        </span>
      </div>

      <div className="flex-1 text-right">
        <div className="flex items-baseline justify-end gap-1.5">
          <span className="text-2xl font-bold text-white">{formatNum(num)}</span>
          <span className="text-xs text-neutral-400">{unit}</span>
        </div>
        <p className="text-xs text-indigo-400 font-medium mt-1">{zone}</p>
        <p className="text-[10px] text-neutral-500 mt-0.5">
          Range {min}–{max} {unit}
        </p>
      </div>
    </div>
  );
};

/* 4. TEMPERATURE */
export const TemperatureVisual = ({ value, unit = "°C" }) => {
  const num = toNum(value);
  const pct = num === null ? 0 : clamp(((num - -10) / 70) * 100, 0, 100);
  const zone = num === null
    ? "Awaiting"
    : num < 15
    ? "Cool"
    : num <= 28
    ? "Optimal"
    : num <= 36
    ? "Warm"
    : "Hot";

  const zoneColor = num === null
    ? "text-neutral-400"
    : num < 15
    ? "text-sky-400"
    : num <= 28
    ? "text-emerald-400"
    : num <= 36
    ? "text-amber-400"
    : "text-rose-400";

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-white">{formatNum(num)}</span>
          <span className="text-sm text-neutral-400">{unit}</span>
        </div>
        <span className={`text-xs font-medium ${zoneColor}`}>{zone}</span>
      </div>

      <div className="relative h-2 rounded-full bg-gradient-to-r from-sky-500 via-emerald-400 via-60% to-rose-500">
        {num !== null && (
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-neutral-950 shadow transition-all duration-500"
            style={{ left: `${pct}%` }}
          />
        )}
      </div>
      <div className="flex justify-between text-[10px] text-neutral-500 font-mono">
        <span>-10{unit}</span>
        <span>25{unit}</span>
        <span>60{unit}</span>
      </div>
    </div>
  );
};

/* 5. HUMIDITY */
export const HumidityVisual = ({ value, unit = "%RH" }) => {
  const num = toNum(value);
  const pct = num === null ? 0 : clamp(num, 0, 100);
  const status = num === null ? "Awaiting" : pct < 30 ? "Dry" : pct <= 65 ? "Comfort" : "Humid";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-white">{formatNum(num)}</span>
          <span className="text-xs text-neutral-400">{unit}</span>
        </div>
        <span className="px-2 py-0.5 text-[11px] rounded-md bg-sky-500/10 text-sky-400 border border-sky-500/20">
          {status}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-neutral-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

/* 6. POWER / ENERGY */
export const PowerVisual = ({ value, unit = "W" }) => {
  const isDict = value && typeof value === "object";
  const num = isDict ? toNum(value.power ?? value.watts ?? value.w) : toNum(value);
  const pct = num === null ? 0 : clamp((num / 2500) * 100, 0, 100);

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-white">{formatNum(num)}</span>
          <span className="text-xs text-neutral-400">{unit}</span>
        </div>
        <span className="text-[11px] text-amber-400 font-mono">
          {num !== null ? `${Math.round(pct)}% Load` : "--"}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-neutral-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      {isDict && (
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(value).slice(0, 3).map(([k, v]) => (
            <div key={k} className="bg-neutral-950/50 border border-white/5 rounded-lg px-2 py-1">
              <p className="text-[10px] uppercase text-neutral-500">{k}</p>
              <p className="text-xs font-semibold text-neutral-200">{String(v)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* 7. LIGHT / ILLUMINANCE */
export const LightVisual = ({ value, unit = "lux" }) => {
  const num = toNum(value);
  const pct = num === null ? 0 : clamp((num / 1500) * 100, 0, 100);
  const level = num === null ? "Awaiting" : num < 20 ? "Dark" : num < 150 ? "Dim" : num < 600 ? "Indoor" : "Bright";

  return (
    <div className="flex items-center gap-4">
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center border border-amber-400/20 bg-amber-500/10 shrink-0 transition-all"
        style={{ boxShadow: num ? `0 0 ${Math.round(pct * 0.25)}px rgba(251, 191, 36, 0.35)` : "none" }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-amber-400">
          <circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-white">{formatNum(num, 0)}</span>
            <span className="text-xs text-neutral-400">{unit}</span>
          </div>
          <span className="text-xs text-amber-400 font-medium">{level}</span>
        </div>
        <div className="mt-2.5 h-1.5 w-full rounded-full bg-neutral-800 overflow-hidden">
          <div className="h-full rounded-full bg-amber-400 transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
};

/* 8. MOTION / PRESENCE */
export const MotionVisual = ({ value }) => {
  const detected = Boolean(value && value !== "0" && value !== "false");
  const hasValue = value !== undefined && value !== null;

  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-3">
        <div className={`relative w-11 h-11 rounded-full flex items-center justify-center border ${
          !hasValue
            ? "border-neutral-700 bg-neutral-800/40 text-neutral-500"
            : detected
            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
            : "border-neutral-700 bg-neutral-900 text-neutral-400"
        }`}>
          {detected && (
            <span className="absolute inset-0 rounded-full border border-emerald-400/50 animate-ping" />
          )}
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
          </svg>
        </div>
        <div>
          <p className={`text-base font-semibold ${!hasValue ? "text-neutral-500" : detected ? "text-emerald-400" : "text-neutral-300"}`}>
            {!hasValue ? "Awaiting" : detected ? "Motion Detected" : "Area Clear"}
          </p>
          <p className="text-xs text-neutral-500">Real-time presence state</p>
        </div>
      </div>
    </div>
  );
};

/* 9. CONTACT / DOOR / LOCK */
export const ContactVisual = ({ value }) => {
  const isOpen = Boolean(value && value !== "0" && value !== "false");
  const hasValue = value !== undefined && value !== null;

  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-3">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${
          !hasValue
            ? "border-neutral-700 bg-neutral-800/40 text-neutral-500"
            : isOpen
            ? "border-rose-500/30 bg-rose-500/10 text-rose-400"
            : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
        }`}>
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {isOpen ? (
              <><rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 9.9-1" /></>
            ) : (
              <><rect width="18" height="11" x="3" y="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>
            )}
          </svg>
        </div>
        <div>
          <p className={`text-base font-semibold ${!hasValue ? "text-neutral-500" : isOpen ? "text-rose-400" : "text-emerald-400"}`}>
            {!hasValue ? "Awaiting" : isOpen ? "Open / Triggered" : "Closed / Secure"}
          </p>
          <p className="text-xs text-neutral-500">Contact sensor</p>
        </div>
      </div>
    </div>
  );
};

/* 10. BATTERY */
export const BatteryVisual = ({ value, unit = "%" }) => {
  const num = toNum(value);
  const pct = num === null ? 0 : clamp(num, 0, 100);
  const color = pct < 20 ? "bg-rose-500" : pct < 45 ? "bg-amber-400" : "bg-emerald-400";

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-white">{formatNum(num, 0)}</span>
          <span className="text-xs text-neutral-400">{unit}</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-12 h-6 rounded-md border border-white/20 p-0.5 flex items-center">
            <div className={`h-full rounded-sm ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
          </div>
          <div className="w-1 h-2.5 rounded-r-sm bg-white/30" />
        </div>
      </div>
      <p className="text-xs text-neutral-400">
        {num === null ? "Awaiting battery state" : pct < 20 ? "Low battery — recharge soon" : "Healthy charge level"}
      </p>
    </div>
  );
};

/* 11. FLOW / SPEED */
export const FlowVisual = ({ value, unit = "L/min" }) => {
  const num = toNum(value);
  const pct = num === null ? 0 : clamp((num / 60) * 100, 0, 100);

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-white">{formatNum(num)}</span>
          <span className="text-xs text-neutral-400">{unit}</span>
        </div>
        <span className="text-xs text-cyan-400 font-medium">
          {num === null ? "Awaiting" : num > 0 ? "Active Flow" : "Idle"}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-neutral-800 overflow-hidden">
        <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-teal-400 transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

/* 12. SOUND / NOISE */
export const SoundVisual = ({ value, unit = "dB" }) => {
  const num = toNum(value);
  const pct = num === null ? 0 : clamp(((num - 20) / 100) * 100, 0, 100);
  const bars = 10;
  const activeBars = Math.round((pct / 100) * bars);

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-white">{formatNum(num)}</span>
          <span className="text-xs text-neutral-400">{unit}</span>
        </div>
        <span className="text-xs text-violet-400 font-medium">
          {num === null ? "Awaiting" : num < 45 ? "Quiet" : num < 75 ? "Moderate" : "Loud"}
        </span>
      </div>
      <div className="flex items-end gap-1.5 h-8">
        {Array.from({ length: bars }).map((_, idx) => {
          const active = idx < activeBars;
          const barColor = idx > 7 ? "bg-rose-400" : idx > 5 ? "bg-amber-400" : "bg-violet-400";
          return (
            <div
              key={idx}
              className={`flex-1 rounded-sm transition-all duration-300 ${active ? barColor : "bg-neutral-800"}`}
              style={{ height: `${30 + idx * 7}%` }}
            />
          );
        })}
      </div>
    </div>
  );
};

/* 13. SOIL / PH */
export const SoilVisual = ({ value, unit = "%" }) => {
  const num = toNum(value);
  const isPh = unit?.toLowerCase() === "ph";
  const pct = num === null ? 0 : isPh ? clamp((num / 14) * 100, 0, 100) : clamp(num, 0, 100);

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-bold text-white">{formatNum(num)}</span>
          <span className="text-xs text-neutral-400">{unit}</span>
        </div>
        <span className="text-xs text-lime-400 font-medium">
          {num === null ? "Awaiting" : isPh ? (num < 6 ? "Acidic" : num > 7.5 ? "Alkaline" : "Neutral") : pct < 30 ? "Dry Soil" : "Optimal"}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-neutral-800 overflow-hidden">
        <div className="h-full rounded-full bg-gradient-to-r from-amber-500 via-lime-400 to-emerald-500 transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

/* 14. LOCATION / GPS */
export const LocationVisual = ({ value }) => {
  const isObj = value && typeof value === "object";
  return (
    <div className="space-y-2">
      {isObj ? (
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(value).slice(0, 4).map(([k, v]) => (
            <div key={k} className="bg-neutral-950/60 border border-white/5 rounded-lg px-2.5 py-1.5">
              <p className="text-[10px] uppercase text-neutral-500">{k}</p>
              <p className="text-xs font-mono text-sky-300 truncate">{String(v)}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-neutral-950/60 border border-white/5 rounded-lg px-3 py-2.5 font-mono text-xs text-sky-300 truncate">
          {value ? String(value) : "Awaiting coordinates..."}
        </div>
      )}
    </div>
  );
};

/* 15. ACTUATOR SWITCH (BOOL) */
export const ActuatorSwitchVisual = ({ value, onCommand, disabled }) => {
  const isOn = Boolean(value);

  return (
    <div className="flex items-center justify-between py-2">
      <div>
        <p className={`text-base font-semibold ${isOn ? "text-emerald-400" : "text-neutral-400"}`}>
          {isOn ? "Active / On" : "Standby / Off"}
        </p>
        <p className="text-xs text-neutral-500">Click switch to toggle</p>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onCommand && onCommand(!isOn)}
        aria-label="Toggle actuator"
        className={`relative w-14 h-8 rounded-full transition-all duration-300 border ${
          disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"
        } ${
          isOn
            ? "bg-emerald-500/20 border-emerald-500/50 shadow-[0_0_14px_rgba(16,185,129,0.25)]"
            : "bg-neutral-800 border-neutral-700"
        }`}
      >
        <span
          className={`absolute top-1 left-1 w-5.5 h-5.5 rounded-full transition-transform duration-300 ${
            isOn ? "translate-x-6 bg-emerald-400" : "translate-x-0 bg-neutral-400"
          }`}
        />
      </button>
    </div>
  );
};

/* 16. ACTUATOR SLIDER (INT / FLOAT) */
export const ActuatorSliderVisual = ({ value, unit = "%", onCommand, disabled }) => {
  const num = toNum(value, 0);
  const pct = clamp(num, 0, 100);

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-white">{formatNum(num, 0)}</span>
          <span className="text-xs text-neutral-400">{unit}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onCommand && onCommand(clamp(num - 10, 0, 100))}
            className="w-7 h-7 rounded-md bg-neutral-800 hover:bg-neutral-700 border border-white/10 text-xs font-bold text-white disabled:opacity-40"
          >
            -
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onCommand && onCommand(clamp(num + 10, 0, 100))}
            className="w-7 h-7 rounded-md bg-neutral-800 hover:bg-neutral-700 border border-white/10 text-xs font-bold text-white disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={pct}
        disabled={disabled}
        onChange={(e) => onCommand && onCommand(Number(e.target.value))}
        className="w-full accent-emerald-400 cursor-pointer disabled:opacity-40"
      />
    </div>
  );
};

/* 16b. RGB HYBRID LIGHT (CURRENT COLOR + COLOR SELECTION) */
const RGB_PRESETS = [
  { label: "Emerald", hex: "#10b981" },
  { label: "Cyan", hex: "#06b6d4" },
  { label: "Indigo", hex: "#6366f1" },
  { label: "Violet", hex: "#8b5cf6" },
  { label: "Rose", hex: "#f43f5e" },
  { label: "Amber", hex: "#f59e0b" },
  { label: "Warm White", hex: "#fde68a" },
  { label: "Off", hex: "#000000" },
];

const parseRgbHex = (value) => {
  if (typeof value === "string" && /^#?[0-9a-fA-F]{6}$/.test(value.trim())) {
    const clean = value.trim().startsWith("#") ? value.trim() : `#${value.trim()}`;
    const r = parseInt(clean.slice(1, 3), 16);
    const g = parseInt(clean.slice(3, 5), 16);
    const b = parseInt(clean.slice(5, 7), 16);
    return { hex: clean.toLowerCase(), r, g, b };
  }
  if (Array.isArray(value) && value.length === 3) {
    const [r, g, b] = value.map((n) => clamp(Math.round(Number(n) || 0), 0, 255));
    const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
    return { hex, r, g, b };
  }
  if (value && typeof value === "object") {
    const r = clamp(Math.round(Number(value.r ?? value.x ?? 0) || 0), 0, 255);
    const g = clamp(Math.round(Number(value.g ?? value.y ?? 0) || 0), 0, 255);
    const b = clamp(Math.round(Number(value.b ?? value.z ?? 0) || 0), 0, 255);
    const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
    return { hex, r, g, b };
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    const intVal = clamp(Math.round(value), 0, 0xffffff);
    const r = (intVal >> 16) & 255;
    const g = (intVal >> 8) & 255;
    const b = intVal & 255;
    const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
    return { hex, r, g, b };
  }
  return { hex: "#10b981", r: 16, g: 185, b: 129 };
};

const formatRgbPayload = (hex, dataType) => {
  const clean = hex.startsWith("#") ? hex : `#${hex}`;
  const r = parseInt(clean.slice(1, 3), 16);
  const g = parseInt(clean.slice(3, 5), 16);
  const b = parseInt(clean.slice(5, 7), 16);

  if (dataType === 3) return [r, g, b]; // VECTOR3
  if (dataType === 5) return { r, g, b }; // DICT
  if (dataType === 0) return (r << 16) | (g << 8) | b; // INT
  return clean.toLowerCase(); // STRING (default)
};

export const RgbVisual = ({ value, dataType, onCommand, disabled }) => {
  const hasValue = value !== undefined && value !== null;
  const { hex, r, g, b } = parseRgbHex(hasValue ? value : "#10b981");
  const isOff = hex === "#000000";

  const emitColor = (nextHex) => {
    if (!onCommand || disabled) return;
    onCommand(formatRgbPayload(nextHex, dataType));
  };

  return (
    <div className="space-y-3">
      {/* Current Color Display + Color Picker */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-lg border border-white/15 shrink-0 transition-all duration-300"
            style={{
              backgroundColor: hex,
              boxShadow: isOff ? "none" : `0 0 18px ${hex}55`,
            }}
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white font-mono uppercase">
              {hasValue ? (isOff ? "Off" : hex) : "Awaiting"}
            </p>
            <p className="text-[11px] text-neutral-500 font-mono truncate">
              RGB({r}, {g}, {b})
            </p>
          </div>
        </div>

        <label
          className={`relative h-8 px-2.5 rounded-lg border border-white/10 bg-neutral-800/80 hover:bg-neutral-800 text-xs font-medium text-neutral-200 flex items-center gap-1.5 shrink-0 transition-colors ${
            disabled || !onCommand ? "opacity-40 cursor-not-allowed" : "cursor-pointer"
          }`}
        >
          <span
            className="w-3 h-3 rounded-full border border-white/20"
            style={{ backgroundColor: hex }}
          />
          Pick Color
          <input
            type="color"
            value={hex}
            disabled={disabled || !onCommand}
            onChange={(e) => emitColor(e.target.value)}
            className="sr-only"
          />
        </label>
      </div>

      {/* Color Selection Swatches */}
      <div className="flex items-center justify-between gap-1.5 pt-0.5">
        {RGB_PRESETS.map((preset) => {
          const isSelected = hex === preset.hex;
          return (
            <button
              key={preset.hex}
              type="button"
              title={preset.label}
              disabled={disabled || !onCommand}
              onClick={() => emitColor(preset.hex)}
              className={`w-6 h-6 rounded-md border transition-transform ${
                disabled || !onCommand ? "opacity-40 cursor-not-allowed" : "cursor-pointer hover:scale-110"
              } ${
                isSelected
                  ? "border-white ring-2 ring-white/25 scale-105"
                  : "border-white/15"
              }`}
              style={{ backgroundColor: preset.hex }}
            />
          );
        })}
      </div>
    </div>
  );
};

/* 17. VECTOR3 (X, Y, Z) */
export const Vector3Visual = ({ value, unit = "" }) => {
  let x = null, y = null, z = null;
  if (Array.isArray(value) && value.length === 3) {
    [x, y, z] = value;
  } else if (value && typeof value === "object") {
    x = value.x;
    y = value.y;
    z = value.z;
  }

  const axes = [
    { label: "X", val: toNum(x), color: "bg-rose-400" },
    { label: "Y", val: toNum(y), color: "bg-emerald-400" },
    { label: "Z", val: toNum(z), color: "bg-sky-400" },
  ];

  return (
    <div className="space-y-2">
      {axes.map((ax) => {
        const pct = ax.val === null ? 0 : clamp((Math.abs(ax.val) / 15) * 100, 4, 100);
        return (
          <div key={ax.label} className="flex items-center gap-2.5 text-xs">
            <span className="w-4 font-bold text-neutral-400">{ax.label}</span>
            <div className="flex-1 h-1.5 rounded-full bg-neutral-800 overflow-hidden">
              <div className={`h-full rounded-full ${ax.color} transition-all duration-300`} style={{ width: `${pct}%` }} />
            </div>
            <span className="w-16 text-right font-mono text-neutral-200">
              {formatNum(ax.val, 2)} {unit}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/* 18. STRING STATUS */
export const StringStatusVisual = ({ value }) => (
  <div className="bg-neutral-950/70 border border-white/5 rounded-lg p-3 font-mono text-xs text-emerald-300 break-words">
    {value !== undefined && value !== null ? String(value) : "Awaiting status message..."}
  </div>
);

/* 19. DICT TELEMETRY */
export const DictTelemetryVisual = ({ value }) => {
  const entries = value && typeof value === "object" ? Object.entries(value) : [];
  if (entries.length === 0) {
    return (
      <div className="text-xs text-neutral-500 py-3 text-center border border-dashed border-neutral-800 rounded-lg">
        Awaiting telemetry object...
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      {entries.slice(0, 6).map(([k, v]) => (
        <div key={k} className="bg-neutral-950/60 border border-white/5 rounded-lg px-2.5 py-1.5">
          <p className="text-[10px] uppercase text-neutral-500 truncate">{k}</p>
          <p className="text-xs font-semibold text-white truncate">{String(v)}</p>
        </div>
      ))}
    </div>
  );
};

/* 20. GENERIC NUMERIC SENSOR WITH SPARKLINE */
export const GenericSensorVisual = ({ value, unit = "", history = [] }) => {
  const num = toNum(value);
  const pts = history.length > 1 ? history : num !== null ? [num, num] : [];

  let polyline = "";
  if (pts.length > 1) {
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const span = max - min || 1;
    polyline = pts
      .map((p, i) => {
        const x = (i / (pts.length - 1)) * 120;
        const y = 28 - ((p - min) / span) * 24;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }

  return (
    <div className="flex items-end justify-between gap-3">
      <div className="flex items-baseline gap-1.5">
        <span className="text-3xl font-bold text-white">{formatNum(num)}</span>
        <span className="text-xs text-neutral-400">{unit}</span>
      </div>
      {polyline && (
        <svg viewBox="0 0 120 32" className="w-28 h-8 overflow-visible shrink-0">
          <polyline
            fill="none"
            stroke="#10b981"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyline}
          />
        </svg>
      )}
    </div>
  );
};
