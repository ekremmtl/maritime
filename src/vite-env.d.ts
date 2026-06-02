/// <reference types="vite/client" />

interface Window {
  __mapRef?: { current: import('maplibre-gl').Map | null };
  __maritimeCurrentTimeRef?: { current: number };
}
