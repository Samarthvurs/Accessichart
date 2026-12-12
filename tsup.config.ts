import { copyFile, mkdir } from "node:fs/promises";
import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  target: "es2020",
  treeshake: true,
  // Ship the stylesheet as a standalone file for strict-CSP setups (SPEC section 5, API rules).
  onSuccess: async () => {
    await mkdir("dist", { recursive: true });
    await copyFile("src/theme/styles.css", "dist/styles.css");
  },
});
