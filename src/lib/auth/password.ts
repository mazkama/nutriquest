import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const keyLength = 64;

export async function passwordHash(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = await derive(password, salt, keyLength) as Buffer;
  return `${salt}:${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, stored?: string) {
  const [salt, hash] = (stored ?? "00000000000000000000000000000000").split(":");
  const actual = await derive(password, salt!, keyLength) as Buffer;
  if (!hash) return false;
  const expected = Buffer.from(hash, "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
