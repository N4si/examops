import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  filterCatalog,
  LEVELS,
  parseCatalogQuery,
  toCatalogSearch,
  type CatalogQuery,
  type FilterableCert,
} from "./catalog-filter"

const certs: FilterableCert[] = [
  { code: "SAA-C03", name: "AWS Certified Solutions Architect – Associate", vendor: "aws", level: "Associate", status: "planned" },
  { code: "CLF-C02", name: "AWS Certified Cloud Practitioner", vendor: "aws", level: "Foundational", status: "available" },
  { code: "KCNA", name: "Kubernetes and Cloud Native Associate", vendor: "cncf", level: "Associate", status: "coming-next" },
  { code: "AZ-900", name: "Microsoft Azure Fundamentals", vendor: "azure", level: "Foundational", status: "planned" },
]
const vendors = ["aws", "azure", "cncf"]
const all: CatalogQuery = { q: "", vendor: null, levels: [...LEVELS], availableOnly: false }
const params = (s: string) => new URLSearchParams(s)

describe("parseCatalogQuery", () => {
  it("defaults to everything", () => {
    assert.deepEqual(parseCatalogQuery(params(""), vendors), all)
  })
  it("reads q, vendor, level and available", () => {
    assert.deepEqual(parseCatalogQuery(params("q=kube&vendor=cncf&level=associate,professional&available=1"), vendors), {
      q: "kube",
      vendor: "cncf",
      levels: ["Associate", "Professional"],
      availableOnly: true,
    })
  })
  it("ignores an unknown vendor and unknown levels", () => {
    const q = parseCatalogQuery(params("vendor=oracle&level=expert"), vendors)
    assert.equal(q.vendor, null)
    assert.deepEqual(q.levels, [])
  })
  it("caps the search length", () => {
    assert.equal(parseCatalogQuery(params(`q=${"a".repeat(500)}`), vendors).q.length, 100)
  })
})

describe("toCatalogSearch", () => {
  it("is empty for the default query", () => {
    assert.equal(toCatalogSearch(all), "")
  })
  it("round-trips through parseCatalogQuery", () => {
    const q: CatalogQuery = { q: "cloud", vendor: "aws", levels: ["Foundational"], availableOnly: true }
    assert.deepEqual(parseCatalogQuery(params(toCatalogSearch(q).slice(1)), vendors), q)
  })
})

describe("filterCatalog", () => {
  const codes = (q: Partial<CatalogQuery>) => filterCatalog(certs, { ...all, ...q }).map((c) => c.code)

  it("puts available first, then coming next, then planned, keeping order otherwise", () => {
    assert.deepEqual(codes({}), ["CLF-C02", "KCNA", "SAA-C03", "AZ-900"])
  })
  it("filters by vendor", () => {
    assert.deepEqual(codes({ vendor: "aws" }), ["CLF-C02", "SAA-C03"])
  })
  it("filters by level", () => {
    assert.deepEqual(codes({ levels: ["Foundational"] }), ["CLF-C02", "AZ-900"])
  })
  it("shows nothing when no level is selected", () => {
    assert.deepEqual(codes({ levels: [] }), [])
  })
  it("filters to available only", () => {
    assert.deepEqual(codes({ availableOnly: true }), ["CLF-C02"])
  })
  it("searches by name, case-insensitively", () => {
    assert.deepEqual(codes({ q: "kubernetes" }), ["KCNA"])
    assert.deepEqual(codes({ q: "AZURE fund" }), ["AZ-900"])
  })
  it("searches by exam code with or without the dash", () => {
    assert.deepEqual(codes({ q: "clf-c02" }), ["CLF-C02"])
    assert.deepEqual(codes({ q: "clfc02" }), ["CLF-C02"])
    assert.deepEqual(codes({ q: "az900" }), ["AZ-900"])
  })
  it("combines filters", () => {
    assert.deepEqual(codes({ vendor: "aws", q: "architect" }), ["SAA-C03"])
    assert.deepEqual(codes({ vendor: "azure", q: "kubernetes" }), [])
  })
})
