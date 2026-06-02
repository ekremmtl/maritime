import { useEffect, useRef } from "react";
import { FakeAISWebSocket, type AISMessage } from "@/services/aisStream";
import { useDataStore } from "@/stores/useDataStore";
import { useTimelineStore } from "@/stores/useTimelineStore";

/**
 * Manages the AIS WebSocket lifecycle.
 * Swap FakeAISWebSocket for native WebSocket when a real endpoint is available.
 */
export function useAISStream() {
  const wsRef = useRef<FakeAISWebSocket | null>(null);

  useEffect(() => {
    const getState = () => ({
      vessels: useDataStore.getState().vessels,
      currentTime: useTimelineStore.getState().currentTime,
    });

    useDataStore.getState().setStreamStatus("connecting");

    const ws = new FakeAISWebSocket(
      "wss://stream.aisstream.io/v0/stream",
      getState,
    );
    wsRef.current = ws;

    ws.onopen = () => {
      useDataStore.getState().setStreamStatus("connected");
    };

    ws.onmessage = (event) => {
      try {
        JSON.parse(event.data) as AISMessage;
      } catch {
        // malformed frame — ignore
      }
    };

    ws.onclose = (event) => {
      useDataStore.getState().setStreamStatus(
        event.wasClean ? "disconnected" : "reconnecting",
      );
    };

    ws.onerror = () => {
      useDataStore.getState().setStreamStatus("error");
    };

    return () => ws.close();
  }, []);
}
