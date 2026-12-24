import { DatabaseSync } from "node:sqlite";
import { writeFileSync } from "node:fs";

const db = new DatabaseSync(".data/miraglow.sqlite", { readOnly: true });
const lines = ["begin;", "set local standard_conforming_strings = on;"];
function insert(table: string, columns: string, values: unknown[]) {
  const quoted = values.map((v) => "'" + String(v).replaceAll("'", "''") + "'");
  lines.push(
    "insert into miraglow." +
      table +
      "(" +
      columns +
      ") values(" +
      quoted.join(",") +
      ") on conflict do nothing;",
  );
}
function rows(table: string, where = "") {
  if (
    !db
      .prepare("select 1 from sqlite_master where type='table' and name=?")
      .get(table)
  )
    return [];
  return db.prepare("select * from " + table + where).all();
}
for (const r of rows("orders"))
  insert("orders", "id,created,status,payload", [
    r.id,
    r.created,
    r.status,
    r.payload,
  ]);
for (const { reference, created, status, reply, items, ...rest } of rows(
  "quotes",
  " where created>=datetime('now','-30 days')",
)) {
  insert("quotes", "reference,created,status,reply,payload", [
    reference,
    created,
    status ?? "À traiter",
    reply ?? "",
    JSON.stringify({ ...rest, items: JSON.parse(String(items)) }),
  ]);
}
for (const r of rows("subscribers"))
  insert("subscribers", "email,created", [r.email, r.created]);
for (const r of rows("traffic"))
  insert("traffic", "at,views,visits", [r.at, r.views, r.visits]);
lines.push("commit;");
writeFileSync(".data/import-private.sql", lines.join("\n"), {
  mode: 0o600,
  flag: "wx",
});
console.log(lines.length - 3, "lignes exportées dans .data/import-private.sql");
