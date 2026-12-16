import "server-only";

import { headers } from "next/headers";

type Bucket = { count: number; resetAt: number };
type LimiterCache = typeof globalThis & { nutriquestRateLimits?: Map<string, Bucket> };
const store = ((globalThis as LimiterCache).nutriquestRateLimits ??= new Map());

/** Best-effort client address: Cloudflare's header first, then the usual proxy headers. */
export async function clientIp() {
  const h = await headers();
  return (
    h.get("cf-connecting-ip") ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "local"
  );
}

/**
 * Fixed-window limiter kept in memory (the app runs as one process). Returns false once `limit`
 * hits within `windowMs` have been used for this key.
 */
export function takeToken(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (store.size > 5000) {
    for (const [k, bucket] of store) if (bucket.resetAt <= now) store.delete(k);
  }
  const bucket = store.get(key);
  if (!bucket || bucket.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}
