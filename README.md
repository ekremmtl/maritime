# Maritime

A maritime vessel-tracking demo built with React, TypeScript and WebGL. Shows ship trajectories on a 2D satellite map and a 3D globe, with timeline playback and a simulated AIS data stream.

![React](https://img.shields.io/badge/React-18-61dafb) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6) ![deck.gl](https://img.shields.io/badge/deck.gl-9-e35f00) ![Three.js](https://img.shields.io/badge/Three.js-r168-000) ![MapLibre GL](https://img.shields.io/badge/MapLibre_GL-4.7-396cb2)

<table>
  <tr>
    <td><img src="public/screenshot/screenshot-2d.png" alt="2D map" width="100%"/></td>
    <td><img src="public/screenshot/screenshot-3d.png" alt="3D globe" width="100%"/></td>
  </tr>
  <tr>
    <td align="center"><sub>2D map — Esri satellite + deck.gl</sub></td>
    <td align="center"><sub>3D globe — Three.js</sub></td>
  </tr>
</table>

## Stack

| Layer            | Technology                          |
| ---------------- | ----------------------------------- |
| UI               | React 18 + TypeScript               |
| 2D map           | MapLibre GL JS 4.7 (Esri tiles)     |
| 3D globe         | Three.js / React Three Fiber        |
| WebGL overlays   | deck.gl 9                           |
| State            | Zustand                             |
| Styling          | Tailwind CSS                        |

## Features

- **2D map** — Esri satellite tiles with deck.gl overlays: vessel trails, heading icons, density heatmap, route paths, alert rings
- **3D globe** — Three.js sphere with NASA Blue Marble texture and vessel arcs
- **Clustering** — vessels group into clusters when zoomed out, individual icons appear when zoomed in
- **Timeline playback** — scrub through the simulation at 0.1×–100× speed
- **AIS stream** — frontend-only, no backend. `FakeAISWebSocket` mimics the native `WebSocket` API and is driven by the local simulation; swap in a real endpoint by replacing the constructor
- **Alerts** — collision risk, geofence breach and route deviation, shown in the side panel

## Getting Started

```bash
npm install
npm run dev
```

## Project Structure

```
src/
├── components/   layout, map, globe, sidebar, timeline, ui
├── hooks/        useAnimation, useAISStream, useMapOverlay, usePerformance
├── layers/       deck.gl layer factories
├── services/     aisStream.ts (WebSocket mock)
├── stores/       Zustand stores
└── data/         vessels, routes, trajectories
```

## Notes

- **Interleaved deck.gl** — deck.gl renders into MapLibre's WebGL context, so both share one render pass.
- **AIS stream** — `FakeAISWebSocket` matches the native `WebSocket` interface (`onopen`/`onmessage`/`onclose`/`readyState`), so wiring up a real feed is a one-line change.
- **Globe screenshots** — the R3F canvas uses `preserveDrawingBuffer` so `canvas.toBlob()` can capture the frame.
