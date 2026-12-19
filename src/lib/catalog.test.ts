import { strict as assert } from "node:assert"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, it } from "node:test"

import { CATALOG, VENDORS, VENDOR_ORDER, domainKey, vendorIdForSlug } from "./catalog"

const ROOT = join(__dirname, "..", "..")
const SOURCES = readFileSync(join(ROOT, "public/brand/SOURCES.md"), "utf8")

describe("catalog config", () => {
  it("has unique slugs and codes", () => {
    assert.equal(new Set(CATALOG.map((c) => c.slug)).size, CATALOG.length)
    assert.equal(new Set(CATALOG.map((c) => c.code)).size, CATALOG.length)
  })

  it("lists every vendor exactly once in VENDOR_ORDER", () => {
    assert.deepEqual([...VENDOR_ORDER].sort(), Object.keys(VENDORS).sort())
  })

  it("points every logo and badge at an official file listed in SOURCES.md", () => {
    const paths = [
      ...Object.values(VENDORS).flatMap((v) => [v.logo, v.logoOnDark]),
      ...CATALOG.map((c) => c.badgeImage),
    ].filter((p): p is string => p !== null)
    assert.ok(paths.length > 0)
    for (const p of paths) {
      assert.ok(existsSync(join(ROOT, "public", p)), `${p} exists under public/`)
      const file = p.replace(/^\/brand\/(vendors|badges)\//, "")
      assert.ok(SOURCES.includes(`\`${file}\``), `${file} is listed in SOURCES.md`)
    }
  })

  it("gives every certification a known vendor with an official logo", () => {
    for (const c of CATALOG) {
      assert.ok(VENDOR_ORDER.includes(c.vendor), `${c.code} vendor is listed`)
      assert.ok(c.vendorLogo, `${c.code} has a vendor logo`)
    }
  })

  it("has exact domain weights that sum to 100%", () => {
    for (const c of CATALOG) {
      assert.ok(c.domains.length > 0, `${c.code} has domains`)
      const exact = c.domains.every((d) => /^\d+%$/.test(d.weight))
      if (!exact) continue // ranges, approximations or "Not published"
      const total = c.domains.reduce((sum, d) => sum + Number.parseInt(d.weight, 10), 0)
      assert.equal(total, 100, `${c.code} weights sum to 100`)
    }
  })

  it("marks only CLF-C02 (the seeded certification with questions) as available", () => {
    const available = CATALOG.filter((c) => c.status === "available")
    assert.deepEqual(
      available.map((c) => c.slug),
      ["aws-cloud-practitioner"]
    )
  })
})

describe("vendorIdForSlug", () => {
  it("maps database logo slugs to catalog vendors", () => {
    assert.equal(vendorIdForSlug("aws"), "aws")
    assert.equal(vendorIdForSlug("gcp"), "google-cloud")
    assert.equal(vendorIdForSlug("kubernetes"), "cncf")
    assert.equal(vendorIdForSlug("terraform"), "hashicorp")
  })

  it("returns undefined for unknown or empty slugs", () => {
    assert.equal(vendorIdForSlug(""), undefined)
    assert.equal(vendorIdForSlug("docker"), undefined)
    assert.equal(vendorIdForSlug("__proto__"), undefined)
  })
})

describe("domainKey", () => {
  it("matches seeded domain names to the official CLF-C02 domains", () => {
    const seed = readFileSync(join(ROOT, "prisma/seed.ts"), "utf8")
    const seeded = new Set(Array.from(seed.matchAll(/domain: '([^']+)'/g), (m) => m[1]))
    const official = new Set(CATALOG.find((c) => c.code === "CLF-C02")!.domains.map((d) => domainKey(d.name)))
    assert.ok(seeded.size > 0)
    seeded.forEach((name) => assert.ok(official.has(domainKey(name)), `${name} matches an official domain`))
  })

  it("ignores case, punctuation and the Oxford comma", () => {
    assert.equal(domainKey("Billing, Pricing and Support"), domainKey("Billing, Pricing, and Support"))
    assert.notEqual(domainKey("Cloud Concepts"), domainKey("Cloud Technology and Services"))
  })
})
