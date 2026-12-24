import { createServer as createHttpServer } from "node:http";
import express from "express";
import { rateLimit } from "express-rate-limit";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { database, validate } from "./quotes.ts";
const app = express();
const httpServer = createHttpServer(app);
const db = database();
db.exec(
  "CREATE TABLE IF NOT EXISTS subscribers(email TEXT PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP)",
);
app.post(
  "/api/newsletter",
  rateLimit({ windowMs: 600000, limit: 12 }),
  express.json({ limit: "1kb" }),
  (req, res) => {
    const email = req.body?.email;
    if (
      typeof email !== "string" ||
      email.length > 254 ||
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
    ) {
      res.sendStatus(400);
      return;
    }
    db.prepare("INSERT OR IGNORE INTO subscribers(email) VALUES (?)").run(
      email.toLowerCase(),
    );
    res.sendStatus(201);
  },
);
const dev = process.argv.includes("--dev");
app.disable("x-powered-by");
app.get("/api/region", (req, res) => {
  const country =
    req.get("cf-ipcountry") ||
    req.get("x-vercel-ip-country") ||
    req.get("cloudfront-viewer-country");
  res
    .set("Cache-Control", "private, no-store")
    .json({ country: country && /^[A-Z]{2}$/.test(country) ? country : null });
});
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
      "INSERT INTO quotes(reference,email,items,total,currency,base) VALUES (?,?,?,?,?,'XAF')",
    ).run(reference, q.email, JSON.stringify(q.lines), q.total, q.currency);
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
      hmr: { server: httpServer },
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
httpServer.listen(port, process.env.HOST || "127.0.0.1", () =>
  console.log("Miraglow · port " + port),
);
