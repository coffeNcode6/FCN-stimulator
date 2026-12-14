import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' makes the build work from any sub-path (e.g. GitHub Pages /<repo>/)
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    // The vendor chunk (React + Recharts) is ~560 kB minified (~150 kB gzipped); raise the warning threshold accordingly
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        // Keep third-party libraries in a separate, long-cacheable chunk
        manualChunks: {
          vendor: ['react', 'react-dom', 'recharts'],
        },
      },
    },
  },
});
