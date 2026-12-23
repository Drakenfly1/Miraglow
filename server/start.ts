import express from "express";
import { rateLimit } from "express-rate-limit";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { database, validate } from "./quotes.ts";
const app = express();
const db = database();
const dev = process.argv.includes("--dev");
app.disable("x-powered-by");
app.get("/api/status", (_, res) => res.json({ quotes: true }));
app.post(
  "/api/quotes",
  rateLimit({ windowMs: 600000, limit: 12 }),
  express.json({ limit: "8kb" }),
  (req, res) => {
    const q = validate(req.body);
    if (!q) {
      res.sendStatus(400);
      return;
    }
    const reference = "MG-" + randomUUID().slice(0, 13).toUpperCase();
    db.prepare(
      "DELETE FROM quotes WHERE created < datetime('now','-30 days')",
    ).run();
    db.prepare(
      "INSERT INTO quotes(reference,email,items,total) VALUES (?,?,?,?)",
    ).run(reference, q.email, JSON.stringify(q.lines), q.total);
    res.status(201).json({ reference, total: q.total });
  },
);
app.use("/api", (_, res) => {
  res.sendStatus(404);
});
if (dev) {
  const { createServer } = await import("vite");
  const vite = await createServer({
    server: {
      middlewareMode: true,
      fs: {
        deny: [
          "**/.data/**",
          "**/.env",
          "**/.env.*",
          "**/*.{crt,pem}",
          "**/.git/**",
        ],
      },
    },
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static("dist"));
  app.get("/{*rest}", (req, res) => {
    if (req.accepts("html")) res.sendFile(resolve("dist/index.html"));
    else res.sendStatus(404);
  });
}
const port = Number(process.env.PORT || (dev ? 5173 : 3000));
app.listen(port, process.env.HOST || "127.0.0.1", () =>
  console.log("Miraglow · port " + port),
);
