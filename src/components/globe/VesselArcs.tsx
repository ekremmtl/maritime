import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { buildRouteArcs } from '@/utils/geo';
import { RAW_ROUTES, VESSEL_ROUTE } from '@/data/routes';
import { VESSEL_DEFINITIONS } from '@/data/vessels';
import { useUIStore, buildFilteredVesselIds } from '@/stores/useUIStore';
import type { VesselType, VesselStatus } from '@/types/vessel';

interface ArcDef {
  id: string;
  type: VesselType;
  status: VesselStatus;
  points: THREE.Vector3[];
  color: [number, number, number];
  hasAlert: boolean;
  opacity: number;
}

export default function VesselArcs() {
  const selectedVesselId = useUIStore((s) => s.selectedVesselId);
  const soloVesselId     = useUIStore((s) => s.soloVesselId);
  const activeFilters    = useUIStore((s) => s.activeFilters);

  const arcs = useMemo<ArcDef[]>(() => {
    return VESSEL_DEFINITIONS.map((v) => {
      const routeKey = VESSEL_ROUTE[v.id];
      const waypoints = RAW_ROUTES[routeKey];
      if (!waypoints) return null;

      const lngLatPairs = waypoints as [number, number][];
      const points = buildRouteArcs(lngLatPairs, 40);

      return {
        id: v.id,
        type: v.type,
        status: v.status,
        points,
        color: v.color as [number, number, number],
        hasAlert: v.hasAlert,
        opacity: v.hasAlert ? 0.70 : 0.40,
      };
    }).filter(Boolean) as ArcDef[];
  }, []);

  const visibleIds = useMemo(
    () => buildFilteredVesselIds(arcs, activeFilters, soloVesselId),
    [arcs, activeFilters, soloVesselId],
  );

  return (
    <group>
      {arcs.map((arc) => {
        if (!visibleIds.has(arc.id)) return null;
        return (
          <ArcLine
            key={arc.id}
            arc={arc}
            isSelected={arc.id === selectedVesselId}
          />
        );
      })}
    </group>
  );
}

function ArcLine({ arc, isSelected }: { arc: ArcDef; isSelected: boolean }) {
  const lineRef = useRef<THREE.Line>(null);

  useFrame(({ clock }) => {
    if (!lineRef.current) return;
    const mat = lineRef.current.material as THREE.LineBasicMaterial;
    const t = clock.getElapsedTime();

    if (isSelected) {
      mat.opacity = 0.80 + 0.15 * Math.abs(Math.sin(t * 1.5));
    } else if (arc.hasAlert) {
      mat.opacity = 0.55 + 0.30 * Math.abs(Math.sin(t * 2.2));
    }
  });

  const [r, g, b] = arc.color;
  const colorHex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  const lineWidth = isSelected ? 3.0 : arc.hasAlert ? 1.8 : 1.0;
  const opacity   = isSelected ? 0.90 : arc.opacity;

  return (
    <Line
      ref={lineRef as never}
      points={arc.points}
      color={colorHex}
      lineWidth={lineWidth}
      transparent
      opacity={opacity}
      depthWrite={false}
      blending={THREE.AdditiveBlending}
    />
  );
}
