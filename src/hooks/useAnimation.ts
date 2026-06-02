import { useCallback, useEffect, useRef } from 'react';
import type { MapboxOverlay } from '@deck.gl/mapbox';
import type { Layer } from '@deck.gl/core';
import { useTimelineStore } from '@/stores/useTimelineStore';
import { useDataStore } from '@/stores/useDataStore';
import { useUIStore, buildFilteredVesselIds } from '@/stores/useUIStore';
import { useAlertStore } from '@/stores/useAlertStore';
import { interpolateVesselState } from '@/utils/geo';
import { createTripsLayer } from '@/layers/createTripsLayer';
import { createScatterplotLayer } from '@/layers/createScatterplotLayer';
import { createIconLayer } from '@/layers/createIconLayer';
import { createAlertLayer } from '@/layers/createAlertLayer';
import { createClusterLayer } from '@/layers/createClusterLayer';
import { useViewportStore } from '@/stores/useViewportStore';
import type { LngLat } from '@/types/vessel';
import { SIMULATION_DURATION } from '@/data/trajectories';

const TRAIL_LENGTH = 900;
const UI_SYNC_INTERVAL = 15;
const ALERT_SYNC_INTERVAL = 30;
const PULSE_PERIOD = 90;
const TIME_DIRTY_THRESHOLD = 0.02;

export function useAnimation(
  overlayRef: React.RefObject<MapboxOverlay | null>,
): { currentTimeRef: React.RefObject<number> } {
  const currentTimeRef = useRef<number>(useTimelineStore.getState().currentTime);
  const lastRafTimeRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const frameCountRef = useRef<number>(0);
  const pulsePhaseRef = useRef<number>(0);
  const lastRenderedTimeRef = useRef<number>(-1);

  const isPlayingRef = useRef<boolean>(false);
  const playbackSpeedRef = useRef<number>(1);

  const isPlaying = useTimelineStore((s) => s.isPlaying);
  const playbackSpeed = useTimelineStore((s) => s.playbackSpeed);
  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);
  useEffect(() => { playbackSpeedRef.current = playbackSpeed; }, [playbackSpeed]);

  const setCurrentTime = useTimelineStore((s) => s.setCurrentTime);
  const syncAlerts = useAlertStore((s) => s.syncAlerts);

  const setTimeExternal = useCallback((t: number) => {
    currentTimeRef.current = Math.max(0, Math.min(t, SIMULATION_DURATION));
    setCurrentTime(currentTimeRef.current);
  }, [setCurrentTime]);

  (currentTimeRef as React.RefObject<number> & { setTime?: (t: number) => void }).setTime =
    setTimeExternal;

  const tick = useCallback(
    (rafTime: number) => {
      const overlay = overlayRef.current;
      if (!overlay) {
        rafIdRef.current = requestAnimationFrame(tick);
        return;
      }

      if (lastRafTimeRef.current !== null && isPlayingRef.current) {
        const deltaMs = rafTime - lastRafTimeRef.current;
        const deltaSim = (deltaMs / 1000) * playbackSpeedRef.current;
        currentTimeRef.current = Math.min(
          currentTimeRef.current + deltaSim,
          SIMULATION_DURATION,
        );

        if (currentTimeRef.current >= SIMULATION_DURATION) {
          useTimelineStore.setState({ isPlaying: false });
          isPlayingRef.current = false;
        }
      }
      lastRafTimeRef.current = rafTime;

      const simTime = currentTimeRef.current;
      frameCountRef.current++;

      // Skip expensive GPU work when paused and time hasn't changed
      const timeDelta = Math.abs(simTime - lastRenderedTimeRef.current);
      if (!isPlayingRef.current && timeDelta < TIME_DIRTY_THRESHOLD) {
        rafIdRef.current = requestAnimationFrame(tick);
        return;
      }
      lastRenderedTimeRef.current = simTime;

      pulsePhaseRef.current = (frameCountRef.current % PULSE_PERIOD) / PULSE_PERIOD;

      const { vessels, tripData } = useDataStore.getState();
      const { selectedVesselId, activeFilters, layerVisibility, soloVesselId } = useUIStore.getState();
      const filteredVesselIds = buildFilteredVesselIds(vessels, activeFilters, soloVesselId);

      const currentPositions = new Map<string, LngLat>();
      const currentHeadings = new Map<string, number>();
      for (const vessel of vessels) {
        if (!filteredVesselIds.has(vessel.id)) continue;
        const state = interpolateVesselState(vessel.trajectory, simTime);
        if (state) {
          currentPositions.set(vessel.id, state.position);
          currentHeadings.set(vessel.id, state.heading);
        }
      }

      const timeBucket = Math.floor(simTime * 2);
      const zoom = useViewportStore.getState().zoom ?? 3;

      // Zoom thresholds for cluster ↔ individual transition
      const CLUSTER_MAX_ZOOM = 4.0;  // below this: clusters only
      const DETAIL_MIN_ZOOM  = 5.5;  // above this: individuals only
      const showClusters   = zoom < DETAIL_MIN_ZOOM;
      const showIndividuals = zoom >= CLUSTER_MAX_ZOOM;

      const tripsLayer = createTripsLayer({
        tripData,
        currentTime: simTime,
        filteredVesselIds,
        trailLength: TRAIL_LENGTH,
        visible: layerVisibility.trips,
      });

      const scatterLayers = createScatterplotLayer({
        vessels,
        currentPositions,
        selectedVesselId,
        filteredVesselIds,
        visible: layerVisibility.scatter && showIndividuals,
        timeBucket,
      });

      const iconLayer = createIconLayer({
        vessels,
        currentPositions,
        currentHeadings,
        selectedVesselId,
        filteredVesselIds,
        visible: layerVisibility.icons && showIndividuals,
        timeBucket,
      });

      const clusterLayers = createClusterLayer({
        vessels,
        positions: currentPositions,
        filteredVesselIds,
        zoom,
        visible: layerVisibility.scatter && showClusters,
      });

      const { activeAlerts } = useAlertStore.getState();
      const alertPoints = activeAlerts.map((alert) => {
        const vessel = vessels.find((v) => v.id === alert.vesselId);
        const pos = currentPositions.get(alert.vesselId) ??
          vessel?.trajectory[0]?.position ?? [0, 0] as LngLat;
        return { alertId: alert.id, vesselId: alert.vesselId, position: pos as LngLat, severity: alert.severity };
      });

      const alertLayers = createAlertLayer({
        alertPoints,
        pulsePhase: pulsePhaseRef.current,
        visible: layerVisibility.alerts,
      });

      const staticLayers: Layer[] =
        ((overlay as unknown as { _staticLayers?: Layer[] })._staticLayers) ?? [];

      const timeLayers: Layer[] = [
        tripsLayer,
        ...clusterLayers,
        ...scatterLayers,
        iconLayer,
        ...alertLayers,
      ];

      overlay.setProps({ layers: [...staticLayers, ...timeLayers] });

      if (frameCountRef.current % UI_SYNC_INTERVAL === 0) {
        setCurrentTime(simTime);
      }

      if (frameCountRef.current % ALERT_SYNC_INTERVAL === 0) {
        syncAlerts(simTime);
      }

      rafIdRef.current = requestAnimationFrame(tick);
    },
    [overlayRef, setCurrentTime, syncAlerts],
  );

  useEffect(() => {
    rafIdRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
    };
  }, [tick]);

  return { currentTimeRef };
}
