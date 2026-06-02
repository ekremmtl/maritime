import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { VesselType, VesselStatus } from '@/types/vessel';
import type { LayerVisibility } from '@/types/layer';

interface ActiveFilters {
  types: VesselType[];
  statuses: VesselStatus[];
}

interface UIState {
  selectedVesselId: string | null;
  hoveredVesselId: string | null;
  soloVesselId: string | null;
  isPanelOpen: boolean;
  isAlertPanelOpen: boolean;
  activeFilters: ActiveFilters;
  layerVisibility: LayerVisibility;
  isSplashVisible: boolean;
  globeFlyTarget: { lng: number; lat: number } | null;
  selectVessel: (id: string | null) => void;
  setHoveredVessel: (id: string | null) => void;
  setSoloVessel: (id: string | null) => void;
  closePanel: () => void;
  openAlertPanel: () => void;
  closeAlertPanel: () => void;
  toggleAlertPanel: () => void;
  setFilterTypes: (types: VesselType[]) => void;
  setFilterStatuses: (statuses: VesselStatus[]) => void;
  toggleLayerVisibility: (layer: keyof LayerVisibility) => void;
  setLayerVisibility: (layer: keyof LayerVisibility, visible: boolean) => void;
  hideSplash: () => void;
  setGlobeFlyTarget: (target: { lng: number; lat: number } | null) => void;
}

const ALL_VESSEL_TYPES: VesselType[] = [
  'CARGO', 'TANKER', 'CONTAINER', 'BULK_CARRIER', 'PASSENGER', 'NAVAL', 'FISHING', 'TUG',
];

const ALL_STATUSES: VesselStatus[] = [
  'UNDERWAY', 'ANCHORED', 'MOORED', 'RESTRICTED', 'ALERT',
];

export const useUIStore = create<UIState>()(
  subscribeWithSelector((set) => ({
    selectedVesselId: null,
    hoveredVesselId: null,
    soloVesselId: null,
    isPanelOpen: false,
    isAlertPanelOpen: false,
    globeFlyTarget: null,
    activeFilters: {
      types: [...ALL_VESSEL_TYPES],
      statuses: [...ALL_STATUSES],
    },
    layerVisibility: {
      trips: true,
      scatter: true,
      icons: true,
      heatmap: false,
      paths: true,
      alerts: true,
    },
    isSplashVisible: true,

    selectVessel: (id) =>
      set({ selectedVesselId: id, isPanelOpen: id !== null }),

    setHoveredVessel: (id) => set({ hoveredVesselId: id }),

    setSoloVessel: (id) => set((s) => ({ soloVesselId: s.soloVesselId === id ? null : id })),

    closePanel: () =>
      set({ selectedVesselId: null, isPanelOpen: false }),

    openAlertPanel: () =>
      set({ isAlertPanelOpen: true }),

    closeAlertPanel: () => set({ isAlertPanelOpen: false }),

    toggleAlertPanel: () =>
      set((state) => ({ isAlertPanelOpen: !state.isAlertPanelOpen })),

    setFilterTypes: (types) =>
      set((state) => ({ activeFilters: { ...state.activeFilters, types } })),

    setFilterStatuses: (statuses) =>
      set((state) => ({ activeFilters: { ...state.activeFilters, statuses } })),

    toggleLayerVisibility: (layer) =>
      set((state) => ({
        layerVisibility: {
          ...state.layerVisibility,
          [layer]: !state.layerVisibility[layer],
        },
      })),

    setLayerVisibility: (layer, visible) =>
      set((state) => ({
        layerVisibility: { ...state.layerVisibility, [layer]: visible },
      })),

    hideSplash: () => set({ isSplashVisible: false }),

    setGlobeFlyTarget: (target) => set({ globeFlyTarget: target }),
  })),
);

export function buildFilteredVesselIds(
  vessels: { id: string; type: VesselType; status: VesselStatus }[],
  filters: ActiveFilters,
  soloVesselId?: string | null,
): Set<string> {
  if (soloVesselId != null) {
    return new Set(vessels.map((v) => v.id).filter((id) => id === soloVesselId));
  }
  const ids = new Set<string>();
  for (const v of vessels) {
    if (filters.types.includes(v.type) && filters.statuses.includes(v.status)) {
      ids.add(v.id);
    }
  }
  return ids;
}
