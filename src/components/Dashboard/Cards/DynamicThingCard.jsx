import React, { useState } from "react";
import { CARD_TYPE_META, THING_TYPE } from "../../../utils/cardRegistry";
import {
  WaterLevelVisual,
  AirQualityVisual,
  PressureVisual,
  TemperatureVisual,
  HumidityVisual,
  PowerVisual,
  LightVisual,
  MotionVisual,
  ContactVisual,
  BatteryVisual,
  FlowVisual,
  SoundVisual,
  SoilVisual,
  LocationVisual,
  ActuatorSwitchVisual,
  ActuatorSliderVisual,
  RgbVisual,
  Vector3Visual,
  StringStatusVisual,
  DictTelemetryVisual,
  GenericSensorVisual,
} from "./TelemetryWidgets";

const VISUAL_MAP = {
  water_level: WaterLevelVisual,
  air_quality: AirQualityVisual,
  pressure: PressureVisual,
  temperature: TemperatureVisual,
  humidity: HumidityVisual,
  power: PowerVisual,
  light: LightVisual,
  motion: MotionVisual,
  contact: ContactVisual,
  battery: BatteryVisual,
  flow: FlowVisual,
  sound: SoundVisual,
  soil: SoilVisual,
  location: LocationVisual,
  actuator_switch: ActuatorSwitchVisual,
  actuator_slider: ActuatorSliderVisual,
  rgb: RgbVisual,
  vector3: Vector3Visual,
  string_status: StringStatusVisual,
  dict_telemetry: DictTelemetryVisual,
  generic_sensor: GenericSensorVisual,
};

const ACCENT_BADGE = {
  cyan: "text-cyan-700 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  emerald: "text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  indigo: "text-indigo-700 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  amber: "text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
  sky: "text-sky-700 dark:text-sky-400 bg-sky-500/10 border-sky-500/20",
  yellow: "text-yellow-700 dark:text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
  rose: "text-rose-700 dark:text-rose-400 bg-rose-500/10 border-rose-500/20",
  violet: "text-violet-700 dark:text-violet-400 bg-violet-500/10 border-violet-500/20",
  lime: "text-lime-700 dark:text-lime-400 bg-lime-500/10 border-lime-500/20",
  slate: "text-slate-700 dark:text-slate-300 bg-slate-500/10 border-slate-500/20",
};

const SIZE_CLASSES = {
  square: "aspect-square", // 1:1 square
  rect: "min-h-[220px]", // standard card rectangle
  wide: "md:col-span-2 min-h-[200px]", // spans 2 columns in a grid
  tall: "row-span-2 min-h-[340px]", // spans 2 rows in a grid
  compact: "p-3.5 min-h-[160px]", // tighter padding & height
};

export const DynamicThingCard = ({
  card,
  value,
  history = [],
  isDeviceOnline = false,
  lastUpdated,
  onCommand,
  onChangeCardType,
  onToggleActive,
}) => {
  const [showConfig, setShowConfig] = useState(false);

  const meta = CARD_TYPE_META[card.cardType] || CARD_TYPE_META.generic_sensor;
  const VisualComponent = VISUAL_MAP[card.cardType] || GenericSensorVisual;
  const badgeClass = ACCENT_BADGE[meta.accent] || ACCENT_BADGE.emerald;

  const isControllable =
    card.thing_type === THING_TYPE.ACTUATOR || card.thing_type === THING_TYPE.HYBRID;
  const isDisabled = !card.is_active || card.deviceRevoked;

  const dotClass = card.deviceRevoked
    ? "bg-rose-400"
    : !card.is_active
    ? "bg-neutral-600"
    : isDeviceOnline
    ? "bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.6)]"
    : "bg-amber-400/70";

  return (
    <div
      className={`flex flex-col justify-between p-5 bg-white/90 dark:bg-neutral-900/65 border rounded-xl shadow-xs dark:shadow-none backdrop-blur-sm transition-all duration-200 hover:bg-white dark:hover:bg-neutral-900/85 ${
        card.is_active ? "border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/15" : "border-slate-200 dark:border-white/5 opacity-65"
      }`}
    >
      {/* Header */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className={`shrink-0 h-2 w-2 rounded-full ${dotClass}`} />
              <h4
                className="font-semibold text-[15px] text-slate-900 dark:text-white truncate"
                title={card.displayName}
              >
                {card.displayName}
              </h4>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-neutral-500 truncate mt-0.5 pl-4">
              {card.deviceName} · {card.slug}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className={`px-2 py-0.5 text-[10px] font-medium rounded-md border ${badgeClass}`}>
              {meta.label}
            </span>
            {onChangeCardType && (
              <button
                type="button"
                onClick={() => setShowConfig((s) => !s)}
                title="Configure card type"
                className="p-1 rounded-md text-slate-400 dark:text-neutral-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Optional Quick Config Drawer */}
        {showConfig && (
          <div className="mb-3 p-2.5 rounded-lg bg-slate-50 dark:bg-neutral-950/80 border border-slate-200 dark:border-white/10 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                Card UI Type
              </label>
              <select
                value={card.cardType}
                onChange={(e) => {
                  onChangeCardType(card.id, e.target.value);
                  setShowConfig(false);
                }}
                className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-white/10 rounded px-2 py-1 text-xs text-slate-900 dark:text-white outline-none"
              >
                {Object.values(CARD_TYPE_META).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            {onToggleActive && (
              <button
                type="button"
                onClick={() => {
                  onToggleActive(card.id);
                  setShowConfig(false);
                }}
                className="w-full py-1 rounded bg-slate-200/70 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-[11px] text-slate-700 dark:text-neutral-300 transition-colors"
              >
                {card.is_active ? "Disable Sensor Card" : "Enable Sensor Card"}
              </button>
            )}
          </div>
        )}

        <div className="h-px bg-slate-200/80 dark:bg-white/5 mb-4" />

        {/* Dynamic Visualizer */}
        <div className="min-h-[82px] flex flex-col justify-center">
          <VisualComponent
            value={value}
            unit={card.displayUnit}
            dataType={card.data_type}
            history={history}
            disabled={isDisabled}
            onCommand={
              isControllable && onCommand
                ? (newVal) => onCommand(card.id, newVal)
                : undefined
            }
          />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-2.5 border-t border-slate-200/80 dark:border-white/5 flex items-center justify-between text-[10px] text-slate-500 dark:text-neutral-500 font-mono">
        <span className="truncate">
          addr:{card.hardware_address || "0"}
          {card.isNewlyRegistered && (
            <span className="ml-2 text-emerald-600 dark:text-emerald-400">· Auto-Registered</span>
          )}
        </span>
        <span className="shrink-0">
          {lastUpdated
            ? new Date(lastUpdated).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })
            : isDeviceOnline
            ? "Live ready"
            : "Standby"}
        </span>
      </div>
    </div>
  );
};
