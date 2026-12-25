import { newsletter, unsubscribe } from "./newsletter.ts";
import { validLogo } from "../../../server/brand-validation.ts";
import postgres from "npm:postgres@3.4.7";
import {
  parseOrder,
  historicalOrder,
} from "../../../server/orders-validation.ts";
import { validate } from "../../../server/quotes-validation.ts";
import { states } from "../../../src/models/office.ts";
import { stages, international } from "../../../src/models/quotes.ts";
import { buckets, periods, type Period } from "../../../src/models/traffic.ts";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, {
  prepare: false,
  max: 1,
  idle_timeout: 10,
  connect_timeout: 8,
});
const key = Deno.env.get("MIRAGLOW_QUOTES_KEY");
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type,authorization,x-miraglow-key",
  "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
  "Cache-Control": "no-store",
};
const reply = (status: number, data?: unknown) =>
  data === undefined
    ? new Response(null, { status, headers })
    : Response.json(data, { status, headers });
async function digest(s: string) {
  return Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
    ),
  ).join("-");
}
async function handle(req: Request) {
  const method = req.method;
  if (method === "OPTIONS") return reply(204);
  const url = new URL(req.url);
  const path = url.pathname.replace(
    /^\/(?:functions\/v1\/)?miraglow\/api\//,
    "",
  );
  if (method === "POST" && path.startsWith("newsletter/remove/"))
    return unsubscribe(sql, path.slice("newsletter/remove/".length), reply);
  const now = Date.now();
  if (method === "GET" && path === "logos")
    return reply(200, await sql`select brand,image from miraglow.brand_logos`);
  if (method === "GET" && path === "contact") {
    const [contact] =
      await sql`select phone from miraglow.contact where singleton`;
    return contact ? reply(200, contact) : reply(503);
  }
  if (path === "region")
    return reply(200, { country: req.headers.get("cf-ipcountry") });
  if (path === "traffic/logout") return reply(204);
  const admin = path.startsWith("admin/");
  if (admin && !key) return reply(503);
  const authorized =
    admin &&
    (await digest(req.headers.get("x-miraglow-key") || "")) ===
      (await digest(key!));
  if (!authorized) {
    const group =
      path === "account"
        ? "traffic"
        : admin
          ? "admin"
          : path === "traffic"
            ? "traffic"
            : path === "orders"
              ? "orders"
              : "contact";
    const span = group === "contact" ? 600000 : 60000;
    const ip =
      req.headers.get("cf-connecting-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0] ||
      "unknown";
    const expires = (Math.floor(now / span) + 1) * span;
    const bucket = await digest(ip + group + expires);
    await sql`delete from miraglow.limits where expires <= ${now}`;
    const [rate] =
      await sql`insert into miraglow.limits values(${bucket},${expires},1) on conflict(bucket) do update set hits=miraglow.limits.hits+1 returning hits`;
    if (rate.hits > { admin: 15, traffic: 600, orders: 30, contact: 12 }[group])
      return reply(429);
    if (admin) return reply(401);
  }
  let body;
  if (method === "POST" || method === "PATCH") {
    const raw = await req.text();
    if (raw.length > 65536) return reply(413);
    try {
      body = JSON.parse(raw);
    } catch {
      return reply(400);
    }
    if (!body || typeof body !== "object") return reply(400);
  }
  const bearer = req.headers.get("authorization");
  let uid: string | null = null;
  if (admin || path === "account" || (path === "orders" && bearer)) {
    if (!bearer?.startsWith("Bearer ")) return reply(401);
    const result = await fetch(Deno.env.get("SUPABASE_URL") + "/auth/v1/user", {
      headers: {
        authorization: bearer,
        apikey:
          Deno.env.get("SUPABASE_ANON_KEY") ||
          "sb_publishable_-HhizOXaCPNCQy-Rx1E6Ww_t03dWw3Y",
      },
    });
    if (!result.ok) return reply(401);
    const user = await result.json();
    if (!user.id || !user.email_confirmed_at || !user.email) return reply(403);
    uid = user.id;
    if (admin || path === "account") {
      const isAdmin = !!(
        await sql`select 1 from miraglow.admins where user_id=${uid}`
      ).length;
      if (admin && !isAdmin) return reply(403);
      if (path === "account") {
        const email = user.email.toLowerCase();
        if (method === "GET") {
          const [data] =
            await sql`select profile,panier,favoris from miraglow.profiles where user_id=${uid}`;
          const subscribed = !!(
            await sql`select 1 from miraglow.subscribers where email=${email} and unsubscribed_at is null`
          ).length;
          const orders =
            await sql`select payload,status from miraglow.orders where user_id=${uid} order by created desc`;
          return reply(200, {
            ...data,
            isAdmin,
            subscribed,
            orders: orders.map((o) => ({ ...o.payload, status: o.status })),
          });
        }
        if (method !== "PATCH") return reply(405);
        const { profile, panier, favoris, subscribed } = body;
        if (typeof subscribed === "boolean") {
          if (subscribed)
            await sql`insert into miraglow.subscribers(email) values(${email}) on conflict(email) do update set unsubscribed_at=null where miraglow.subscribers.unsubscribed_at is not null`;
          else
            await sql`update miraglow.subscribers set unsubscribed_at=now() where email=${email}`;
        } else if (profile) {
          const { first, phone, address, avatar } = profile;
          if (
            ![first, phone, address, avatar].every(
              (v) => typeof v === "string",
            ) ||
            first.length > 45 ||
            phone.length > 30 ||
            address.length > 300 ||
            (avatar &&
              !/^data:image\/(jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/.test(avatar))
          )
            return reply(400);
          await sql`insert into miraglow.profiles(user_id,profile) values(${uid},${sql.json({ first, phone, address, avatar })}) on conflict(user_id) do update set profile=excluded.profile`;
        } else if (
          Array.isArray(favoris) &&
          favoris.every((v) => typeof v === "string")
        ) {
          await sql`insert into miraglow.profiles(user_id,favoris) values(${uid},${sql.json(favoris)}) on conflict(user_id) do update set favoris=excluded.favoris`;
        } else if (
          panier &&
          typeof panier === "object" &&
          !Array.isArray(panier) &&
          Object.values(panier).every(
            (n) =>
              typeof n === "number" && Number.isInteger(n) && n > 0 && n <= 99,
          )
        ) {
          await sql`insert into miraglow.profiles(user_id,panier) values(${uid},${sql.json(panier)}) on conflict(user_id) do update set panier=excluded.panier`;
        } else return reply(400);
        return reply(204);
      }
    }
  }
  if (method === "POST") {
    if (path === "orders" || path === "admin/orders/import") {
      const order = admin ? historicalOrder(body) : parseOrder(body);
      if (!order) return reply(400);
      const r =
        await sql`insert into miraglow.orders(id,created,status,payload,user_id) values(${order.id},${order.date},${order.status},${sql.json(JSON.parse(JSON.stringify(order)))},${admin ? null : uid}) on conflict(id) do nothing`;
      return reply(r.count ? 201 : 200, { id: order.id });
    }
    if (path === "newsletter") {
      const email = body.email;
      if (
        typeof email !== "string" ||
        email.length > 254 ||
        !/^([^@,<>\s]+)@[^@,<>\s]+\.[^@,<>\s]+$/.test(email)
      )
        return reply(400);
      await sql`insert into miraglow.subscribers(email) values(${email.toLowerCase()}) on conflict do nothing`;
      return reply(201);
    }
    if (path === "quotes") {
      const q = validate(body);
      if (!q) return reply(400);
      const reference = "MG-" + crypto.randomUUID().slice(0, 13).toUpperCase();
      const { lines, ...rest } = q;
      await sql`delete from miraglow.quotes where created<timezone('utc',now())-interval '30 days'`;
      await sql`insert into miraglow.quotes(reference,payload) values(${reference},${sql.json({ ...rest, items: lines, base: "XAF" })})`;
      return reply(201, { reference, total: q.total });
    }
    if (path === "traffic") {
      const { token, view } = body;
      if (
        typeof token !== "string" ||
        !/^[0-9a-f]{24}$/.test(token) ||
        typeof view !== "boolean"
      )
        return reply(400);
      await sql.begin(async (tx) => {
        await tx`delete from miraglow.presence where last_seen<=${now - 1800000}`;
        const fresh =
          await tx`insert into miraglow.presence values(${token},${now}) on conflict do nothing`;
        if (!fresh.count)
          await tx`update miraglow.presence set last_seen=greatest(last_seen,${now}) where token=${token}`;
        if (view || fresh.count) {
          await tx`delete from miraglow.traffic where at<${now - 367 * 86400000}`;
          await tx`insert into miraglow.traffic as t values(${Math.floor(now / 60000) * 60000},${Number(view)},${fresh.count}) on conflict(at) do update set views=t.views+excluded.views, visits=t.visits+excluded.visits`;
        }
      });
      return reply(204);
    }
  }
  if (!authorized) return reply(404);
  if (path === "admin/newsletter") return newsletter(sql, method, body, reply);
  if (method === "PATCH" && path === "admin/logos") {
    const { brand, image } = body;
    if (!validLogo(brand, image)) return reply(400);
    if (image === null)
      await sql`delete from miraglow.brand_logos where brand=${brand}`;
    else
      await sql`insert into miraglow.brand_logos values (${brand},${image}) on conflict(brand) do update set image=excluded.image`;
    return reply(204);
  }
  if (method === "PATCH" && path === "admin/contact") {
    const phone = typeof body.phone === "string" && international(body.phone);
    if (!phone) return reply(400);
    const [saved] =
      await sql`update miraglow.contact set phone=${phone} where singleton returning phone`;
    return saved ? reply(200, saved) : reply(503);
  }
  if (method === "GET") {
    if (path === "admin/orders") {
      const rows =
        await sql`select payload,status from miraglow.orders order by created desc`;
      return reply(
        200,
        rows.map((r) => ({ ...r.payload, status: r.status })),
      );
    }
    if (path === "admin/quotes") {
      await sql`delete from miraglow.quotes where created<timezone('utc',now())-interval '30 days'`;
      const rows =
        await sql`select reference,created::text,status,reply,payload from miraglow.quotes order by created desc`;
      return reply(
        200,
        rows.map(({ payload, ...r }) => ({ ...payload, ...r })),
      );
    }
    if (path === "admin/traffic") {
      const period = url.searchParams.get("period") as Period;
      if (!Object.hasOwn(periods, period)) return reply(400);
      const { starts, bars, end } = buckets(period, now);
      const [live] =
        await sql`select count(*)::int as active from miraglow.presence where last_seen>${now - 60000}`;
      const rows =
        await sql`select width_bucket(at,${sql.array(starts)}::bigint[]) as i,sum(views)::int as views,sum(visits)::int as visits from miraglow.traffic where at>=${starts[0]} and at<${end} group by 1`;
      let views = 0,
        visits = 0;
      for (const r of rows) {
        Object.assign(bars[r.i - 1], { views: r.views, visits: r.visits });
        views += r.views;
        visits += r.visits;
      }
      return reply(200, { active: live.active, bars, views, visits });
    }
  }
  if (method === "PATCH") {
    const id = path.split("/")[2];
    if (path.startsWith("admin/orders/") && states.includes(body.status)) {
      const r =
        await sql`update miraglow.orders set status=${body.status} where id=${id}`;
      return reply(r.count ? 204 : 404);
    }
    if (
      path.startsWith("admin/quotes/") &&
      stages.includes(body.status) &&
      typeof body.reply === "string" &&
      body.reply.length <= 3000
    ) {
      const r =
        await sql`update miraglow.quotes set status=${body.status},reply=${body.reply} where reference=${id}`;
      return reply(r.count ? 204 : 404);
    }
    return reply(400);
  }
  return reply(404);
}
Deno.serve(async (req) => {
  try {
    return await handle(req);
  } catch (e) {
    console.error("Miraglow", e instanceof Error ? e.name : "error");
    return reply(500);
  }
});
