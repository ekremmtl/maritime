import { useCallback, useEffect, useRef, useState } from 'react';
import GlobeScene from './GlobeScene';
import GlobeHUD from './GlobeHUD';
import VesselPanel from '@/components/sidebar/VesselPanel';
import AlertPanel from '@/components/sidebar/AlertPanel';
import FilterPanel from '@/components/sidebar/FilterPanel';
import AppHeader from '@/components/layout/AppHeader';
import SplashScreen from '@/components/layout/SplashScreen';
import { useTimelineStore } from '@/stores/useTimelineStore';
import { useUIStore } from '@/stores/useUIStore';
import { SIMULATION_DURATION } from '@/data/trajectories';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useAISStream } from '@/hooks/useAISStream';
import { RAW_ROUTES, VESSEL_ROUTE } from '@/data/routes';
import { interpRoute } from '@/utils/geo';

const FADE_DURATION_MS = 900;

interface GlobeViewProps {
  onReturnToTactical: () => void;
}

export default function GlobeView({ onReturnToTactical }: GlobeViewProps) {
  useKeyboardShortcuts();
  useAISStream();

  const rafRef      = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const [globeReady, setGlobeReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  const handleGlobeReady = useCallback(() => {
    setTimeout(() => setGlobeReady(true), FADE_DURATION_MS);
  }, []);

  const handleGoToVessel = useCallback((vesselId: string) => {
    const { selectVessel, setGlobeFlyTarget } = useUIStore.getState();
    selectVessel(vesselId);
    const routeKey = VESSEL_ROUTE[vesselId];
    const wps = routeKey ? RAW_ROUTES[routeKey] as [number, number][] : null;
    if (wps) {
      const t = Math.max(0, Math.min(1, useTimelineStore.getState().currentTime / SIMULATION_DURATION));
      const [lng, lat] = interpRoute(wps, t);
      setGlobeFlyTarget({ lng, lat });
    }
  }, []);

  useEffect(() => {
    function tick(now: number) {
      const { isPlaying, playbackSpeed, currentTime, setCurrentTime } =
        useTimelineStore.getState();

      if (isPlaying) {
        const delta = lastTimeRef.current > 0 ? (now - lastTimeRef.current) / 1000 : 0;
        const next  = Math.min(currentTime + delta * playbackSpeed, SIMULATION_DURATION);
        if (next !== currentTime) setCurrentTime(next);
        lastTimeRef.current = now;
        rafRef.current = requestAnimationFrame(tick);
      } else {
        lastTimeRef.current = now;
        rafRef.current = window.setTimeout(() => {
          rafRef.current = requestAnimationFrame(tick);
        }, 100) as unknown as number;
      }
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      clearTimeout(rafRef.current);
    };
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden" style={{ background: '#00020c' }}>
      <div className="absolute inset-0">
        <GlobeScene onReady={handleGlobeReady} />
      </div>

      <AppHeader view="3d" onSwitchView={onReturnToTactical} />
      <GlobeHUD />
      <FilterPanel hideLayers />
      <VesselPanel />
      <AlertPanel onGoToVessel={handleGoToVessel} />

      {showSplash && (
        <SplashScreen
          visible={!globeReady}
          onDone={() => setShowSplash(false)}
        />
      )}
    </div>
  );
}
