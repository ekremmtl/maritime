import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { ViewportState } from '@/types/viewport';
import { DEFAULT_VIEWPORT } from '@/types/viewport';

export const useViewportStore = create<ViewportState>()(
  subscribeWithSelector((set) => ({
    ...DEFAULT_VIEWPORT,

    setViewport: (vp) => set((state) => ({ ...state, ...vp })),

    resetToDefault: () =>
      set({
        longitude: DEFAULT_VIEWPORT.longitude,
        latitude: DEFAULT_VIEWPORT.latitude,
        zoom: DEFAULT_VIEWPORT.zoom,
        bearing: DEFAULT_VIEWPORT.bearing,
        pitch: DEFAULT_VIEWPORT.pitch,
      }),
  })),
);
