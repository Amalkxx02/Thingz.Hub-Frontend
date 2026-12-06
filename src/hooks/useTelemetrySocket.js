import { useEffect, useRef, useState, useCallback } from "react";
import { getWsBaseUrl } from "../services/apiClient";
import { emitBackendError } from "../utils/errorBus";

/**
 * Connects to ThingzHub's `/api/v1/websocket/client` WebSocket to stream
 * live device online status, per-thing telemetry values, and send actuator commands.
 */
export function useTelemetrySocket({ enabled = true } = {}) {
  const wsRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const lastWsErrorAtRef = useRef(0);

  const [wsStatus, setWsStatus] = useState("disconnected"); // connected | connecting | disconnected
  const [onlineDevices, setOnlineDevices] = useState({});
  const [telemetry, setTelemetry] = useState({});
  const [history, setHistory] = useState({});
  const [lastUpdatedAt, setLastUpdatedAt] = useState({});

  const connect = useCallback(() => {
    const token = localStorage.getItem("access_token");
    if (!enabled || !token) {
      setWsStatus("disconnected");
      return;
    }

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      return;
    }

    setWsStatus("connecting");
    const wsUrl = `${getWsBaseUrl()}/websocket/client?token=${encodeURIComponent(token)}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setWsStatus("connected");
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.event === "connected") {
          const map = {};
          (msg.online_devices || []).forEach((id) => {
            map[String(id)] = true;
          });
          setOnlineDevices(map);
        } else if (msg.event === "device_status") {
          setOnlineDevices((prev) => ({
            ...prev,
            [String(msg.device_id)]: Boolean(msg.online),
          }));
        } else if (msg.event === "error") {
          emitBackendError({
            status: "WS",
            title: "Realtime Error",
            message: msg.message || msg.detail || "WebSocket error received from server.",
            endpoint: "/websocket/client",
          });
        } else if (msg.event === "telemetry" && msg.data) {
          const now = Date.now();
          setTelemetry((prev) => ({ ...prev, ...msg.data }));
          setLastUpdatedAt((prev) => {
            const next = { ...prev };
            Object.keys(msg.data).forEach((k) => {
              next[k] = now;
            });
            return next;
          });
          setHistory((prev) => {
            const next = { ...prev };
            Object.entries(msg.data).forEach(([k, val]) => {
              if (typeof val === "number" && Number.isFinite(val)) {
                const arr = next[k] ? [...next[k], val] : [val];
                next[k] = arr.slice(-16);
              }
            });
            return next;
          });
        }
      } catch {
        // Ignore malformed frames
      }
    };

    ws.onclose = () => {
      setWsStatus("disconnected");
      if (enabled) {
        reconnectTimerRef.current = setTimeout(connect, 4000);
      }
    };

    ws.onerror = () => {
      const now = Date.now();
      if (enabled && now - lastWsErrorAtRef.current > 30000) {
        lastWsErrorAtRef.current = now;
        emitBackendError({
          status: "WS",
          title: "Realtime Disconnected",
          message: "Unable to connect to the live telemetry WebSocket.",
          endpoint: "/websocket/client",
        });
      }
      ws.close();
    };
  }, [enabled]);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
      }
    };
  }, [connect]);

  const sendCommand = useCallback((thingId, value) => {
    const ws = wsRef.current;
    // Optimistically update local telemetry state
    setTelemetry((prev) => ({ ...prev, [String(thingId)]: value }));
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ thing_id: String(thingId), value }));
      return true;
    }
    return false;
  }, []);

  return {
    wsStatus,
    onlineDevices,
    telemetry,
    history,
    lastUpdatedAt,
    sendCommand,
  };
}
