import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const runtime = dirname(
  createRequire(import.meta.url).resolve("onnxruntime-web/wasm"),
);
// Static hosts may rewrite unknown extensions to index.html or cap individual files.
function studioAssets(): Plugin {
  const paths = {
    engine: join(runtime, "ort-wasm-simd-threaded.wasm"),
    model: "public/u2netp.onnx",
  };
  const chunks = new Map<string, string>();
  let dev = false;
  return {
    name: "miraglow-studio",
    resolveId(id) {
      if (id === "virtual:studio") return "\0" + id;
    },
    configureServer(server) {
      dev = true;
      server.middlewares.use((req, res, next) => {
        const text = chunks.get(req.url?.split("?")[0] ?? "");
        if (!text) return next();
        res.setHeader(
          "Content-Type",
          req.url?.endsWith(".js") ? "text/javascript" : "text/plain",
        );
        res.end(text);
      });
    },
    load(id) {
      if (id !== "\0virtual:studio") return;
      const source = readFileSync(
        join(runtime, "ort-wasm-simd-threaded.mjs"),
        "utf8",
      );
      const glue = dev
        ? '"/studio-runtime.js"'
        : "import.meta.ROLLUP_FILE_URL_" +
          this.emitFile({ type: "asset", name: "studio-runtime.js", source });
      if (dev) chunks.set("/studio-runtime.js", source);
      const manifest: Record<string, string[]> = {};
      for (const [name, path] of Object.entries(paths)) {
        const bytes = readFileSync(path);
        const urls: string[] = (manifest[name] = []);
        const step = 3 * 256 * 1024;
        for (let i = 0; i < bytes.length; i += step) {
          const source = bytes.subarray(i, i + step).toString("base64");
          if (dev) {
            const url = "/studio-" + name + "-" + i + ".txt";
            chunks.set(url, source);
            urls.push(JSON.stringify(url));
          } else {
            const ref = this.emitFile({
              type: "asset",
              name: name + ".txt",
              source,
            });
            urls.push("import.meta.ROLLUP_FILE_URL_" + ref);
          }
        }
      }
      return (
        "export const glue=" +
        glue +
        ",engine=[" +
        manifest.engine.join(",") +
        "], model=[" +
        manifest.model.join(",") +
        "]"
      );
    },
  };
}
export default defineConfig({ plugins: [react(), studioAssets()], base: "/" });
