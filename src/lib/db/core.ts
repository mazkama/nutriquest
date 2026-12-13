import { mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";

type SqlValue = SQLInputValue;
type DatabaseCache = typeof globalThis & { nutriquestDatabases?: Map<string, DatabaseSync> };
const cache = globalThis as DatabaseCache;

export function databasePath() {
  return resolve(process.env.NUTRIQUEST_DB_PATH || ".data/nutriquest.sqlite");
}

export function database() {
  const path = databasePath();
  const instances = cache.nutriquestDatabases ??= new Map();
  const existing = instances.get(path);
  if (existing) return existing;

  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path);
  db.exec("PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  try {
    db.exec("BEGIN IMMEDIATE");
    db.exec(readFileSync(resolve("sqlite/schema.sql"), "utf8"));
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    db.close();
    throw error;
  }
  instances.set(path, db);
  return db;
}

export function all<T>(sql: string, ...params: SqlValue[]): T[] {
  // React Server Components require plain objects. node:sqlite returns rows with a null prototype.
  return database().prepare(sql).all(...params).map((row: object) => ({ ...row })) as T[];
}

export function one<T>(sql: string, ...params: SqlValue[]): T | undefined {
  const row = database().prepare(sql).get(...params);
  return row && ({ ...row } as T);
}

export function write(sql: string, ...params: SqlValue[]) {
  return database().prepare(sql).run(...params);
}

export function transaction<T>(callback: () => T): T {
  const db = database();
  db.exec("BEGIN IMMEDIATE");
  try {
    const value = callback();
    db.exec("COMMIT");
    return value;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
