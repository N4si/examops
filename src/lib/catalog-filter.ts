// Catalog filtering for /certifications. Pure functions: the page parses the
// URL query, filters, and writes the query back, all on the client.

export type CertLevel = "Foundational" | "Associate" | "Professional"
export type CertStatus = "available" | "coming-next" | "planned"

export const LEVELS: CertLevel[] = ["Foundational", "Associate", "Professional"]

export type FilterableCert = {
  code: string
  name: string
  vendor: string
  level: CertLevel
  status: CertStatus
}

export type CatalogQuery = {
  q: string
  vendor: string | null
  /** Levels to show. All levels when the URL has no level param. */
  levels: CertLevel[]
  availableOnly: boolean
}

type Params = { get(name: string): string | null }

export function parseCatalogQuery(params: Params, vendorIds: readonly string[]): CatalogQuery {
  const vendor = params.get("vendor")
  const levelParam = params.get("level")
  const levels = levelParam
    ? LEVELS.filter((l) => levelParam.toLowerCase().split(",").includes(l.toLowerCase()))
    : [...LEVELS]
  return {
    q: (params.get("q") ?? "").slice(0, 100),
    vendor: vendor && vendorIds.includes(vendor) ? vendor : null,
    levels,
    availableOnly: params.get("available") === "1",
  }
}

/** Query string for a CatalogQuery, omitting defaults so URLs stay short. */
export function toCatalogSearch(query: CatalogQuery): string {
  const params = new URLSearchParams()
  if (query.q.trim()) params.set("q", query.q.trim())
  if (query.vendor) params.set("vendor", query.vendor)
  if (query.levels.length !== LEVELS.length) {
    params.set("level", query.levels.map((l) => l.toLowerCase()).join(","))
  }
  if (query.availableOnly) params.set("available", "1")
  const s = params.toString()
  return s ? `?${s}` : ""
}

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
}

const STATUS_ORDER: Record<CertStatus, number> = { available: 0, "coming-next": 1, planned: 2 }

/** Filters by vendor, level, availability and a name/code search; available first. */
export function filterCatalog<T extends FilterableCert>(certs: readonly T[], query: CatalogQuery): T[] {
  const terms = normalize(query.q).split(" ").filter(Boolean)
  return certs
    .filter((c) => !query.vendor || c.vendor === query.vendor)
    .filter((c) => query.levels.includes(c.level))
    .filter((c) => !query.availableOnly || c.status === "available")
    .filter((c) => {
      if (terms.length === 0) return true
      const haystack = normalize(`${c.name} ${c.code}`)
      const compactCode = c.code.toLowerCase().replace(/[^a-z0-9]/g, "")
      return terms.every((t) => haystack.includes(t) || compactCode.includes(t))
    })
    .map((c, i) => ({ c, i }))
    .sort((a, b) => STATUS_ORDER[a.c.status] - STATUS_ORDER[b.c.status] || a.i - b.i)
    .map(({ c }) => c)
}
