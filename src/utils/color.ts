import type { AlertSeverity } from '@/types/alerts';
import type { VesselStatus, VesselType } from '@/types/vessel';

export function withAlpha(
  rgb: [number, number, number],
  alpha: number,
): [number, number, number, number] {
  return [rgb[0], rgb[1], rgb[2], Math.round(alpha * 255)];
}

export function toCssRgba(rgb: [number, number, number], alpha = 1): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

export const ALERT_SEVERITY_COLORS: Record<AlertSeverity, [number, number, number]> = {
  INFO: [59, 130, 246],
  WARNING: [245, 158, 11],
  CRITICAL: [239, 68, 68],
};

const VESSEL_STATUS_COLORS: Record<VesselStatus, [number, number, number]> = {
  UNDERWAY: [17, 138, 203],
  ANCHORED: [245, 158, 11],
  MOORED: [148, 163, 184],
  RESTRICTED: [239, 68, 68],
  ALERT: [239, 68, 68],
};

export const VESSEL_TYPE_LABELS: Record<VesselType, string> = {
  CARGO: 'Cargo',
  TANKER: 'Tanker',
  CONTAINER: 'Container',
  BULK_CARRIER: 'Bulk Carrier',
  PASSENGER: 'Passenger',
  NAVAL: 'Naval',
  FISHING: 'Fishing',
  TUG: 'Tug',
};

export const VESSEL_STATUS_LABELS: Record<VesselStatus, string> = {
  UNDERWAY: 'Underway',
  ANCHORED: 'Anchored',
  MOORED: 'Moored',
  RESTRICTED: 'Restricted',
  ALERT: 'Alert',
};

export function alertSeverityToTextClass(severity: AlertSeverity): string {
  switch (severity) {
    case 'CRITICAL': return 'text-alert-critical';
    case 'WARNING': return 'text-alert-warning';
    case 'INFO': return 'text-alert-info';
  }
}
