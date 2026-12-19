import type { RateLimiter } from "@/lib/rate-limit"

// Checks that run before checkPracticeAnswer touches the database. Kept free of
// server-only imports so it can be unit tested and its messages shared with
// the client.

export const SIGN_IN_REQUIRED_ERROR = "Sign in to check answers"
export const RATE_LIMITED_ERROR = "Too many answers checked. Please wait a minute and try again."

export const PRACTICE_ANSWER_RATE_LIMIT = { limit: 60, windowMs: 60_000 }

export type GateResult = { ok: true } | { ok: false; error: string }

export function gatePracticeAnswer(
  userId: string | null | undefined,
  limiter: RateLimiter,
  now?: number
): GateResult {
  if (!userId) return { ok: false, error: SIGN_IN_REQUIRED_ERROR }
  if (!limiter(userId, now).allowed) return { ok: false, error: RATE_LIMITED_ERROR }
  return { ok: true }
}
