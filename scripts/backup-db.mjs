#!/usr/bin/env node
// Make a consistent copy of the NutriQuest database while the app keeps running.
// Usage: node scripts/backup-db.mjs [folder-tujuan]   (bawaan: backups/)
import { existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

const source = resolve(process.env.NUTRIQUEST_DB_PATH || ".data/nutriquest.sqlite");
if (!existsSync(source)) {
  console.error(`Database tidak ditemukan: ${source}`);
  process.exit(1);
}
const folder = resolve(process.argv[2] || "backups");
mkdirSync(folder, { recursive: true, mode: 0o700 });
const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const target = join(folder, `nutriquest-${stamp}.sqlite`);

const db = new DatabaseSync(source);
db.exec("PRAGMA busy_timeout = 5000;");
db.prepare("VACUUM INTO ?").run(target);
db.close();
console.log(`Backup tersimpan: ${target}`);
