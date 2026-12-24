import { createRequire } from "node:module";
import { dirname } from "node:path";
import { defineConfig, normalizePath } from "vite";
import react from "@vitejs/plugin-react";

// Resolve the installed package even with hoisted dependencies or Windows paths.
const requireModule = createRequire(import.meta.url);
const runtime = dirname(requireModule.resolve("onnxruntime-web/wasm"));
export default defineConfig({
  plugins: [react()],
  base: "/",
  resolve: { alias: { "/@ort-assets": normalizePath(runtime) } },
});
