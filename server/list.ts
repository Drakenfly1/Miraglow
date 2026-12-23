import { database } from "./quotes.ts";
const db = database();
for (const row of db
  .prepare("SELECT * FROM quotes ORDER BY created DESC")
  .all())
  console.log(JSON.stringify(row));
db.close();
