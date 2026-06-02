import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const ATMO_VERT = /* glsl */`
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ATMO_FRAG = /* glsl */`
  varying vec3 vNormal;
  uniform float uIntensity;

  void main() {
    float rim    = 1.0 - abs(vNormal.z);
    float alpha  = pow(rim, 2.2) * uIntensity;
    vec3  color  = vec3(0.06, 0.28, 0.70);
    gl_FragColor = vec4(color, alpha);
  }
`;

export default function Atmosphere() {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  useFrame(({ clock }) => {
    if (matRef.current) {
      const t = clock.getElapsedTime();
      matRef.current.uniforms.uIntensity.value = 0.32 + 0.05 * Math.sin(t * 0.5);
    }
  });

  return (
    <group>
      <mesh>
        <sphereGeometry args={[1.12, 64, 64]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={ATMO_VERT}
          fragmentShader={ATMO_FRAG}
          uniforms={{ uIntensity: { value: 0.55 } }}
          side={THREE.FrontSide}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[1.04, 64, 64]} />
        <meshBasicMaterial
          color={new THREE.Color(0.02, 0.08, 0.22)}
          side={THREE.BackSide}
          transparent
          opacity={0.07}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
