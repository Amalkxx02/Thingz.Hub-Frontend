import React, { useState, useEffect, useCallback } from "react";
import { SectionHeader } from "../SectionHeader";
import { thingService } from "../../../services/thingService";
import { apiDevice } from "../../../services/deviceService";
import { useTelemetrySocket } from "../../../hooks/useTelemetrySocket";
import { autoRegisterThings, setCardTypeOverride } from "../../../utils/cardRegistry";
import { DynamicThingCard } from "../Cards/DynamicThingCard";

const ThingsManager = () => {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const { onlineDevices, telemetry, history, lastUpdatedAt, sendCommand } =
    useTelemetrySocket();

  const loadThings = useCallback(async () => {
    setLoading(true);
    try {
      const [thingsData, devicesData] = await Promise.all([
        thingService.getThings().catch(() => []),
        apiDevice.getDevices().catch(() => []),
      ]);

      const safeThings = Array.isArray(thingsData) ? thingsData : [];
      const safeDevices = Array.isArray(devicesData) ? devicesData : [];

      localStorage.setItem("things", JSON.stringify(safeThings));
      localStorage.setItem("devices", JSON.stringify(safeDevices));

      const { cards: registered } = autoRegisterThings(safeThings, safeDevices);
      setCards(registered);
    } catch (error) {
      console.error("Failed to fetch user things", error);
      setCards([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadThings();
  }, [loadThings]);

  const handleCardTypeChange = (thingId, newType) => {
    setCardTypeOverride(thingId, newType);
    setCards((prev) =>
      prev.map((c) => (c.id === thingId ? { ...c, cardType: newType } : c))
    );
  };

  const handleToggleActive = async (thingId) => {
    try {
      const res = await thingService.toggleThing(thingId);
      setCards((prev) =>
        prev.map((c) =>
          c.id === thingId ? { ...c, is_active: res.is_active } : c
        )
      );
    } catch (err) {
      console.error("Failed to toggle thing:", err);
    }
  };

  const filtered = cards.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.displayName.toLowerCase().includes(q) ||
      c.slug.toLowerCase().includes(q) ||
      c.deviceName.toLowerCase().includes(q) ||
      c.cardType.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Things"
        subtitle="All auto-registered sensors & actuators"
        count={filtered.length}
        actionText={loading ? "Syncing..." : "Sync Things"}
        actionIcon="refresh"
        onAction={loadThings}
        rightSlot={
          cards.length > 0 ? (
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by name, slug, type..."
              className="h-8 bg-white dark:bg-neutral-900/80 border border-slate-200 dark:border-white/10 rounded-lg px-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-neutral-500 outline-none focus:border-emerald-500/40"
            />
          ) : null
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-full h-56 flex flex-col items-center justify-center border border-dashed border-slate-300 dark:border-neutral-800 rounded-xl px-4 text-center">
            <div className="mb-3 text-slate-400 dark:text-neutral-700">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-neutral-400">
              {loading ? "Fetching & auto-registering things..." : "No things found"}
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Register devices and stream sensors to auto-register things here
            </p>
          </div>
        ) : (
          filtered.map((card) => (
            <DynamicThingCard
              key={card.id}
              card={card}
              value={telemetry[card.id]}
              history={history[card.id] || []}
              isDeviceOnline={Boolean(onlineDevices[String(card.device_id)])}
              lastUpdated={lastUpdatedAt[card.id]}
              onCommand={sendCommand}
              onChangeCardType={handleCardTypeChange}
              onToggleActive={handleToggleActive}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default ThingsManager;
