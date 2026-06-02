import type { Alert } from '@/types/alerts';

export const MOCK_ALERTS: Alert[] = [
  {
    id: 'alert_001',
    vesselId: 'vessel_009',
    vesselName: 'MV CASPIAN WIND',
    type: 'ZONE_BREACH',
    severity: 'CRITICAL',
    message: 'Vessel entered restricted maritime exclusion zone — immediate contact required',
    triggerTime: 420,
    acknowledged: false,
  },
  {
    id: 'alert_002',
    vesselId: 'vessel_002',
    vesselName: 'MT POSEIDON',
    type: 'SPEED_VIOLATION',
    severity: 'WARNING',
    message: 'Speed exceeds 15kt limit in designated slow steaming corridor',
    triggerTime: 900,
    acknowledged: false,
  },
  {
    id: 'alert_003',
    vesselId: 'vessel_002',
    vesselName: 'MT POSEIDON',
    type: 'COLLISION_RISK',
    severity: 'CRITICAL',
    message: 'CPA alert: vessel_001 within 0.8nm — collision avoidance maneuver required',
    triggerTime: 2100,
    acknowledged: false,
  },
  {
    id: 'alert_004',
    vesselId: 'vessel_009',
    vesselName: 'MV CASPIAN WIND',
    type: 'ROUTE_DEVIATION',
    severity: 'WARNING',
    message: 'Significant deviation from declared voyage plan — new waypoints unconfirmed',
    triggerTime: 3600,
    acknowledged: false,
  },
];
