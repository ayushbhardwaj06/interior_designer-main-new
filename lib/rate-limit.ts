/**
 * Best-effort, in-process sliding-window rate limiter.
 *
 * LIMITATION: counters live in a single Node.js process. Multiple server
 * instances (or any serverless/edge deployment) each keep their own window, so
 * a client can get `instances × limit` requests through. This is deliberately
 * dependency-free abuse friction, not a security boundary: put a real limiter
 * at the proxy/CDN layer for multi-instance deployments.
 *
 * The store hangs off `globalThis` so it survives Next.js HMR module reloads.
 */

type Bucket = number[];

type RateLimitStore = Map<string, Bucket>;

const globalForRateLimit = globalThis as unknown as {
  __contactRateLimitStore?: RateLimitStore;
};

/** Hard cap so spoofable keys (e.g. X-Forwarded-For) cannot grow memory forever. */
const STORE_MAX_KEYS = 5_000;

const store: RateLimitStore =
  globalForRateLimit.__contactRateLimitStore ?? new Map<string, Bucket>();

globalForRateLimit.__contactRateLimitStore = store;

export type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

export type RateLimitOptions = {
  limit: number;
  windowMs: number;
  /** Injectable clock, mainly for tests. */
  now?: number;
};

/**
 * Counts one attempt against `key` and reports whether it is allowed.
 * Fails open: an unexpected limiter error must never take down a contact form.
 */
export function consumeRateLimit(
  key: string,
  { limit, windowMs, now = Date.now() }: RateLimitOptions,
): RateLimitResult {
  try {
    const cutoff = now - windowMs;

    // Prune expired timestamps. This also drops keys that have gone quiet so
    // the map tracks active clients rather than every IP ever seen.
    for (const [existingKey, timestamps] of store) {
      const fresh = timestamps.filter((at) => at > cutoff);
      if (fresh.length === 0) {
        store.delete(existingKey);
      } else if (fresh.length !== timestamps.length) {
        store.set(existingKey, fresh);
      }
    }

    // Evict the oldest key if attacker-controlled keys fill the map.
    while (store.size >= STORE_MAX_KEYS) {
      const oldestKey = store.keys().next().value;
      if (oldestKey === undefined) break;
      store.delete(oldestKey);
    }

    const bucket = store.get(key) ?? [];

    if (bucket.length >= limit) {
      const oldest = bucket[0] ?? now;
      return {
        allowed: false,
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((oldest + windowMs - now) / 1000),
        ),
      };
    }

    bucket.push(now);
    store.set(key, bucket);

    return { allowed: true, retryAfterSeconds: 0 };
  } catch {
    // Fail open by design.
    return { allowed: true, retryAfterSeconds: 0 };
  }
}
