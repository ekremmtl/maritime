import { useEffect } from 'react';
import { useTimelineStore } from '@/stores/useTimelineStore';
import { useUIStore } from '@/stores/useUIStore';
import { SIMULATION_DURATION } from '@/data/trajectories';

const SCRUB_STEP = 60;

export function useKeyboardShortcuts() {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      switch (e.key) {
        case ' ': {
          e.preventDefault();
          useTimelineStore.getState().togglePlay();
          break;
        }

        case 'Escape': {
          const { closePanel, closeAlertPanel, isAlertPanelOpen, selectVessel } =
            useUIStore.getState();
          closePanel();
          selectVessel(null);
          if (isAlertPanelOpen) closeAlertPanel();
          break;
        }

        case 'ArrowLeft': {
          e.preventDefault();
          const { currentTime, setCurrentTime, setIsPlaying } =
            useTimelineStore.getState();
          const t = Math.max(0, currentTime - SCRUB_STEP);
          _setRafTime(t);
          setCurrentTime(t);
          setIsPlaying(false);
          break;
        }

        case 'ArrowRight': {
          e.preventDefault();
          const { currentTime, setCurrentTime, setIsPlaying } =
            useTimelineStore.getState();
          const t = Math.min(SIMULATION_DURATION, currentTime + SCRUB_STEP);
          _setRafTime(t);
          setCurrentTime(t);
          setIsPlaying(false);
          break;
        }
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
}

function _setRafTime(t: number) {
  const ref = (window as unknown as Record<string, unknown>).__maritimeCurrentTimeRef;
  if (ref && typeof ref === 'object' && 'current' in ref) {
    (ref as { current: number }).current = t;
  }
}
