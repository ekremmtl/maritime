import type { LngLat, TrajectoryPoint, VesselLiveState } from '@/types/vessel';

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function haversineDistance(a: LngLat, b: LngLat): number {
  const R = 6371;
  const dLat = (b[1] - a[1]) * DEG_TO_RAD;
  const dLng = (b[0] - a[0]) * DEG_TO_RAD;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(a[1] * DEG_TO_RAD) * Math.cos(b[1] * DEG_TO_RAD) * sinDLng * sinDLng;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function bearing(a: LngLat, b: LngLat): number {
  const lat1 = a[1] * DEG_TO_RAD;
  const lat2 = b[1] * DEG_TO_RAD;
  const dLng = (b[0] - a[0]) * DEG_TO_RAD;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return ((Math.atan2(y, x) * RAD_TO_DEG) + 360) % 360;
}

function lerpLngLat(a: LngLat, b: LngLat, t: number): LngLat {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function findSegmentIndex(trajectory: TrajectoryPoint[], t: number): number {
  if (t <= trajectory[0].timestamp) return -1;
  if (t >= trajectory[trajectory.length - 1].timestamp) return trajectory.length - 1;
  let lo = 0;
  let hi = trajectory.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >>> 1;
    if (trajectory[mid].timestamp <= t) lo = mid;
    else hi = mid;
  }
  return lo;
}

export function interpolateVesselState(
  trajectory: TrajectoryPoint[],
  currentTime: number,
): VesselLiveState | null {
  if (!trajectory.length) return null;

  const segIdx = findSegmentIndex(trajectory, currentTime);

  if (segIdx === -1) {
    const first = trajectory[0];
    return {
      vesselId: '',
      position: first.position,
      heading: first.heading,
      speed: first.speed,
      timestamp: currentTime,
    };
  }

  if (segIdx >= trajectory.length - 1) {
    const last = trajectory[trajectory.length - 1];
    return {
      vesselId: '',
      position: last.position,
      heading: last.heading,
      speed: 0,
      timestamp: currentTime,
    };
  }

  const p0 = trajectory[segIdx];
  const p1 = trajectory[segIdx + 1];
  const t = (currentTime - p0.timestamp) / (p1.timestamp - p0.timestamp);
  const clampedT = Math.max(0, Math.min(1, t));

  let h0 = p0.heading;
  let h1 = p1.heading;
  let dh = h1 - h0;
  if (dh > 180) dh -= 360;
  if (dh < -180) dh += 360;

  return {
    vesselId: '',
    position: lerpLngLat(p0.position, p1.position, clampedT),
    heading: (h0 + dh * clampedT + 360) % 360,
    speed: p0.speed + (p1.speed - p0.speed) * clampedT,
    timestamp: currentTime,
  };
}

export function formatCoord(value: number, axis: 'lat' | 'lng'): string {
  const abs = Math.abs(value);
  const dir =
    axis === 'lat' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W';
  const deg = Math.floor(abs);
  const min = ((abs - deg) * 60).toFixed(3);
  return `${deg}° ${min}' ${dir}`;
}

export function interpRoute(wps: [number, number][], t: number): [number, number] {
  if (wps.length === 1) return wps[0];
  const totalSegs = wps.length - 1;
  const idx  = Math.min(Math.floor(t * totalSegs), totalSegs - 1);
  const frac = t * totalSegs - idx;
  const [lng0, lat0] = wps[idx];
  const [lng1, lat1] = wps[idx + 1];
  return [lng0 + (lng1 - lng0) * frac, lat0 + (lat1 - lat0) * frac];
}

import * as THREE from 'three';

export function lngLatToVec3(lng: number, lat: number, r = 1): THREE.Vector3 {
  const phi   = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
     r * Math.cos(phi),
     r * Math.sin(phi) * Math.sin(theta),
  );
}

function buildArc(
  from: [number, number],
  to: [number, number],
  segments = 80,
  surfaceR = 1.015,
  liftScale = 0.30,
): THREE.Vector3[] {
  const a = lngLatToVec3(from[0], from[1], surfaceR);
  const b = lngLatToVec3(to[0],   to[1],   surfaceR);
  const midUnit = a.clone().add(b).normalize();
  const lift    = surfaceR + liftScale * a.distanceTo(b) * 0.5;
  const ctrl    = midUnit.multiplyScalar(lift);
  return new THREE.QuadraticBezierCurve3(a, ctrl, b).getPoints(segments);
}

export function buildRouteArcs(
  waypoints: [number, number][],
  segments = 40,
): THREE.Vector3[] {
  if (waypoints.length < 2) return [];
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < waypoints.length - 1; i++) {
    const seg = buildArc(waypoints[i], waypoints[i + 1], segments);
    if (i > 0) seg.shift();
    points.push(...seg);
  }
  return points;
}
