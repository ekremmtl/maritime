import type { Vessel, TrajectoryPoint, LngLat } from '@/types/vessel';
import type { TripDatum } from '@/types/layer';
import { smoothRoute } from '@/utils/bezier';
import { bearing, haversineDistance } from '@/utils/geo';
import { VESSEL_DEFINITIONS } from './vessels';
import { RAW_ROUTES } from './routes';

export const SIMULATION_START_EPOCH = 1748268000;
export const SIMULATION_DURATION = 7200;

const BASE_SPEEDS: Record<string, number> = {
  CONTAINER: 18,
  TANKER: 12,
  CARGO: 14,
  BULK_CARRIER: 13,
  PASSENGER: 20,
  NAVAL: 22,
  FISHING: 8,
  TUG: 10,
};

const VESSEL_ROUTE_MAP: Record<string, string> = {
  vessel_001: 'istanbul_izmir',
  vessel_002: 'izmir_istanbul',
  vessel_003: 'rotterdam_hamburg',
  vessel_004: 'hamburg_rotterdam',
  vessel_005: 'singapore_tokyo',
  vessel_006: 'tokyo_singapore',
  vessel_007: 'venice_dubrovnik',
  vessel_008: 'marseille_piraeus',
  vessel_009: 'novorossiysk_istanbul',
  vessel_010: 'piraeus_thessaloniki',
};

function buildTrajectory(
  smoothPath: LngLat[],
  baseSpeed: number,
  totalDuration: number,
): TrajectoryPoint[] {
  const n = smoothPath.length;
  if (n < 2) return [];

  const distances: number[] = [0];
  for (let i = 1; i < n; i++) {
    distances.push(distances[i - 1] + haversineDistance(smoothPath[i - 1], smoothPath[i]));
  }
  const totalDist = distances[distances.length - 1];

  const points: TrajectoryPoint[] = [];
  for (let i = 0; i < n; i++) {
    const t = distances[i] / totalDist;
    const timestamp = t * totalDuration;

    const speedVariation = 1 + 0.08 * Math.sin(i * 0.7 + 0.3);
    const speed = baseSpeed * speedVariation;

    const nextIdx = Math.min(i + 1, n - 1);
    const prevIdx = Math.max(i - 1, 0);
    const headingDir = i < n - 1
      ? bearing(smoothPath[i], smoothPath[nextIdx])
      : bearing(smoothPath[prevIdx], smoothPath[i]);

    points.push({
      position: smoothPath[i],
      timestamp,
      speed: Math.round(speed * 10) / 10,
      heading: Math.round(headingDir * 10) / 10,
    });
  }

  return points;
}

function buildAllData() {
  const vessels: Vessel[] = [];
  const tripData: TripDatum[] = [];
  const trajectoryMap: Record<string, TrajectoryPoint[]> = {};

  for (const def of VESSEL_DEFINITIONS) {
    const routeKey = VESSEL_ROUTE_MAP[def.id];
    const rawWaypoints = RAW_ROUTES[routeKey];
    if (!rawWaypoints) continue;

    const segCount = rawWaypoints.length > 6 ? 12 : 8;
    const smoothPath = smoothRoute(rawWaypoints, segCount);
    const baseSpeed = BASE_SPEEDS[def.type] ?? 14;
    const trajectory = buildTrajectory(smoothPath, baseSpeed, SIMULATION_DURATION);

    trajectoryMap[def.id] = trajectory;

    vessels.push({ ...def, trajectory });

    tripData.push({
      id: def.id,
      path: trajectory.map((p) => p.position),
      timestamps: trajectory.map((p) => p.timestamp),
      color: def.color,
    });
  }

  return { vessels, tripData, trajectoryMap };
}

const built = buildAllData();

export const VESSELS: Vessel[] = built.vessels;
export const TRIP_DATA: TripDatum[] = built.tripData;
export const TRAJECTORY_MAP: Record<string, TrajectoryPoint[]> = built.trajectoryMap;
