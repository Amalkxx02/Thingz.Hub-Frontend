import React, { useState, useEffect, useCallback } from "react";
import { SectionHeader } from "./SectionHeader";
import { apiDevice } from "../../services/deviceService";
import { thingService } from "../../services/thingService";
import { useTelemetrySocket } from "../../hooks/useTelemetrySocket";
import {
  autoRegisterThings,
  setCardTypeOverride,
  getDemoShowcaseData,
  THING_TYPE,
} from "../../utils/cardRegistry";
import { DynamicThingCard } from "./Cards/DynamicThingCard";

const HomeManager = () => {
  const [cards, setCards] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [selectedDevice, setSelectedDevice] = useState("all");
  const [previewAll, setPreviewAll] = useState(false);
  const [autoRegNotice, setAutoRegNotice] = useState(null);
  const [demoTelemetry, setDemoTelemetry] = useState({});

  const {
    wsStatus,
    onlineDevices,
    telemetry,
    history,
    lastUpdatedAt,
    sendCommand,
  } = useTelemetrySocket({ enabled: !previewAll });

  const syncSensorsAndRegister = useCallback(async () => {
    setLoading(true);
    try {
      const [devicesData, thingsData] = await Promise.all([
        apiDevice.getDevices().catch(() => []),
        thingService.getThings().catch(() => []),
      ]);

      const safeDevices = Array.isArray(devicesData) ? devicesData : [];
      const safeThings = Array.isArray(thingsData) ? thingsData : [];

      setDevices(safeDevices);
      localStorage.setItem("devices", JSON.stringify(safeDevices));
      localStorage.setItem("things", JSON.stringify(safeThings));

      const { cards: registeredCards, newlyRegisteredCount } = autoRegisterThings(
        safeThings,
        safeDevices
      );
      setCards(registeredCards);

      if (newlyRegisteredCount > 0) {
        setAutoRegNotice(
          `Auto-registered ${newlyRegisteredCount} new sensor${newlyRegisteredCount > 1 ? "s" : ""} as dynamic cards.`
        );
      } else {
        setAutoRegNotice(null);
      }
    } catch (err) {
      console.error("Failed to sync sensors:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    syncSensorsAndRegister();
  }, [syncSensorsAndRegister]);

  useEffect(() => {
    if (!previewAll) return;
    const { demoTelemetry: initial } = getDemoShowcaseData();
    setDemoTelemetry(initial);

    const interval = setInterval(() => {
      setDemoTelemetry((prev) => ({
        ...prev,
        "demo-water": Number((65 + Math.sin(Date.now() / 3000) * 18).toFixed(1)),
        "demo-aqi": Math.round(35 + Math.abs(Math.sin(Date.now() / 4000)) * 45),
        "demo-pressure": Number((1012 + Math.cos(Date.now() / 5000) * 8).toFixed(1)),
        "demo-temp": Number((24 + Math.sin(Date.now() / 4500) * 3.5).toFixed(1)),
        "demo-humid": Number((54 + Math.cos(Date.now() / 3800) * 7).toFixed(1)),
        "demo-power": Number((410 + Math.random() * 65).toFixed(1)),
        "demo-flow": Number((12 + Math.random() * 6).toFixed(1)),
        "demo-sound": Number((42 + Math.random() * 18).toFixed(1)),
      }));
    }, 2500);

    return () => clearInterval(interval);
  }, [previewAll]);

  const handleCardTypeChange = (thingId, newType) => {
    setCardTypeOverride(thingId, newType);
    if (previewAll) return;
    setCards((prev) =>
      prev.map((c) => (c.id === thingId ? { ...c, cardType: newType } : c))
    );
  };

  const handleToggleActive = async (thingId) => {
    if (previewAll) return;
    try {
      const res = await thingService.toggleThing(thingId);
      setCards((prev) =>
        prev.map((c) =>
          c.id === thingId ? { ...c, is_active: res.is_active } : c
        )
      );
    } catch (err) {
      console.error("Failed to toggle thing status:", err);
    }
  };

  const handleCommand = (thingId, value) => {
    if (previewAll) {
      setDemoTelemetry((prev) => ({ ...prev, [thingId]: value }));
      return;
    }
    sendCommand(thingId, value);
  };

  const { demoDevices, demoThings } = getDemoShowcaseData();
  const activeCards = previewAll
    ? autoRegisterThings(demoThings, demoDevices).cards
    : cards;

  const filteredCards = activeCards.filter((c) => {
    if (filter === "sensors" && c.thing_type !== THING_TYPE.SENSOR) return false;
    if (
      filter === "actuators" &&
      c.thing_type !== THING_TYPE.ACTUATOR &&
      c.thing_type !== THING_TYPE.HYBRID
    ) {
      return false;
    }
    if (!previewAll && selectedDevice !== "all" && String(c.device_id) !== selectedDevice) {
      return false;
    }
    return true;
  });

  const wsLabel = previewAll
    ? "Demo Preview"
    : wsStatus === "connected"
    ? "Live Connected"
    : wsStatus === "connecting"
    ? "Connecting..."
    : "Standby";

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Overview"
        subtitle="Live telemetry & auto-registered sensor cards"
        count={filteredCards.length}
        actionText={loading ? "Syncing..." : "Sync Sensors"}
        actionIcon="refresh"
        onAction={syncSensorsAndRegister}
        rightSlot={
          <>
            <span
              className={`h-8 px-2.5 text-xs font-medium rounded-lg border flex items-center gap-1.5 ${
                previewAll
                  ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300"
                  : wsStatus === "connected"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "border-slate-200 dark:border-white/10 bg-white dark:bg-neutral-900/80 text-slate-600 dark:text-neutral-400"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  previewAll
                    ? "bg-indigo-400 animate-pulse"
                    : wsStatus === "connected"
                    ? "bg-emerald-400"
                    : "bg-neutral-500"
                }`}
              />
              {wsLabel}
            </span>

            <button
              type="button"
              onClick={() => setPreviewAll((p) => !p)}
              className={`h-8 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                previewAll
                  ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                  : "bg-white dark:bg-neutral-900/80 border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-white/20"
              }`}
            >
              {previewAll ? "Exit Card Showcase" : "Preview All Cards"}
            </button>
          </>
        }
      />

      {autoRegNotice && !previewAll && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>{autoRegNotice}</span>
          <button
            type="button"
            onClick={() => setAutoRegNotice(null)}
            className="text-emerald-600 dark:text-emerald-400 hover:text-slate-900 dark:hover:text-white ml-4 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {(activeCards.length > 0 || devices.length > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-neutral-900/70 border border-slate-200 dark:border-white/5 p-1 rounded-lg">
            {[
              { id: "all", label: "All" },
              { id: "sensors", label: "Sensors" },
              { id: "actuators", label: "Actuators" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1 text-xs rounded-md transition-colors cursor-pointer ${
                  filter === tab.id
                    ? "bg-white dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-medium shadow-xs dark:shadow-none"
                    : "text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {!previewAll && devices.length > 0 && (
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
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredCards.length === 0 ? (
          <div className="col-span-full h-56 flex flex-col items-center justify-center border border-dashed border-slate-300 dark:border-neutral-800 rounded-xl px-4 text-center">
            <div className="mb-3 text-slate-400 dark:text-neutral-700">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-neutral-400">
              {loading ? "Fetching & auto-registering sensors..." : "No telemetry cards registered"}
            </p>
            <p className="text-xs text-slate-500 dark:text-neutral-500 mt-1 max-w-md">
              Sensors fetched from your devices are automatically registered here with dynamic UI cards.
            </p>
            {!loading && (
              <button
                type="button"
                onClick={() => setPreviewAll(true)}
                className="mt-4 h-8 px-3.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-medium text-emerald-700 dark:text-emerald-300 transition-colors cursor-pointer"
              >
                Preview All 20 Card Types
              </button>
            )}
          </div>
        ) : (
          filteredCards.map((card) => (
            <DynamicThingCard
              key={card.id}
              card={card}
              value={previewAll ? demoTelemetry[card.id] : telemetry[card.id]}
              history={previewAll ? [] : history[card.id] || []}
              isDeviceOnline={previewAll ? true : Boolean(onlineDevices[String(card.device_id)])}
              lastUpdated={previewAll ? Date.now() : lastUpdatedAt[card.id]}
              onCommand={handleCommand}
              onChangeCardType={previewAll ? undefined : handleCardTypeChange}
              onToggleActive={previewAll ? undefined : handleToggleActive}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default HomeManager;
