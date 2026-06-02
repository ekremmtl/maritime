import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  // Allow Vite to process GLB and HDR binary assets
  assetsInclude: ['**/*.glb', '**/*.gltf', '**/*.hdr'],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'es2022',
    sourcemap: true,
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        // Use a function-based splitter to avoid circular chunk references
        // that arise when 'vendor' and 'three-fiber' share transitive deps.
        manualChunks(id) {
          // deck.gl family — largest, keep isolated
          if (
            id.includes('/deck.gl/') ||
            id.includes('@deck.gl/') ||
            id.includes('/@loaders.gl/') ||
            id.includes('/@math.gl/')
          ) return 'deck-gl';

          // MapLibre
          if (id.includes('/maplibre-gl/') || id.includes('/mapbox-gl/')) return 'maplibre';

          // Three.js + R3F ecosystem — all together to avoid cycle
          if (
            id.includes('/three/') ||
            id.includes('@react-three/fiber') ||
            id.includes('@react-three/drei')
          ) return 'three-fiber';

          // React ecosystem + Zustand
          if (
            id.includes('/react/') ||
            id.includes('/react-dom/') ||
            id.includes('/scheduler/') ||
            id.includes('/zustand/')
          ) return 'vendor';
        },
      },
    },
  },
  optimizeDeps: {
    include: ['deck.gl', '@deck.gl/core', 'maplibre-gl'],
  },
});
