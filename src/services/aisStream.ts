/**
 * FakeAISWebSocket — mirrors the native WebSocket API exactly.
 *
 * In production this would be replaced with:
 *   new WebSocket('wss://stream.aisstream.io/v0/stream')
 *
 * The fake implementation drives data from the existing simulation so
 * the UI and store integration are identical to a real connection.
 */

import { interpolateVesselState } from "@/utils/geo";
import type { Vessel } from "@/types/vessel";

interface AISPositionReport {
  UserID: number;
  Latitude: number;
  Longitude: number;
  SpeedOverGround: number;
  TrueHeading: number;
  NavigationalStatus: number;
  RateOfTurn: number;
  Cog: number;
}

export interface AISMessage {
  MessageType: "PositionReport" | "ShipStaticData";
  Message: { PositionReport?: AISPositionReport };
  MetaData: {
    MMSI: string;
    ShipName: string;
    TimeReceived: string;
    Latitude: number;
    Longitude: number;
  };
}

type ReadyState = 0 | 1 | 2 | 3;

export type StreamStatus =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected"
  | "error";

export class FakeAISWebSocket {
  static readonly CONNECTING = 0 as const;
  static readonly OPEN = 1 as const;
  static readonly CLOSING = 2 as const;
  static readonly CLOSED = 3 as const;

  readonly url: string;
  readyState: ReadyState = 0;

  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: ((event: { code: number; reason: string; wasClean: boolean }) => void) | null = null;
  onerror: ((error: Event) => void) | null = null;

  private tickId: number | null = null;
  private reconnectId: number | null = null;
  private destroyed = false;

  private getState: () => { vessels: Vessel[]; currentTime: number };

  constructor(
    url: string,
    getState: () => { vessels: Vessel[]; currentTime: number },
  ) {
    this.url = url;
    this.getState = getState;
    this._connect();
  }

  private _connect() {
    const delay = 500 + Math.random() * 400;
    setTimeout(() => {
      if (this.destroyed) return;
      this.readyState = 1;
      this.onopen?.();
      this._startTick();
      this._scheduleReconnect();
    }, delay);
  }

  private _startTick() {
    // Real AIS: each vessel sends a position report every 2-10 s.
    // We emit a random batch every 2 s to match that cadence.
    this.tickId = window.setInterval(() => {
      if (this.readyState !== 1) return;
      const { vessels, currentTime } = this.getState();

      const batch = vessels
        .filter(() => Math.random() > 0.45)
        .slice(0, 6);

      for (const vessel of batch) {
        const state = interpolateVesselState(vessel.trajectory, currentTime);
        if (!state) continue;

        const msg: AISMessage = {
          MessageType: "PositionReport",
          Message: {
            PositionReport: {
              UserID: parseInt(vessel.mmsi.replace(/\D/g, ""), 10) || 0,
              Latitude: state.position[1],
              Longitude: state.position[0],
              SpeedOverGround: parseFloat(state.speed.toFixed(1)),
              TrueHeading: Math.round(state.heading),
              Cog: Math.round(state.heading),
              NavigationalStatus: vessel.status === "ANCHORED" ? 1 : 0,
              RateOfTurn: 0,
            },
          },
          MetaData: {
            MMSI: vessel.mmsi,
            ShipName: vessel.name,
            TimeReceived: new Date().toISOString(),
            Latitude: state.position[1],
            Longitude: state.position[0],
          },
        };

        this.onmessage?.({ data: JSON.stringify(msg) });
      }
    }, 2000);
  }

  // Simulate a brief dropout every ~45 s — shows reconnection handling
  private _scheduleReconnect() {
    const delay = 40_000 + Math.random() * 20_000;
    this.reconnectId = window.setTimeout(() => {
      if (this.destroyed) return;
      this._drop();
    }, delay);
  }

  private _drop() {
    if (this.tickId !== null) clearInterval(this.tickId);
    this.readyState = 3;
    this.onclose?.({ code: 1006, reason: "Connection lost", wasClean: false });

    // Auto-reconnect after 3 s
    setTimeout(() => {
      if (this.destroyed) return;
      this.readyState = 0;
      this._connect();
    }, 3000);
  }

  close(code = 1000, reason = "Normal closure") {
    this.destroyed = true;
    if (this.tickId !== null) clearInterval(this.tickId);
    if (this.reconnectId !== null) clearTimeout(this.reconnectId);
    this.readyState = 3;
    this.onclose?.({ code, reason, wasClean: code === 1000 });
  }
}
