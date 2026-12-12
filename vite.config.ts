import { resolve } from "node:path";
import { defineConfig } from "vite";

// The demo imports the library from source, so it always shows the current code.
export default defineConfig({
  root: "demo",
  base: "./",
  resolve: {
    alias: { accessichart: resolve(import.meta.dirname, "src/index.ts") },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        main: resolve(import.meta.dirname, "demo/index.html"),
        // Minimal pages with the same data, used only to measure before-and-after scores.
        baseline: resolve(import.meta.dirname, "demo/fixtures/baseline.html"),
        accessible: resolve(import.meta.dirname, "demo/fixtures/accessible.html"),
      },
    },
  },
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
});
