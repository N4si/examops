import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"

import { startOfUtcDay, utcTodayAndYesterday } from "./utc-day"

// Run under a non-UTC zone on purpose: local midnight in Asia/Kolkata (UTC+5:30)
// is a different calendar day from UTC for 5.5 hours of every day.
describe("utc-day (TZ=Asia/Kolkata)", () => {
  const originalTz = process.env.TZ
  before(() => {
    process.env.TZ = "Asia/Kolkata"
  })
  after(() => {
    if (originalTz === undefined) delete process.env.TZ
    else process.env.TZ = originalTz
  })

  it("is really running in Asia/Kolkata", () => {
    assert.equal(new Date("2026-12-19T20:00:00Z").getTimezoneOffset(), -330)
  })

  it("uses the UTC date when the local date is already the next day", () => {
    // 01:30 on Dec 20 in Kolkata, still Dec 19 in UTC.
    const now = new Date("2026-12-19T20:00:00Z")
    const { today, yesterday } = utcTodayAndYesterday(now)
    assert.equal(today.toISOString(), "2026-12-19T00:00:00.000Z")
    assert.equal(yesterday.toISOString(), "2026-12-18T00:00:00.000Z")
  })

  it("uses the UTC date just after UTC midnight", () => {
    const { today, yesterday } = utcTodayAndYesterday(new Date("2026-12-20T00:00:00.001Z"))
    assert.equal(today.toISOString(), "2026-12-20T00:00:00.000Z")
    assert.equal(yesterday.toISOString(), "2026-12-19T00:00:00.000Z")
  })

  it("crosses month and year boundaries", () => {
    const { today, yesterday } = utcTodayAndYesterday(new Date("2027-01-01T03:00:00Z"))
    assert.equal(today.toISOString(), "2027-01-01T00:00:00.000Z")
    assert.equal(yesterday.toISOString(), "2026-12-31T00:00:00.000Z")
  })

  it("handles leap day", () => {
    const { yesterday } = utcTodayAndYesterday(new Date("2028-03-01T12:00:00Z"))
    assert.equal(yesterday.toISOString(), "2028-02-29T00:00:00.000Z")
  })

  it("does not mutate its input", () => {
    const input = new Date("2026-12-19T20:00:00Z")
    startOfUtcDay(input)
    assert.equal(input.toISOString(), "2026-12-19T20:00:00.000Z")
  })
})
