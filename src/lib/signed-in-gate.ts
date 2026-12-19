import type { RateLimiter } from "@/lib/rate-limit"

// Checks that run before an exam server action touches the database: the
// caller must be signed in and under the per-user rate limit. Kept free of
// server-only imports so it can be unit tested and its messages shared with
// the client.

export const SIGN_IN_TO_CHECK_ERROR = "Sign in to check answers"
export const SIGN_IN_TO_SUBMIT_ERROR = "Sign in to submit"
export const RATE_LIMITED_ERROR = "Too many requests. Please wait a minute and try again."

// One budget per user, shared by answer checks and exam submits.
export const EXAM_ACTION_RATE_LIMIT = { limit: 60, windowMs: 60_000 }

export type GateResult = { ok: true; userId: string } | { ok: false; error: string }

export function gateSignedIn(
  userId: string | null | undefined,
  limiter: RateLimiter,
  signInError: string,
  now?: number
): GateResult {
  if (!userId) return { ok: false, error: signInError }
  if (!limiter(userId, now).allowed) return { ok: false, error: RATE_LIMITED_ERROR }
  return { ok: true, userId }
}
