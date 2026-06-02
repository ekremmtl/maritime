export interface ViewportState {
  longitude: number;
  latitude: number;
  zoom: number;
  bearing: number;
  pitch: number;
  setViewport: (vp: Partial<Omit<ViewportState, 'setViewport' | 'resetToDefault'>>) => void;
  resetToDefault: () => void;
}

export const DEFAULT_VIEWPORT = {
  longitude: 30,
  latitude: 25,
  zoom: 2,
  bearing: 0,
  pitch: 0,
} as const;
