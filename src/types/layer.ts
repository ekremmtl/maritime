import type { LngLat } from './vessel';

export interface TripDatum {
  id: string;
  path: LngLat[];
  timestamps: number[];
  color: [r: number, g: number, b: number];
}

export interface LayerVisibility {
  trips: boolean;
  scatter: boolean;
  icons: boolean;
  heatmap: boolean;
  paths: boolean;
  alerts: boolean;
}

export interface DeckPickInfo {
  object?: { id?: string } | null;
  x: number;
  y: number;
  layer?: { id: string } | null;
}
