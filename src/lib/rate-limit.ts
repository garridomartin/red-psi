// lib/rate-limit.ts
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, limit: number, windowMs: number) {
    const now = Date.now();
    const b = buckets.get(key);

    if (!b || b.resetAt < now) {
        buckets.set(key, { count: 1, resetAt: now + windowMs });
        return { ok: true, remaining: limit - 1, resetAt: now + windowMs };
    }
    if (b.count >= limit) {
        return { ok: false, remaining: 0, resetAt: b.resetAt };
    }
    b.count++;
    return { ok: true, remaining: limit - b.count, resetAt: b.resetAt };
}
