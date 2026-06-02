export type AlertSeverity = 'INFO' | 'WARNING' | 'CRITICAL';
type AlertType =
  | 'COLLISION_RISK'
  | 'SPEED_VIOLATION'
  | 'ZONE_BREACH'
  | 'ROUTE_DEVIATION'
  | 'COMMS_LOSS';

export interface Alert {
  id: string;
  vesselId: string;
  vesselName: string;
  type: AlertType;
  severity: AlertSeverity;
  message: string;
  triggerTime: number;
  acknowledged: boolean;
}

export interface AlertState {
  allAlerts: Alert[];
  activeAlerts: Alert[];
  acknowledgedIds: Set<string>;
  dismissedFromBanner: Set<string>;
  loadAlerts: () => void;
  syncAlerts: (currentSimTime: number) => void;
  acknowledgeAlert: (id: string) => void;
  clearAcknowledged: () => void;
  dismissFromBanner: (id: string) => void;
}
