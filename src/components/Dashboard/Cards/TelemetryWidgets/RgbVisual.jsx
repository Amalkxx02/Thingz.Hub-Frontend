import React from "react";
import { clamp } from "./utils";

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
            className="w-10 h-10 rounded-lg border border-slate-300 dark:border-white/15 shrink-0 transition-all duration-300"
            style={{
              backgroundColor: hex,
              boxShadow: isOff ? "none" : `0 0 18px ${hex}55`,
            }}
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 dark:text-white font-mono uppercase">
              {hasValue ? (isOff ? "Off" : hex) : "Awaiting"}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-neutral-500 font-mono truncate">
              RGB({r}, {g}, {b})
            </p>
          </div>
        </div>

        <label
          className={`relative h-8 px-2.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100 hover:bg-slate-200 dark:bg-neutral-800/80 dark:hover:bg-neutral-800 text-xs font-medium text-slate-700 dark:text-neutral-200 flex items-center gap-1.5 shrink-0 transition-colors ${
            disabled || !onCommand ? "opacity-40 cursor-not-allowed" : "cursor-pointer"
          }`}
        >
          <span
            className="w-3 h-3 rounded-full border border-slate-300 dark:border-white/20"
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
                  ? "border-slate-900 dark:border-white ring-2 ring-slate-900/25 dark:ring-white/25 scale-105"
                  : "border-slate-300 dark:border-white/15"
              }`}
              style={{ backgroundColor: preset.hex }}
            />
          );
        })}
      </div>
    </div>
  );
};

export default RgbVisual;
