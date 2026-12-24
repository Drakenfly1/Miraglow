import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Partagée uniquement entre le serveur de développement et la commande locale.
export function developmentKey() {
  mkdirSync(".data", { recursive: true, mode: 0o700 });
  const path = ".data/quotes-dev.key";
  try {
    writeFileSync(path, randomUUID(), { flag: "wx", mode: 0o600 });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }
  return readFileSync(path, "utf8").trim();
}
