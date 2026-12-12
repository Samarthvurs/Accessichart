import { mkdir, writeFile } from "node:fs/promises";
import { defineConfig } from "tsup";
import { STYLES } from "./src/theme/styles";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  target: "es2020",
  treeshake: true,
  // Ship the stylesheet as a standalone file for strict-CSP setups (SPEC section 5, API rules).
  // It is generated from the theme tokens, the same source the injected <style> uses.
  onSuccess: async () => {
    await mkdir("dist", { recursive: true });
    await writeFile("dist/styles.css", STYLES);
  },
});
