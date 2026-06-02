import { useMemo } from 'react';
import type { Layer } from '@deck.gl/core';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore, buildFilteredVesselIds } from '@/stores/useUIStore';
import { createPathLayer } from '@/layers/createPathLayer';
import { createHeatmapLayer } from '@/layers/createHeatmapLayer';

export function useDeckLayers(): Layer[] {
  const vessels = useDataStore((s) => s.vessels);
  const activeFilters = useUIStore((s) => s.activeFilters);
  const layerVisibility = useUIStore((s) => s.layerVisibility);
  const soloVesselId = useUIStore((s) => s.soloVesselId);

  const filteredVesselIds = useMemo(
    () => buildFilteredVesselIds(vessels, activeFilters, soloVesselId),
    [vessels, activeFilters, soloVesselId],
  );

  const pathLayer = useMemo(
    () =>
      createPathLayer({
        vessels,
        filteredVesselIds,
        visible: layerVisibility.paths,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [vessels, filteredVesselIds, layerVisibility.paths],
  );

  const heatmapLayer = useMemo(
    () =>
      createHeatmapLayer({
        vessels,
        filteredVesselIds,
        visible: layerVisibility.heatmap,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [vessels, filteredVesselIds, layerVisibility.heatmap],
  );

  return useMemo(
    () => [pathLayer, heatmapLayer],
    [pathLayer, heatmapLayer],
  );
}
