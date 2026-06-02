import { useEffect, useRef } from 'react';
import type { Map as MapLibreMap } from 'maplibre-gl';
import type { MapboxOverlay } from '@deck.gl/mapbox';

interface OverlayEventHandlers {
  onClick?: (info: unknown) => void;
  onHover?: (info: unknown) => void;
  getCursor?: (state: { isHovering: boolean }) => string;
}

export function useMapOverlay(
  mapRef: React.RefObject<MapLibreMap | null>,
  handlers?: OverlayEventHandlers,
): React.RefObject<MapboxOverlay | null> {
  const overlayRef = useRef<MapboxOverlay | null>(null);
  const handlersRef = useRef<OverlayEventHandlers | undefined>(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    let overlay: MapboxOverlay | null = null;

    const initOverlay = async () => {
      const { MapboxOverlay } = await import('@deck.gl/mapbox');
      overlay = new MapboxOverlay({
        interleaved: true,
        layers: [],
        onClick: (info: unknown) => handlersRef.current?.onClick?.(info),
        onHover: (info: unknown) => handlersRef.current?.onHover?.(info),
        getCursor: (state: { isHovering: boolean }) =>
          handlersRef.current?.getCursor?.(state) ?? (state.isHovering ? 'pointer' : 'grab'),
      });

      map.addControl(overlay as unknown as maplibregl.IControl);
      overlayRef.current = overlay;
    };

    if (map.loaded()) {
      initOverlay();
    } else {
      map.once('load', initOverlay);
    }

    return () => {
      if (overlay && map) {
        try {
          map.removeControl(overlay as unknown as maplibregl.IControl);
        } catch {
          // map may already be destroyed
        }
        overlayRef.current = null;
      }
    };
  }, [mapRef]);

  return overlayRef;
}
