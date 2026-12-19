import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  gatePracticeAnswer,
  PRACTICE_ANSWER_RATE_LIMIT,
  RATE_LIMITED_ERROR,
  SIGN_IN_REQUIRED_ERROR,
} from "./practice-answer-gate"
import { createInMemoryRateLimiter, type RateLimiter } from "./rate-limit"

describe("gatePracticeAnswer", () => {
  it("rejects a signed-out caller without using the rate limit", () => {
    let calls = 0
    const limiter: RateLimiter = () => {
      calls++
      return { allowed: true, remaining: 59, retryAfterMs: 0 }
    }
    for (const userId of [undefined, null, ""]) {
      assert.deepEqual(gatePracticeAnswer(userId, limiter), {
        ok: false,
        error: SIGN_IN_REQUIRED_ERROR,
      })
    }
    assert.equal(calls, 0)
  })

  it("allows a signed-in caller under the limit", () => {
    const limiter = createInMemoryRateLimiter(PRACTICE_ANSWER_RATE_LIMIT)
    assert.deepEqual(gatePracticeAnswer("user-1", limiter, 0), { ok: true })
  })

  it("rejects the 61st call within a minute for the same user", () => {
    const limiter = createInMemoryRateLimiter(PRACTICE_ANSWER_RATE_LIMIT)
    for (let i = 0; i < 60; i++) {
      assert.deepEqual(gatePracticeAnswer("user-1", limiter, i), { ok: true })
    }
    assert.deepEqual(gatePracticeAnswer("user-1", limiter, 60), {
      ok: false,
      error: RATE_LIMITED_ERROR,
    })
    assert.deepEqual(gatePracticeAnswer("user-2", limiter, 60), { ok: true })
  })
})
