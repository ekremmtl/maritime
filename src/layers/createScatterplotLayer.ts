import { ScatterplotLayer } from '@deck.gl/layers';
import type { Vessel, LngLat } from '@/types/vessel';
import { withAlpha } from '@/utils/color';

interface CreateScatterplotLayerParams {
  vessels: Vessel[];
  currentPositions: Map<string, LngLat>;
  selectedVesselId: string | null;
  filteredVesselIds: Set<string>;
  visible: boolean;
  timeBucket: number;
}

export function createScatterplotLayer(params: CreateScatterplotLayerParams): ScatterplotLayer[] {
  const { vessels, currentPositions, selectedVesselId, filteredVesselIds, visible, timeBucket } =
    params;

  const filteredVessels = vessels.filter((v) => filteredVesselIds.has(v.id));
  const filterKey = [...filteredVesselIds].sort().join(',');

  const getPos = (d: Vessel): LngLat =>
    currentPositions.get(d.id) ?? d.trajectory[0]?.position ?? [0, 0];

  const isSelected = (d: Vessel) => d.id === selectedVesselId;

  const ringLayer = new ScatterplotLayer({
    id: 'vessel-scatter-ring',
    data: filteredVessels,
    visible,
    pickable: false,
    getPosition: getPos,
    getRadius: (d: Vessel) => (isSelected(d) ? 16000 : 10000),
    getFillColor: (d: Vessel) => withAlpha(d.color, isSelected(d) ? 0.18 : 0.09),
    radiusMinPixels: 5,
    radiusMaxPixels: 26,
    stroked: false,
    updateTriggers: {
      getPosition: [timeBucket],
      getRadius: [selectedVesselId],
      getFillColor: [selectedVesselId, filterKey],
    },
  }) as unknown as ScatterplotLayer;

  const dotLayer = new ScatterplotLayer({
    id: 'vessel-scatter-dot',
    data: filteredVessels,
    visible,
    pickable: true,
    getPosition: getPos,
    getRadius: (d: Vessel) => (isSelected(d) ? 10000 : 7000),
    getFillColor: (d: Vessel) => {
      if (isSelected(d)) return withAlpha(d.color, 1.0);
      return withAlpha(d.color, 0.9);
    },
    getLineColor: (d: Vessel) => withAlpha(d.color, 0.6),
    stroked: true,
    lineWidthMinPixels: 1,
    radiusMinPixels: 4,
    radiusMaxPixels: 16,
    updateTriggers: {
      getPosition: [timeBucket],
      getRadius: [selectedVesselId],
      getFillColor: [selectedVesselId, filterKey],
    },
  }) as unknown as ScatterplotLayer;

  return [ringLayer, dotLayer];
}
