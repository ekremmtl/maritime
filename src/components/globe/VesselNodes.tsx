import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { lngLatToVec3, interpRoute } from '@/utils/geo';
import { VESSEL_DEFINITIONS } from '@/data/vessels';
import { RAW_ROUTES, VESSEL_ROUTE } from '@/data/routes';
import { useTimelineStore } from '@/stores/useTimelineStore';
import { useUIStore, buildFilteredVesselIds } from '@/stores/useUIStore';
import { SIMULATION_DURATION } from '@/data/trajectories';

export default function VesselNodes() {
  const currentTime  = useTimelineStore((s) => s.currentTime);
  const progress     = currentTime / SIMULATION_DURATION;
  const soloVesselId = useUIStore((s) => s.soloVesselId);
  const activeFilters = useUIStore((s) => s.activeFilters);

  const nodes = useMemo(() =>
    VESSEL_DEFINITIONS.map((v) => ({
      id: v.id,
      name: v.name,
      type: v.type,
      status: v.status,
      color: v.color as [number, number, number],
      hasAlert: v.hasAlert,
      routeKey: VESSEL_ROUTE[v.id],
    })),
  []);

  const visibleIds = useMemo(
    () => buildFilteredVesselIds(nodes, activeFilters, soloVesselId),
    [nodes, activeFilters, soloVesselId],
  );

  return (
    <group>
      {nodes.map((node) => {
        if (!visibleIds.has(node.id)) return null;
        const wps = RAW_ROUTES[node.routeKey as keyof typeof RAW_ROUTES] as [number, number][];
        if (!wps) return null;
        const t = Math.max(0, Math.min(1, progress));
        const [lng, lat] = interpRoute(wps, t);
        const pos = lngLatToVec3(lng, lat, 1.018);
        return (
          <VesselNode
            key={node.id}
            id={node.id}
            position={pos}
            color={node.color}
            name={node.name}
            hasAlert={node.hasAlert}
            lng={lng}
            lat={lat}
            wps={wps}
          />
        );
      })}
    </group>
  );
}

function VesselNode({
  id,
  position,
  color,
  name,
  hasAlert,
  lng,
  lat,
  wps,
}: {
  id: string;
  position: THREE.Vector3;
  color: [number, number, number];
  name: string;
  hasAlert: boolean;
  lng: number;
  lat: number;
  wps: [number, number][];
}) {
  const ringRef    = useRef<THREE.Mesh>(null);
  const matRef     = useRef<THREE.MeshBasicMaterial>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const arrowRef   = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const selectVessel  = useUIStore((s) => s.selectVessel);
  const setFlyTarget  = useUIStore((s) => s.setGlobeFlyTarget);

  const [r, g, b] = color;
  const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;

  const arrowShape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo( 0,     0.0100);
    s.lineTo(-0.0032, 0.0030);
    s.lineTo(-0.0014, 0.0048);
    s.lineTo( 0,      0.0000);
    s.lineTo( 0.0014, 0.0048);
    s.lineTo( 0.0032, 0.0030);
    s.closePath();
    return s;
  }, []);

  const _nextPos     = useRef(new THREE.Vector3());
  const _headingDir  = useRef(new THREE.Vector3());
  const _viewDir     = useRef(new THREE.Vector3());
  const _camRight    = useRef(new THREE.Vector3());
  const _camUp       = useRef(new THREE.Vector3());

  useFrame(({ clock, camera }) => {
    const t = clock.getElapsedTime();

    if (ringRef.current && ringMatRef.current) {
      const s = hasAlert
        ? 1.0 + 1.3 * Math.abs(Math.sin(t * 2.5))
        : 1.0 + 0.65 * Math.abs(Math.sin(t * 1.2));
      ringRef.current.scale.setScalar(s);
      ringMatRef.current.opacity = hasAlert
        ? 0.60 * (1 - (s - 1) / 1.3)
        : 0.32 * (1 - (s - 1) / 0.65);
    }

    if (matRef.current) {
      matRef.current.opacity = hasAlert ? 0.75 + 0.25 * Math.sin(t * 3) : 0.90;
    }

    if (arrowRef.current) {
      const simTime  = useTimelineStore.getState().currentTime;
      const progress = simTime / SIMULATION_DURATION;
      const tNext    = Math.min(1, progress + 0.003);
      const [lngN, latN] = interpRoute(wps, tNext);

      const phiN   = (90 - latN) * (Math.PI / 180);
      const thetaN = (lngN + 180) * (Math.PI / 180);
      const rN     = 1.018;
      _nextPos.current.set(
        -rN * Math.sin(phiN) * Math.cos(thetaN),
         rN * Math.cos(phiN),
         rN * Math.sin(phiN) * Math.sin(thetaN),
      );

      _headingDir.current.subVectors(_nextPos.current, position).normalize();
      _viewDir.current.subVectors(position, camera.position).normalize();
      _camRight.current.crossVectors(_viewDir.current, camera.up).normalize();
      _camUp.current.crossVectors(_camRight.current, _viewDir.current);

      arrowRef.current.rotation.z = -Math.atan2(
        _headingDir.current.dot(_camRight.current),
        _headingDir.current.dot(_camUp.current),
      );
    }
  });

  return (
    <group
      position={position}
      onPointerEnter={(e) => { e.stopPropagation(); setHovered(true);  }}
      onPointerLeave={(e) => { e.stopPropagation(); setHovered(false); }}
      onClick={(e) => {
        e.stopPropagation();
        selectVessel(id);
        setFlyTarget({ lng, lat });
      }}
    >
      <Billboard>
        <mesh>
          <circleGeometry args={[0.0045, 32]} />
          <meshBasicMaterial
            ref={matRef}
            color={hex}
            transparent
            opacity={0.90}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>

        <mesh ref={arrowRef}>
          <shapeGeometry args={[arrowShape]} />
          <meshBasicMaterial
            color={hex}
            transparent
            opacity={0.65}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>

        <mesh ref={ringRef}>
          <ringGeometry args={[0.0058, 0.0082, 32]} />
          <meshBasicMaterial
            ref={ringMatRef}
            color={hex}
            transparent
            opacity={0.32}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      </Billboard>

      {hovered && (
        <Html
          position={[0, 0.014, 0]}
          center
          distanceFactor={1.4}
          style={{ pointerEvents: 'none' }}
          occlude={false}
        >
          <div
            style={{
              fontFamily: 'monospace',
              fontSize: '6px',
              fontWeight: 600,
              letterSpacing: '0.03em',
              color: hasAlert ? 'rgba(255,90,90,0.95)' : `rgba(${r},${g},${b},0.95)`,
              background: 'rgba(0,3,14,0.85)',
              border: `1px solid rgba(${r},${g},${b},0.28)`,
              borderRadius: '2px',
              padding: '1px 3px',
              whiteSpace: 'nowrap',
              userSelect: 'none',
            }}
          >
            {name.replace(/^(MV|MT|SS)\s/, '')}
          </div>
        </Html>
      )}
    </group>
  );
}
