import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import { useViewportStore } from "@/stores/useViewportStore";
import { useUIStore } from "@/stores/useUIStore";
import { useDataStore } from "@/stores/useDataStore";
import { useMapOverlay } from "@/hooks/useMapOverlay";
import { useAnimation } from "@/hooks/useAnimation";
import { useDeckLayers } from "@/hooks/useDeckLayers";
import { useVesselPicking } from "@/hooks/useVesselPicking";
import { interpolateVesselState } from "@/utils/geo";

const MAP_STYLE = {
  version: 8 as const,
  sources: {
    "esri-satellite": {
      type: "raster" as const,
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution:
        "Tiles &copy; Esri &mdash; Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community",
    },
    "esri-labels": {
      type: "raster" as const,
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 19,
    },
  },
  layers: [
    {
      id: "esri-satellite-layer",
      type: "raster" as const,
      source: "esri-satellite",
      paint: {
        "raster-brightness-max": 0.7,
        "raster-saturation": 0.25,
        "raster-contrast": 0.15,
        "raster-hue-rotate": 10,
      },
    },
    {
      id: "esri-labels-layer",
      type: "raster" as const,
      source: "esri-labels",
      paint: {
        "raster-opacity": 0.85,
      },
    },
  ],
};

export default function MapCanvas() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const setViewport = useViewportStore((s) => s.setViewport);
  const { onVesselClick, onVesselHover } = useVesselPicking();

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: MAP_STYLE,
      center: [25, 35],
      zoom: 3,
      minZoom: 1.5,
      maxZoom: 18,
      renderWorldCopies: false,
      bearing: 0,
      pitch: 0,
      antialias: true,
      preserveDrawingBuffer: true,
    });

    mapRef.current = map;
    (window as any).__mapRef = mapRef;

    map.on("move", () => {
      const center = map.getCenter();
      setViewport({
        longitude: center.lng,
        latitude: center.lat,
        zoom: map.getZoom(),
        bearing: map.getBearing(),
        pitch: map.getPitch(),
      });
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [setViewport]);

  const overlayRef = useMapOverlay(
    mapRef as React.RefObject<maplibregl.Map | null>,
    {
      onClick: (info) => onVesselClick(info as any),
      onHover: (info) => onVesselHover(info as any),
      getCursor: ({ isHovering }) => (isHovering ? "pointer" : "grab"),
    },
  );

  const { currentTimeRef } = useAnimation(overlayRef as any);

  const selectedVesselId = useUIStore((s) => s.selectedVesselId);

  useEffect(() => {
    if (!selectedVesselId || !mapRef.current) return;
    const { vessels } = useDataStore.getState();
    const vessel = vessels.find((v) => v.id === selectedVesselId);
    if (!vessel) return;

    const state = interpolateVesselState(
      vessel.trajectory,
      currentTimeRef.current ?? 0,
    );
    if (!state) return;

    mapRef.current.flyTo({
      center: state.position as [number, number],
      zoom: Math.max(mapRef.current.getZoom(), 7),
      duration: 1200,
      easing: (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
    });
  }, [selectedVesselId]);

  const staticLayers = useDeckLayers();

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;
    (overlay as any)._staticLayers = staticLayers;
  }, [overlayRef, staticLayers]);

  useEffect(() => {
    (window as any).__maritimeCurrentTimeRef = currentTimeRef;
  }, [currentTimeRef]);

  return (
    <div className="absolute inset-0 top-12 bottom-0 w-full bg-[#0a1628]">
      <div
        ref={mapContainerRef}
        className="absolute inset-0 w-full h-full"
        aria-label="Maritime geospatial map"
      />

      <div
        className="absolute inset-0 pointer-events-none rounded-none"
        style={{
          boxShadow:
            "inset 0 0 90px 30px rgba(8, 20, 50, 0.60), inset 0 0 30px 0px rgba(180, 210, 240, 0.06)",
        }}
        aria-hidden
      />
    </div>
  );
}
