import { validLogo } from "./brand-validation.ts";
import {
  historicalOrder,
  initOrders,
  insertOrder,
  listOrders,
  parseOrder,
} from "./orders.ts";
import { states, defaultPhone } from "../src/models/office.ts";
import { initTraffic, record, report } from "./traffic.ts";
import { periods, type Period } from "../src/models/traffic.ts";
import { developmentKey } from "./dev-key.ts";
import { stages, international } from "../src/models/quotes.ts";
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
      "INSERT INTO quotes(reference,email,items,total,currency,phone,note,base) VALUES (?,?,?,?,?,?,?,'XAF')",
    ).run(
      reference,
      q.email,
      JSON.stringify(q.lines),
      q.total,
      q.currency,
      q.phone,
      q.note,
    );
    res.status(201).json({ reference, total: q.total });
  },
);
initTraffic(db);
app.post(
  "/api/traffic",
  rateLimit({ windowMs: 60000, limit: 600 }),
  express.json({ limit: "1kb" }),
  (req, res) => {
    const { token, view } = req.body ?? {};
    if (
      typeof token !== "string" ||
      !/^[0-9a-f]{24}$/.test(token) ||
      typeof view !== "boolean"
    ) {
      res.sendStatus(400);
      return;
    }
    record(db, token, view);
    res.sendStatus(204);
  },
);
const key = process.env.MIRAGLOW_QUOTES_KEY || (dev ? developmentKey() : "");
// Traffic-only sessions never grant access to customer details.
const sessions = new Map<string, number>();
function sessionId(cookie = "") {
  return (
    cookie
      .split("; ")
      .find((v) => v.startsWith("mgTraffic="))
      ?.slice(10) ?? ""
  );
}
const cookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: !dev,
  path: "/api",
};
app.post("/api/traffic/logout", (req, res) => {
  sessions.delete(sessionId(req.get("cookie")));
  res.clearCookie("mgTraffic", cookieOptions).sendStatus(204);
});
app.use(
  [
    "/api/admin/contact",
    "/api/admin/logos",
    "/api/admin/quotes",
    "/api/admin/traffic",
    "/api/admin/orders",
  ],
  rateLimit({
    windowMs: 60000,
    limit: 15,
    skipSuccessfulRequests: true,
    skip: (req) =>
      req.originalUrl.startsWith("/api/admin/traffic") &&
      !req.get("Authorization"),
  }),
  (req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    if (!key) {
      res.sendStatus(503);
      return;
    }
    const traffic = req.originalUrl.split("?")[0] === "/api/admin/traffic";
    const now = Date.now();
    const authorized = (sessions.get(sessionId(req.get("cookie"))) ?? 0) > now;
    if (traffic && authorized) {
      next();
      return;
    }
    if (req.get("Authorization") !== "Bearer " + key) {
      res.sendStatus(401);
      return;
    }
    if (!authorized) {
      for (const [id, expires] of sessions)
        if (expires <= now) sessions.delete(id);
      const id = randomUUID();
      sessions.set(id, now + 8 * 3600000);
      res.cookie("mgTraffic", id, cookieOptions);
    }
    if (!traffic)
      db.exec("DELETE FROM quotes WHERE created < datetime('now','-30 days')");
    next();
  },
);
db.exec(
  "CREATE TABLE IF NOT EXISTS contact(id INTEGER PRIMARY KEY CHECK(id=1), phone TEXT NOT NULL)",
);
db.prepare("INSERT OR IGNORE INTO contact VALUES (1,?)").run(defaultPhone);
app.get("/api/contact", (_, res) => {
  res
    .set("Cache-Control", "no-store")
    .json(db.prepare("SELECT phone FROM contact WHERE id=1").get());
});
app.patch("/api/admin/contact", express.json({ limit: "1kb" }), (req, res) => {
  const phone =
    typeof req.body?.phone === "string" && international(req.body.phone);
  if (!phone) {
    res.sendStatus(400);
    return;
  }
  db.prepare("UPDATE contact SET phone=? WHERE id=1").run(phone);
  res.json({ phone });
});
db.exec(
  "CREATE TABLE IF NOT EXISTS brand_logos(brand TEXT PRIMARY KEY, image TEXT NOT NULL)",
);
app.get("/api/logos", (_, res) => {
  res
    .set("Cache-Control", "no-store")
    .json(db.prepare("SELECT brand,image FROM brand_logos").all());
});
app.patch("/api/admin/logos", express.json({ limit: "64kb" }), (req, res) => {
  const { brand, image } = req.body ?? {};
  if (!validLogo(brand, image)) {
    res.sendStatus(400);
    return;
  }
  if (image === null)
    db.prepare("DELETE FROM brand_logos WHERE brand=?").run(brand);
  else
    db.prepare("INSERT OR REPLACE INTO brand_logos VALUES (?,?)").run(
      brand,
      image,
    );
  res.sendStatus(204);
});
initOrders(db);
app.post(
  "/api/orders",
  rateLimit({ windowMs: 60000, limit: 30 }),
  express.json({ limit: "64kb" }),
  (req, res) => {
    const order = parseOrder(req.body);
    if (!order) {
      res.sendStatus(400);
      return;
    }
    const created = insertOrder(db, order);
    res.status(created ? 201 : 200).json({ id: order.id });
  },
);
app.post(
  "/api/admin/orders/import",
  express.json({ limit: "64kb" }),
  (req, res) => {
    const order = historicalOrder(req.body);
    if (!order) {
      res.sendStatus(400);
      return;
    }
    insertOrder(db, order);
    res.json({ id: order.id });
  },
);
app.get("/api/admin/orders", (_, res) => {
  res.json(listOrders(db));
});
app.patch(
  "/api/admin/orders/:id",
  express.json({ limit: "1kb" }),
  (req, res) => {
    const status = req.body?.status;
    if (!states.includes(status)) {
      res.sendStatus(400);
      return;
    }
    const result = db
      .prepare("UPDATE orders SET status=? WHERE id=?")
      .run(status, req.params.id);
    res.sendStatus(result.changes ? 204 : 404);
  },
);
app.get("/api/admin/traffic", (req, res) => {
  const period = req.query.period;
  if (typeof period !== "string" || !Object.hasOwn(periods, period)) {
    res.sendStatus(400);
    return;
  }
  res.json(report(db, period as Period));
});
app.get("/api/admin/quotes", (_, res) => {
  res.json(
    db
      .prepare("SELECT * FROM quotes ORDER BY created DESC,rowid DESC")
      .all()
      .map((row) => ({ ...row, items: JSON.parse(String(row.items)) })),
  );
});
app.patch(
  "/api/admin/quotes/:id",
  express.json({ limit: "12kb" }),
  (req, res) => {
    const { status, reply } = req.body ?? {};
    if (
      !stages.includes(status) ||
      typeof reply !== "string" ||
      reply.length > 3000
    ) {
      res.sendStatus(400);
      return;
    }
    const result = db
      .prepare("UPDATE quotes SET status=?,reply=? WHERE reference=?")
      .run(status, reply, req.params.id);
    res.sendStatus(result.changes ? 204 : 404);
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
httpServer.listen(port, process.env.HOST || "127.0.0.1", () => {
  console.log("Miraglow · port " + port);
  if (dev)
    console.log(
      process.env.MIRAGLOW_QUOTES_KEY
        ? "Devis · clé personnalisée MIRAGLOW_QUOTES_KEY active"
        : "Devis · affichez votre clé locale avec npm run quotes:key",
    );
});
