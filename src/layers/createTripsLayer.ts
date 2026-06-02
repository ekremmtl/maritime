import { TripsLayer } from '@deck.gl/geo-layers';
import type { TripDatum } from '@/types/layer';
import { withAlpha } from '@/utils/color';

interface CreateTripsLayerParams {
  tripData: TripDatum[];
  currentTime: number;
  filteredVesselIds: Set<string>;
  trailLength: number;
  visible: boolean;
}

export function createTripsLayer(params: CreateTripsLayerParams): TripsLayer<TripDatum> {
  const { tripData, currentTime, filteredVesselIds, trailLength, visible } = params;

  const filteredData = tripData.filter((t) => filteredVesselIds.has(t.id));
  const filterKey = [...filteredVesselIds].sort().join(',');

  return new TripsLayer<TripDatum>({
    id: 'vessel-trips',
    data: filteredData,
    visible,
    getPath: (d: TripDatum) => d.path,
    getTimestamps: (d: TripDatum) => d.timestamps,
    getColor: (d: TripDatum) => withAlpha(d.color, 0.9),
    currentTime,
    trailLength,
    widthMinPixels: 2,
    widthMaxPixels: 8,
    capRounded: true,
    jointRounded: true,
    updateTriggers: {
      getColor: [filterKey],
      getPath: [filterKey],
      getTimestamps: [filterKey],
    },
  });
}
