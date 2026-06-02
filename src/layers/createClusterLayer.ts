import { ScatterplotLayer, TextLayer } from "@deck.gl/layers";
import type { Layer } from "@deck.gl/core";
import type { Vessel, LngLat } from "@/types/vessel";

interface Cluster {
  position: LngLat;
  count: number;
  hasAlert: boolean;
}

function buildClusters(
  vessels: Vessel[],
  positions: Map<string, LngLat>,
  filteredIds: Set<string>,
  zoom: number,
): Cluster[] {
  // Cell size in degrees — larger cells at lower zoom
  const cellDeg = 50 / Math.pow(2, zoom);

  const grid = new Map<
    string,
    { sumLng: number; sumLat: number; count: number; hasAlert: boolean }
  >();

  for (const v of vessels) {
    if (!filteredIds.has(v.id)) continue;
    const pos = positions.get(v.id);
    if (!pos) continue;

    const cx = Math.floor(pos[0] / cellDeg);
    const cy = Math.floor(pos[1] / cellDeg);
    const key = `${cx},${cy}`;

    const cell = grid.get(key);
    if (cell) {
      cell.sumLng += pos[0];
      cell.sumLat += pos[1];
      cell.count++;
      if (v.hasAlert) cell.hasAlert = true;
    } else {
      grid.set(key, {
        sumLng: pos[0],
        sumLat: pos[1],
        count: 1,
        hasAlert: v.hasAlert ?? false,
      });
    }
  }

  return Array.from(grid.values()).map((c) => ({
    position: [c.sumLng / c.count, c.sumLat / c.count] as LngLat,
    count: c.count,
    hasAlert: c.hasAlert,
  }));
}

function clusterColor(count: number, hasAlert: boolean): [number, number, number, number] {
  if (hasAlert)    return [239, 68, 68, 210];
  if (count >= 10) return [245, 158, 11, 210];
  if (count >= 4)  return [14, 124, 181, 210];
  return [16, 185, 129, 200];
}

export function createClusterLayer(params: {
  vessels: Vessel[];
  positions: Map<string, LngLat>;
  filteredVesselIds: Set<string>;
  zoom: number;
  visible: boolean;
}): Layer[] {
  const { vessels, positions, filteredVesselIds, zoom, visible } = params;
  if (!visible) return [];

  const clusters = buildClusters(vessels, positions, filteredVesselIds, zoom);

  const scatterLayer = new ScatterplotLayer<Cluster>({
    id: "vessel-clusters-scatter",
    data: clusters,
    pickable: false,
    getPosition: (d) => d.position,
    getRadius: (d) => Math.max(24_000, Math.sqrt(d.count) * 18_000),
    getFillColor: (d) => clusterColor(d.count, d.hasAlert),
    getLineColor: [255, 255, 255, 60],
    stroked: true,
    lineWidthMinPixels: 1,
    radiusMinPixels: 14,
    radiusMaxPixels: 56,
  }) as unknown as Layer;

  const textLayer = new TextLayer<Cluster>({
    id: "vessel-clusters-text",
    data: clusters,
    getPosition: (d) => d.position,
    getText: (d) => d.count > 1 ? String(d.count) : "",
    getSize: 11,
    getColor: [255, 255, 255, 230],
    fontWeight: "bold",
    fontFamily: "'Source Code Pro', monospace",
    getTextAnchor: "middle",
    getAlignmentBaseline: "center",
  }) as unknown as Layer;

  return [scatterLayer, textLayer];
}
