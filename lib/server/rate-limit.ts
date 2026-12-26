import { NextRequest, NextResponse } from "next/server";

/**
 * Fixed-window counters held in memory. Limits are per server process: they
 * reset on restart and are not shared between serverless instances.
 */
const windows = new Map<string, { count: number; resetAt: number }>();
const MAX_KEYS = 10_000;

export interface RateLimitRule {
  key: string;
  limit: number;
  windowMs: number;
}

/**
 * Client address as reported by the hosting proxy. Without a proxy in front,
 * callers can fake these headers, so pair per-IP rules with a shared one.
 */
export function clientIp(req: NextRequest): string {
  return (
    req.headers.get("x-real-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ||
    "unknown"
  );
}

/** Count one attempt against each rule; returns a 429 once any is exhausted. */
export function rateLimit(...rules: RateLimitRule[]): NextResponse | null {
  const now = Date.now();
  if (windows.size >= MAX_KEYS) {
    for (const [key, entry] of windows) {
      if (entry.resetAt <= now) windows.delete(key);
    }
  }

  for (const { key, limit, windowMs } of rules) {
    let entry = windows.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      windows.set(key, entry);
    }
    // Stop at the first exhausted rule, so a blocked caller does not use up
    // the shared allowance listed after its own.
    if (entry.count >= limit) {
      const seconds = Math.ceil((entry.resetAt - now) / 1000);
      const minutes = Math.ceil(seconds / 60);
      return NextResponse.json(
        {
          error: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
        },
        { status: 429, headers: { "Retry-After": String(seconds) } }
      );
    }
    entry.count += 1;
  }
  return null;
}

export function resetRateLimit(...keys: string[]) {
  for (const key of keys) windows.delete(key);
}
