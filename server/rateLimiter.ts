export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

/**
 * Lightweight in-memory sliding-window per-key rate limiter.
 * Protects the public endpoint within the $5/month budget without external Redis costs.
 */
export function createRateLimiter(options: RateLimiterOptions) {
  const { windowMs, maxRequests } = options;
  const buckets = new Map<string, number[]>();

  function pruneStale(now: number) {
    if (buckets.size < 200) {
      return;
    }
    const cutoff = now - windowMs;
    for (const [key, timestamps] of buckets.entries()) {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) {
        buckets.delete(key);
      } else {
        buckets.set(key, fresh);
      }
    }
  }

  return {
    check(key: string, now = Date.now()): RateLimitResult {
      pruneStale(now);
      const cutoff = now - windowMs;
      const existing = buckets.get(key) ?? [];
      const active = existing.filter((t) => t > cutoff);

      if (active.length >= maxRequests) {
        const oldest = active[0] ?? now;
        const retryAfterMs = Math.max(1000, windowMs - (now - oldest));
        buckets.set(key, active);
        return {
          allowed: false,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
          remaining: 0,
        };
      }

      active.push(now);
      buckets.set(key, active);
      return {
        allowed: true,
        retryAfterSeconds: 0,
        remaining: Math.max(0, maxRequests - active.length),
      };
    },
    reset() {
      buckets.clear();
    },
  };
}
