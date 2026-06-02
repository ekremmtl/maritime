import { Suspense, useRef, useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import Earth from "./Earth";
import Atmosphere from "./Atmosphere";
import VesselArcs from "./VesselArcs";
import VesselNodes from "./VesselNodes";
import { useUIStore } from "@/stores/useUIStore";
import { lngLatToVec3 } from "@/utils/geo";

let _flyingToTarget = false;

function AutoRotateGlobe({
  children,
  groupRef,
}: {
  children: React.ReactNode;
  groupRef: React.RefObject<THREE.Group>;
}) {
  const dragging = useRef(false);

  useFrame((_, delta) => {
    if (dragging.current || _flyingToTarget || !groupRef.current) return;
    groupRef.current.rotation.y += 0.028 * delta * (Math.PI / 180);
  });

  return (
    <group
      ref={groupRef}
      onPointerDown={() => { dragging.current = true; }}
      onPointerUp={() => { dragging.current = false; }}
    >
      {children}
    </group>
  );
}

const FLY_ZOOM_DIST = 1.73;
const FLY_LERP = 0.1;

type OrbitControlsLike = { update: () => void; enabled: boolean };

function CameraController({
  globeGroupRef,
}: {
  globeGroupRef: React.RefObject<THREE.Group>;
}) {
  const { camera } = useThree();
  const controls = useThree((s) => s.controls) as OrbitControlsLike | null;
  const flyTarget = useUIStore((s) => s.globeFlyTarget);
  const setFlyTarget = useUIStore((s) => s.setGlobeFlyTarget);

  const targetPos = useRef<THREE.Vector3 | null>(null);
  const animating = useRef(false);
  const animPos = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    if (!flyTarget) return;

    const localPos = lngLatToVec3(flyTarget.lng, flyTarget.lat, 1.0);

    if (globeGroupRef.current) {
      const quat = new THREE.Quaternion().setFromEuler(
        globeGroupRef.current.rotation,
      );
      localPos.applyQuaternion(quat);
    }

    targetPos.current = localPos.normalize().multiplyScalar(FLY_ZOOM_DIST);
    animPos.current = camera.position.clone();
    animating.current = true;
    _flyingToTarget = true;
    if (controls) controls.enabled = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flyTarget]);

  useFrame(() => {
    if (!animating.current || !targetPos.current || !animPos.current) return;

    const tgt = targetPos.current;
    const currDir = animPos.current.clone().normalize();
    const tgtDir = tgt.clone().normalize();
    const currDist = animPos.current.length();
    const tgtDist = tgt.length();

    const remainingAngle = Math.acos(
      Math.min(Math.max(currDir.dot(tgtDir), -1), 1),
    );
    const MIN_ANGLE_RAD = 0.2 * (Math.PI / 180);
    const dirT =
      remainingAngle > 1e-6
        ? Math.min(Math.max(FLY_LERP, MIN_ANGLE_RAD / remainingAngle), 1.0)
        : 1.0;

    const distDelta = tgtDist - currDist;
    const MIN_DIST = 0.01;
    const distT =
      Math.abs(distDelta) > 1e-6
        ? Math.min(Math.max(FLY_LERP, MIN_DIST / Math.abs(distDelta)), 1.0)
        : 1.0;

    const newDir = new THREE.Vector3()
      .lerpVectors(currDir, tgtDir, dirT)
      .normalize();
    const newDist = currDist + distDelta * distT;

    animPos.current.copy(newDir.multiplyScalar(newDist));
    camera.position.copy(animPos.current);
    camera.lookAt(0, 0, 0);

    const dirDone = currDir.dot(tgtDir) > 0.99998;
    const distDone = Math.abs(currDist - tgtDist) < 0.004;
    if (dirDone && distDone) {
      camera.position.copy(tgt);
      camera.lookAt(0, 0, 0);
      animPos.current = null;
      animating.current = false;
      targetPos.current = null;
      _flyingToTarget = false;
      setFlyTarget(null);
      if (controls) {
        controls.enabled = true;
        controls.update();
      }
    }
  });

  return null;
}

function SceneLights() {
  return (
    <>
      <ambientLight intensity={0.75} color="#c8d8f0" />
      <directionalLight position={[5, 2, 4]} intensity={0.55} color="#fff4e8" />
    </>
  );
}

function OrbitalParticles() {
  const ref = useRef<THREE.Points>(null);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.012;
      ref.current.rotation.x = clock.getElapsedTime() * 0.006;
    }
  });

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const count = 260;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;
      const r = 1.35 + Math.random() * 0.45;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial
        color="#1a4070"
        size={0.003}
        transparent
        opacity={0.5}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

export default function GlobeScene({ onReady }: { onReady?: () => void }) {
  const globeGroupRef = useRef<THREE.Group>(null);

  return (
    <Canvas
      camera={{ position: [1.95, 1.77, -0.79], fov: 45, near: 0.1, far: 100 }}
      dpr={[1, 1.5]}
      performance={{ min: 0.5 }}
      gl={{
        antialias: true,
        alpha: false,
        toneMapping: THREE.NoToneMapping,
        powerPreference: 'default',
        preserveDrawingBuffer: true,
      }}
      style={{ background: "#00020c" }}
    >
      <SceneLights />

      <OrbitalParticles />

      <AutoRotateGlobe groupRef={globeGroupRef}>
        <Suspense fallback={null}>
          <Earth onLoad={onReady} />
          <Atmosphere />
          <VesselArcs />
          <VesselNodes />
        </Suspense>
      </AutoRotateGlobe>

      <CameraController globeGroupRef={globeGroupRef} />

      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={1.45}
        maxDistance={6}
        rotateSpeed={0.45}
        zoomSpeed={0.7}
        dampingFactor={0.08}
        enableDamping
      />
    </Canvas>
  );
}
