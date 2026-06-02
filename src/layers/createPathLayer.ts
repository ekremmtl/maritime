import { PathLayer } from '@deck.gl/layers';
import type { Vessel } from '@/types/vessel';
import { withAlpha } from '@/utils/color';

interface CreatePathLayerParams {
  vessels: Vessel[];
  filteredVesselIds: Set<string>;
  visible: boolean;
}

export function createPathLayer(params: CreatePathLayerParams): PathLayer {
  const { vessels, filteredVesselIds, visible } = params;

  const filteredVessels = vessels.filter((v) => filteredVesselIds.has(v.id));
  const filterKey = [...filteredVesselIds].sort().join(',');

  return new PathLayer({
    id: 'vessel-paths',
    data: filteredVessels,
    visible,
    pickable: false,
    getPath: (d: Vessel) => d.trajectory.map((p) => p.position),
    getColor: (d: Vessel) => withAlpha(d.color, 0.35),
    getWidth: 1.5,
    widthMinPixels: 1,
    widthMaxPixels: 3,
    capRounded: true,
    jointRounded: true,
    billboard: false,
    updateTriggers: {
      getPath: [filterKey],
      getColor: [filterKey],
    },
  }) as unknown as PathLayer;
}
