import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 5173,
  },
  test: {
    environment: "jsdom",
    globals: false,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
  build: {
    rollupOptions: {
      output: {
        // Split stable vendor code from app code so route chunks stay small
        // and libraries cache independently of app deploys.
        // Match on module path, not package names: an array entry only catches
        // the exact id it names, so react-dom/client and friends stayed in the
        // app chunk and were re-downloaded on every deploy. Anything else from
        // node_modules lands in "vendor" rather than the app chunk.
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return "vendor-react";
          if (/node_modules\/(leaflet|react-leaflet|leaflet\.markercluster)\//.test(id)) return "vendor-leaflet";
          if (/node_modules\/(recharts|d3-[a-z]+|internmap|decimal\.js-light|victory-vendor)\//.test(id)) return "vendor-charts";
          if (/node_modules\/(motion|framer-motion)\//.test(id)) return "vendor-motion";
        },
      },
    },
  },
});
