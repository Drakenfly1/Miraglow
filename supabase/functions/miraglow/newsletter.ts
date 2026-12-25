import type postgres from "npm:postgres@3.4.7";
import {
  parseLetter,
  renderLetter,
  type Letter,
} from "../../../src/models/newsletter.ts";
const apiKey = Deno.env.get("RESEND_API_KEY");
const from = Deno.env.get("NEWSLETTER_FROM");
const site = new URL(
  Deno.env.get("MIRAGLOW_SITE_URL") || "https://miraglow.sites.housedev.fr",
).origin;
const endpoint =
  Deno.env.get("SUPABASE_URL") +
  "/functions/v1/miraglow/api/newsletter/remove/";
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
type SQL = postgres.Sql;
type Reply = (status: number, data?: unknown) => Response;
export async function unsubscribe(sql: SQL, token: string, reply: Reply) {
  if (!uuid.test(token)) return reply(400);
  await sql`update miraglow.subscribers set unsubscribed_at=now() where token=${token} and unsubscribed_at is null`;
  return reply(204);
}
async function send(letter: Letter, to: string, id: string, token?: string) {
  const content = renderLetter(letter, site, token || "test");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: "Bearer " + apiKey,
      "Content-Type": "application/json",
      "Idempotency-Key": id,
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: (token ? "" : "[Test] ") + letter.subject,
      ...content,
      headers: token
        ? {
            "List-Unsubscribe": "<" + endpoint + token + ">",
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          }
        : undefined,
    }),
  });
  if (!response.ok) return false;
  return !!(await response.json()).id;
}
export async function newsletter(
  sql: SQL,
  method: string,
  body: Record<string, unknown> | undefined,
  reply: Reply,
) {
  const configured = !!(from && apiKey && Deno.env.get("SUPABASE_URL"));
  if (method === "GET") {
    const [row] =
      await sql`select count(*)::int as count from miraglow.subscribers where unsubscribed_at is null`;
    const history =
      await sql`select l.id,l.created,l.content->>'subject' as subject,
 count(d.accepted)::int as sent,
 count(*) filter(where d.accepted is null and s.token is not null and s.unsubscribed_at is null)::int as pending
 from miraglow.letters l left join miraglow.deliveries d on l.id=d.letter left join miraglow.subscribers s on s.token=d.recipient group by l.id order by l.created desc limit 30`;
    return reply(200, { configured, count: row.count, history });
  }
  if (method !== "POST" || !body) return reply(400);
  if (!configured) return reply(503);
  const { action, id, email } = body;
  if (typeof id !== "string" || !uuid.test(id)) return reply(400);
  if (action === "test" || action === "create") {
    const content = parseLetter(body.letter);
    if (!content) return reply(400);
    if (action === "test") {
      if (
        typeof email !== "string" ||
        email.length > 254 ||
        !/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(email)
      )
        return reply(400);
      return reply((await send(content, email, "test-" + id)) ? 204 : 502);
    }
    // Freeze recipients once. A retried request cannot add new subscribers.
    await sql`with added as (insert into miraglow.letters(id,content) values(${id},${sql.json(content)}) on conflict do nothing returning id)
 insert into miraglow.deliveries(letter,recipient) select added.id,s.token from added cross join miraglow.subscribers s where unsubscribed_at is null`;
    return reply(201, { id });
  }
  if (action !== "continue") return reply(400);
  const [campaign] =
    await sql`select content from miraglow.letters where id=${id}`;
  if (!campaign) return reply(404);
  for (let i = 0; i < 5; i++) {
    // An interrupted worker can reclaim after one minute, within Resend's idempotency window.
    const [row] = await sql`with next as (
 select d.recipient,s.email from miraglow.deliveries d join miraglow.subscribers s on s.token=d.recipient
 where d.letter=${id} and d.accepted is null and s.unsubscribed_at is null
 and (claimed is null or claimed<now()-interval '1 minute')
 and (first_attempt is null or first_attempt>now()-interval '23 hours')
 order by d.recipient limit 1 for update of d skip locked)
 update miraglow.deliveries d set claimed=now(),first_attempt=coalesce(first_attempt,now()) from next
 where d.letter=${id} and d.recipient=next.recipient returning next.email,d.recipient`;
    if (!row) {
      const [pending] =
        await sql`select 1 from miraglow.deliveries d join miraglow.subscribers s on s.token=d.recipient where letter=${id} and accepted is null and unsubscribed_at is null limit 1`;
      return pending ? reply(409) : reply(200, { done: true });
    }
    if (
      !(await send(
        campaign.content,
        row.email,
        id + "-" + row.recipient,
        row.recipient,
      ))
    )
      return reply(502);
    await sql`update miraglow.deliveries set accepted=now() where letter=${id} and recipient=${row.recipient}`;
    await new Promise((resolve) => setTimeout(resolve, 600));
  }
  return reply(200, { done: false });
}
