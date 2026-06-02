import { useCallback } from 'react';
import { useUIStore } from '@/stores/useUIStore';
import { useDataStore } from '@/stores/useDataStore';
import { useTimelineStore } from '@/stores/useTimelineStore';
import { interpolateVesselState } from '@/utils/geo';
import type { DeckPickInfo } from '@/types/layer';

export function useVesselPicking() {
  const selectVessel     = useUIStore((s) => s.selectVessel);
  const setHoveredVessel = useUIStore((s) => s.setHoveredVessel);
  const setGlobeFlyTarget = useUIStore((s) => s.setGlobeFlyTarget);

  const onVesselClick = useCallback(
    (info: DeckPickInfo) => {
      if (info.object && info.object.id) {
        selectVessel(info.object.id);

        const { vessels }     = useDataStore.getState();
        const { currentTime } = useTimelineStore.getState();
        const vessel = vessels.find((v) => v.id === info.object!.id);
        if (vessel) {
          const state = interpolateVesselState(vessel.trajectory, currentTime);
          if (state) {
            setGlobeFlyTarget({ lng: state.position[0], lat: state.position[1] });
          }
        }
      } else {
        selectVessel(null);
      }
    },
    [selectVessel, setGlobeFlyTarget],
  );

  const onVesselHover = useCallback(
    (info: DeckPickInfo) => {
      if (info.object && info.object.id) {
        setHoveredVessel(info.object.id);
      } else {
        setHoveredVessel(null);
      }
    },
    [setHoveredVessel],
  );

  return { onVesselClick, onVesselHover };
}
