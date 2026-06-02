import { IconLayer } from '@deck.gl/layers';
import type { Vessel, LngLat } from '@/types/vessel';
import { withAlpha } from '@/utils/color';

interface CreateIconLayerParams {
  vessels: Vessel[];
  currentPositions: Map<string, LngLat>;
  currentHeadings: Map<string, number>;
  selectedVesselId: string | null;
  filteredVesselIds: Set<string>;
  visible: boolean;
  timeBucket: number;
}

const ARROW_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <polygon points="32,4 46,52 32,44 18,52" fill="white" opacity="0.95"/>
</svg>
`.trim();

const ICON_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(ARROW_SVG)}`;

const ICON_MAPPING = {
  vessel: { x: 0, y: 0, width: 64, height: 64, anchorY: 32, mask: true },
};

export function createIconLayer(params: CreateIconLayerParams): IconLayer {
  const { vessels, currentPositions, currentHeadings, selectedVesselId,
    filteredVesselIds, visible, timeBucket } = params;

  const filteredVessels = vessels.filter((v) => filteredVesselIds.has(v.id));
  const filterKey = [...filteredVesselIds].sort().join(',');

  return new IconLayer({
    id: 'vessel-icons',
    data: filteredVessels,
    visible,
    pickable: true,
    iconAtlas: ICON_URL,
    iconMapping: ICON_MAPPING,
    getIcon: () => 'vessel',
    getPosition: (d: Vessel): LngLat =>
      currentPositions.get(d.id) ?? d.trajectory[0]?.position ?? [0, 0],
    getAngle: (d: Vessel) => -(currentHeadings.get(d.id) ?? d.trajectory[0]?.heading ?? 0),
    getSize: (d: Vessel) => (d.id === selectedVesselId ? 36 : 26),
    getColor: (d: Vessel) =>
      d.id === selectedVesselId ? withAlpha(d.color, 1.0) : withAlpha(d.color, 1.0),
    sizeScale: 1,
    sizeMinPixels: 10,
    sizeMaxPixels: 40,
    billboard: true,
    updateTriggers: {
      getPosition: [timeBucket],
      getAngle: [timeBucket],
      getSize: [selectedVesselId],
      getColor: [selectedVesselId, filterKey],
    },
  }) as unknown as IconLayer;
}
