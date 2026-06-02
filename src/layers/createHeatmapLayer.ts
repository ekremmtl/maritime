import { HeatmapLayer } from '@deck.gl/aggregation-layers';
import type { Vessel } from '@/types/vessel';

interface CreateHeatmapLayerParams {
  vessels: Vessel[];
  filteredVesselIds: Set<string>;
  visible: boolean;
}

export function createHeatmapLayer(params: CreateHeatmapLayerParams): HeatmapLayer {
  const { vessels, filteredVesselIds, visible } = params;

  const points: { position: [number, number] }[] = [];
  for (const vessel of vessels) {
    if (!filteredVesselIds.has(vessel.id)) continue;
    for (const pt of vessel.trajectory) {
      points.push({ position: pt.position });
    }
  }

  const filterKey = [...filteredVesselIds].sort().join(',');

  return new HeatmapLayer({
    id: 'vessel-heatmap',
    data: points,
    visible,
    pickable: false,
    getPosition: (d: { position: [number, number] }) => d.position,
    getWeight: 1,
    radiusPixels: 40,
    intensity: 1.2,
    threshold: 0.08,
    colorRange: [
      [0, 20, 50, 0],
      [0, 80, 150, 80],
      [0, 182, 212, 140],
      [100, 220, 255, 180],
      [200, 240, 255, 220],
      [255, 255, 255, 255],
    ],
    updateTriggers: {
      getPosition: [filterKey],
    },
  }) as unknown as HeatmapLayer;
}
