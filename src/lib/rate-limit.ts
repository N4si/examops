// Sliding-window rate limiting.
//
// slidingWindow() is pure: it takes the timestamps already recorded for a key
// and returns whether this call is allowed plus the timestamps to store next.
// createInMemoryRateLimiter() wraps it with a Map for use in a single server
// process. In-memory state is per instance: on serverless hosts each warm
// instance keeps its own counts, so this is a best-effort limit until a shared
// store is chosen.

export type RateLimitOptions = {
  limit: number
  windowMs: number
}

export type RateLimitResult = {
  allowed: boolean
  remaining: number
  retryAfterMs: number
}

export function slidingWindow(
  timestamps: readonly number[],
  now: number,
  { limit, windowMs }: RateLimitOptions
): RateLimitResult & { timestamps: number[] } {
  const recent = timestamps.filter((t) => t > now - windowMs)

  if (recent.length >= limit) {
    const oldest = Math.min(...recent)
    return {
      allowed: false,
      remaining: 0,
      retryAfterMs: Math.max(0, oldest + windowMs - now),
      timestamps: recent,
    }
  }

  const next = [...recent, now]
  return {
    allowed: true,
    remaining: limit - next.length,
    retryAfterMs: 0,
    timestamps: next,
  }
}

export type RateLimiter = (key: string, now?: number) => RateLimitResult

export function createInMemoryRateLimiter(options: RateLimitOptions): RateLimiter {
  const store = new Map<string, number[]>()
  let lastSweep = 0

  return (key, now = Date.now()) => {
    // Drop idle keys at most once per window so the map can't grow forever.
    if (now - lastSweep >= options.windowMs) {
      store.forEach((ts, k) => {
        if (ts.every((t) => t <= now - options.windowMs)) store.delete(k)
      })
      lastSweep = now
    }

    const { timestamps, ...result } = slidingWindow(store.get(key) ?? [], now, options)
    store.set(key, timestamps)
    return result
  }
}
