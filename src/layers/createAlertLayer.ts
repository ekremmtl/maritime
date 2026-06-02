import { IconLayer } from '@deck.gl/layers';
import type { Layer } from '@deck.gl/core';
import type { Alert } from '@/types/alerts';
import type { LngLat } from '@/types/vessel';
import { ALERT_SEVERITY_COLORS, withAlpha } from '@/utils/color';

const RING_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><circle cx="32" cy="32" r="28" fill="none" stroke="white" stroke-width="2.5"/></svg>`;
const RING_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(RING_SVG)}`;
const RING_MAPPING = {
  ring: { x: 0, y: 0, width: 64, height: 64, anchorX: 32, anchorY: 32, mask: true },
};

const DOT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><circle cx="32" cy="32" r="26" fill="white"/></svg>`;
const DOT_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(DOT_SVG)}`;
const DOT_MAPPING = {
  dot: { x: 0, y: 0, width: 64, height: 64, anchorX: 32, anchorY: 32, mask: true },
};

const BASE_DIAMETER = 32_000;

interface AlertPoint {
  alertId: string;
  vesselId: string;
  position: LngLat;
  severity: Alert['severity'];
}

interface CreateAlertLayerParams {
  alertPoints: AlertPoint[];
  pulsePhase: number;
  visible: boolean;
}

export function createAlertLayer(params: CreateAlertLayerParams): Layer[] {
  const { alertPoints, pulsePhase, visible } = params;

  if (!alertPoints.length || !visible) return [];

  const ringLayers = ([0, 1 / 3, 2 / 3] as const).map((offset, i) => {
    const phase = (pulsePhase + offset) % 1;
    const scale  = 1 + phase * 1.5;
    const opacity = Math.pow(1 - phase, 2) * 0.85;

    return new IconLayer<AlertPoint>({
      id: `alert-ring-${i}`,
      data: alertPoints,
      visible,
      pickable: false,
      iconAtlas: RING_URL,
      iconMapping: RING_MAPPING,
      getIcon: () => 'ring',
      getPosition: (d) => d.position,
      getSize: BASE_DIAMETER * scale,
      sizeUnits: 'meters',
      sizeMinPixels: 6,
      sizeMaxPixels: 110,
      getColor: (d) => withAlpha(ALERT_SEVERITY_COLORS[d.severity], opacity),
      billboard: true,
      updateTriggers: {
        getSize:  [pulsePhase],
        getColor: [pulsePhase],
      },
    });
  });

  const innerDot = new IconLayer<AlertPoint>({
    id: 'alert-inner-dot',
    data: alertPoints,
    visible,
    pickable: false,
    iconAtlas: DOT_URL,
    iconMapping: DOT_MAPPING,
    getIcon: () => 'dot',
    getPosition: (d) => d.position,
    getSize: 9_000,
    sizeUnits: 'meters',
    sizeMinPixels: 6,
    sizeMaxPixels: 18,
    getColor: (d) => withAlpha(ALERT_SEVERITY_COLORS[d.severity], 0.95),
    billboard: true,
    updateTriggers: {},
  });

  return [...ringLayers, innerDot];
}
