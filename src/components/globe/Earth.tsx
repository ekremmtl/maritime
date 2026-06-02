import { useRef, useEffect, Suspense } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

import cloudsUrl from "@/assets/textures/earth_clouds.jpg?url";

const dayMapUrl = "https://unpkg.com/three-globe@2.31.3/example/img/earth-blue-marble.jpg";

function LoadSignal({ onLoad }: { onLoad: () => void }) {
  useEffect(() => { onLoad(); }, [onLoad]);
  return null;
}

function EarthModel() {
  const dayMap = useTexture(dayMapUrl);

  useEffect(() => {
    dayMap.colorSpace = THREE.SRGBColorSpace;
    dayMap.anisotropy = 8;
    dayMap.wrapS = THREE.ClampToEdgeWrapping;
  }, [dayMap]);

  return (
    <mesh>
      <sphereGeometry args={[1, 64, 48]} />
      <meshStandardMaterial map={dayMap} roughness={0.85} metalness={0} />
    </mesh>
  );
}

function Clouds() {
  const cloudMap = useTexture(cloudsUrl);
  const ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.012;
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1.008, 48, 32]} />
      <meshStandardMaterial
        color={new THREE.Color(1, 1, 1)}
        alphaMap={cloudMap}
        transparent
        opacity={0.4}
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </mesh>
  );
}

const VERT_FB = /* glsl */ `
  varying vec2 vUv; varying vec3 vNormal;
  void main() {
    vUv = uv; vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const FRAG_FB = /* glsl */ `
  varying vec2 vUv; varying vec3 vNormal;
  void main() {
    float lngE = min(fract(vUv.x*24.0), 1.0-fract(vUv.x*24.0));
    float latE = min(fract(vUv.y*12.0), 1.0-fract(vUv.y*12.0));
    float grid = 1.0 - smoothstep(0.01, 0.04, min(lngE, latE));
    vec3 c = mix(vec3(0.015,0.045,0.11), vec3(0.04,0.18,0.40), grid*0.55);
    c += vec3(0.03,0.18,0.48) * pow(1.0-abs(vNormal.z), 3.0) * 0.60;
    gl_FragColor = vec4(c, 1.0);
  }
`;

function EarthFallback() {
  return (
    <mesh>
      <sphereGeometry args={[1, 64, 64]} />
      <shaderMaterial vertexShader={VERT_FB} fragmentShader={FRAG_FB} />
    </mesh>
  );
}

export default function Earth({ onLoad }: { onLoad?: () => void }) {
  return (
    <Suspense fallback={<EarthFallback />}>
      <EarthModel />
      <Clouds />
      {onLoad && <LoadSignal onLoad={onLoad} />}
    </Suspense>
  );
}
