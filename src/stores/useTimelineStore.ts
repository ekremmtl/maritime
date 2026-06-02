import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { TimelineState } from '@/types/timeline';
import { SIMULATION_DURATION } from '@/data/trajectories';

export const useTimelineStore = create<TimelineState>()(
  subscribeWithSelector((set, get) => ({
    currentTime: 900,
    duration: SIMULATION_DURATION,
    isPlaying: false,
    playbackSpeed: 2,

    setCurrentTime: (t) => set({ currentTime: Math.max(0, Math.min(t, get().duration)) }),

    setIsPlaying: (playing) => set({ isPlaying: playing }),

    setPlaybackSpeed: (speed: number) => set({ playbackSpeed: Math.max(0.1, Math.min(100, speed)) }),

    togglePlay: () => {
      const { isPlaying, currentTime, duration } = get();
      if (!isPlaying && currentTime >= duration) {
        set({ isPlaying: true, currentTime: 0 });
      } else {
        set({ isPlaying: !isPlaying });
      }
    },

    reset: () => set({ currentTime: 0, isPlaying: false }),
  })),
);
