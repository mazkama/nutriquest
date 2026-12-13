#!/usr/bin/env node
// Create (or reset the password of) a staff account in the NutriQuest SQLite database.
// Usage:
//   node scripts/create-admin.mjs <email> "<Nama Lengkap>" [admin|facilitator]
// The password is read from NUTRIQUEST_ADMIN_PASSWORD, or asked interactively (hidden).
import { randomBytes, randomUUID, scrypt } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createInterface } from "node:readline";
import { DatabaseSync } from "node:sqlite";
import { promisify } from "node:util";

const [email, fullName, role = "admin"] = process.argv.slice(2);
if (!email || !fullName || !["admin", "facilitator"].includes(role) || !/^\S+@\S+\.\S+$/.test(email)) {
  console.error('Pemakaian: node scripts/create-admin.mjs <email> "<Nama Lengkap>" [admin|facilitator]');
  process.exit(1);
}

function askHidden(question) {
  return new Promise((done) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (text) => { if (text.startsWith(question)) process.stdout.write(text); };
    rl.question(question, (answer) => { rl.close(); process.stdout.write("\n"); done(answer); });
  });
}

const password = process.env.NUTRIQUEST_ADMIN_PASSWORD || await askHidden("Kata sandi (min. 8 karakter): ");
if (password.length < 8) {
  console.error("Kata sandi minimal 8 karakter.");
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const hash = (await promisify(scrypt)(password, salt, 64)).toString("hex");

const path = resolve(process.env.NUTRIQUEST_DB_PATH || ".data/nutriquest.sqlite");
mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
const db = new DatabaseSync(path);
db.exec("PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
db.exec(readFileSync(resolve("sqlite/schema.sql"), "utf8"));

const existing = db.prepare("SELECT id FROM profiles WHERE email = ?").get(email);
if (existing) {
  db.prepare("UPDATE profiles SET password_hash = ?, full_name = ?, role = ? WHERE id = ?")
    .run(`${salt}:${hash}`, fullName, role, existing.id);
  db.prepare("DELETE FROM sessions WHERE profile_id = ?").run(existing.id);
  db.prepare("DELETE FROM participants WHERE profile_id = ?").run(existing.id);
  console.log(`Akun ${email} diperbarui (peran: ${role}). Sesi lama dikeluarkan.`);
} else {
  db.prepare("INSERT INTO profiles (id, full_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)")
    .run(randomUUID(), fullName, email, `${salt}:${hash}`, role);
  console.log(`Akun ${role} ${email} dibuat di ${path}.`);
}
db.close();
