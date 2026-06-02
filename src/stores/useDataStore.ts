import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { Vessel, TrajectoryPoint } from '@/types/vessel';
import type { TripDatum } from '@/types/layer';
import { VESSELS, TRIP_DATA, TRAJECTORY_MAP } from '@/data/trajectories';
import type { StreamStatus } from '@/services/aisStream';

interface DataState {
  vessels: Vessel[];
  trajectoryMap: Record<string, TrajectoryPoint[]>;
  tripData: TripDatum[];
  isLoading: boolean;
  streamStatus: StreamStatus;
  loadData: () => void;
  setStreamStatus: (status: StreamStatus) => void;
}

export const useDataStore = create<DataState>()(
  subscribeWithSelector((set) => ({
    vessels: [],
    trajectoryMap: {},
    tripData: [],
    isLoading: false,
    streamStatus: 'connecting',

    loadData: () => {
      set({
        vessels: VESSELS,
        trajectoryMap: TRAJECTORY_MAP,
        tripData: TRIP_DATA,
        isLoading: false,
      });
    },

    setStreamStatus: (status) => set({ streamStatus: status }),
  })),
);
