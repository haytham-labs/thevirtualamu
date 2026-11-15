import { defineConfig } from "tsup";

/**
 * The workspace packages ship TypeScript source (so Next.js and tsx can consume
 * them directly). For the production Node bundle we inline them, leaving only
 * real npm deps external.
 */
export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "node20",
  platform: "node",
  clean: true,
  sourcemap: true,
  noExternal: ["@amu/config", "@amu/shared"],
});
