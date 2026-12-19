import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { createInMemoryRateLimiter, slidingWindow } from "./rate-limit"

const opts = { limit: 3, windowMs: 1000 }

describe("slidingWindow", () => {
  it("allows calls up to the limit", () => {
    let ts: number[] = []
    for (let i = 0; i < 3; i++) {
      const r = slidingWindow(ts, 100 + i, opts)
      assert.equal(r.allowed, true)
      assert.equal(r.remaining, 2 - i)
      ts = r.timestamps
    }
  })

  it("blocks the call over the limit and reports when to retry", () => {
    const r = slidingWindow([100, 200, 300], 400, opts)
    assert.equal(r.allowed, false)
    assert.equal(r.remaining, 0)
    assert.equal(r.retryAfterMs, 700)
    assert.deepEqual(r.timestamps, [100, 200, 300])
  })

  it("allows again once the oldest call leaves the window", () => {
    const r = slidingWindow([100, 200, 300], 1100, opts)
    assert.equal(r.allowed, true)
    assert.deepEqual(r.timestamps, [200, 300, 1100])
  })

  it("does not mutate its input", () => {
    const input = [100]
    slidingWindow(input, 200, opts)
    assert.deepEqual(input, [100])
  })
})

describe("createInMemoryRateLimiter", () => {
  it("allows 60 calls a minute per key and blocks the 61st", () => {
    const limiter = createInMemoryRateLimiter({ limit: 60, windowMs: 60_000 })
    for (let i = 0; i < 60; i++) assert.equal(limiter("u1", 1000 + i).allowed, true)
    assert.equal(limiter("u1", 1060).allowed, false)
    assert.equal(limiter("u2", 1060).allowed, true)
    assert.equal(limiter("u1", 61_000).allowed, true)
  })
})
