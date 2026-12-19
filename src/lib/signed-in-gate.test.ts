import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createInMemoryRateLimiter, type RateLimiter } from "./rate-limit"
import {
  EXAM_ACTION_RATE_LIMIT,
  gateSignedIn,
  RATE_LIMITED_ERROR,
  SIGN_IN_TO_CHECK_ERROR,
  SIGN_IN_TO_SUBMIT_ERROR,
} from "./signed-in-gate"

function countingLimiter() {
  const counter = { calls: 0 }
  const limiter: RateLimiter = () => {
    counter.calls++
    return { allowed: true, remaining: 59, retryAfterMs: 0 }
  }
  return { counter, limiter }
}

for (const [action, signInError] of [
  ["check answer", SIGN_IN_TO_CHECK_ERROR],
  ["submit exam", SIGN_IN_TO_SUBMIT_ERROR],
] as const) {
  describe(`gateSignedIn (${action})`, () => {
    it("rejects a signed-out caller without using the rate limit", () => {
      const { counter, limiter } = countingLimiter()
      for (const userId of [undefined, null, ""]) {
        assert.deepEqual(gateSignedIn(userId, limiter, signInError), {
          ok: false,
          error: signInError,
        })
      }
      assert.equal(counter.calls, 0)
    })

    it("allows a signed-in caller under the limit", () => {
      const limiter = createInMemoryRateLimiter(EXAM_ACTION_RATE_LIMIT)
      assert.deepEqual(gateSignedIn("user-1", limiter, signInError, 0), {
        ok: true,
        userId: "user-1",
      })
    })

    it("rejects the 61st call within a minute for the same user", () => {
      const limiter = createInMemoryRateLimiter(EXAM_ACTION_RATE_LIMIT)
      for (let i = 0; i < 60; i++) {
        assert.equal(gateSignedIn("user-1", limiter, signInError, i).ok, true)
      }
      assert.deepEqual(gateSignedIn("user-1", limiter, signInError, 60), {
        ok: false,
        error: RATE_LIMITED_ERROR,
      })
      assert.equal(gateSignedIn("user-2", limiter, signInError, 60).ok, true)
    })
  })
}

describe("gateSignedIn (shared budget)", () => {
  it("counts answer checks and submits against the same per-user limit", () => {
    const limiter = createInMemoryRateLimiter(EXAM_ACTION_RATE_LIMIT)
    for (let i = 0; i < 60; i++) {
      assert.equal(gateSignedIn("user-1", limiter, SIGN_IN_TO_CHECK_ERROR, i).ok, true)
    }
    assert.deepEqual(gateSignedIn("user-1", limiter, SIGN_IN_TO_SUBMIT_ERROR, 60), {
      ok: false,
      error: RATE_LIMITED_ERROR,
    })
  })
})
