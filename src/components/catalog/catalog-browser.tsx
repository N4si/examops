"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { SearchX } from "lucide-react"

import { ButtonX } from "@/components/ui-x/button"
import { CertCard, type CertCardStats } from "@/components/ui-x/cert-card"
import { EmptyStateX } from "@/components/ui-x/empty-state"
import { SearchInput } from "@/components/ui-x/search-input"
import { VendorChip } from "@/components/ui-x/vendor-chip"
import { VENDOR_ORDER, type CatalogCert, type VendorId } from "@/lib/catalog"
import {
  LEVELS,
  filterCatalog,
  parseCatalogQuery,
  toCatalogSearch,
  type CatalogQuery,
  type CertLevel,
} from "@/lib/catalog-filter"

/**
 * Catalog search and filters. All state lives in the URL query (?q, vendor,
 * level, available) so filtered views can be shared; filters replace the history entry.
 * Filtering runs in the browser; the list is the typed catalog config.
 */
export function CatalogBrowser({
  certs,
  stats,
}: {
  certs: CatalogCert[]
  stats: Record<string, CertCardStats>
}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const query = useMemo(() => parseCatalogQuery(searchParams, VENDOR_ORDER), [searchParams])

  // The search box keeps its own text so typing isn't interrupted by the
  // URL round-trip; it follows the URL when it changes elsewhere (back button).
  const [text, setText] = useState(query.q)
  const lastWrittenQ = useRef(query.q)
  useEffect(() => {
    if (query.q !== lastWrittenQ.current) {
      lastWrittenQ.current = query.q
      setText(query.q)
    }
  }, [query.q])

  // history.replaceState updates useSearchParams (Next 14.1+) without a
  // server round trip: filtering stays entirely in the browser.
  function replaceUrl(search: string) {
    window.history.replaceState(null, "", `${pathname}${search}`)
  }

  function update(next: Partial<CatalogQuery>) {
    if (next.q !== undefined) lastWrittenQ.current = next.q.trim().slice(0, 100)
    replaceUrl(toCatalogSearch({ ...query, ...next }))
  }

  function toggleLevel(level: CertLevel) {
    const levels = query.levels.includes(level)
      ? query.levels.filter((l) => l !== level)
      : LEVELS.filter((l) => l === level || query.levels.includes(l))
    update({ levels })
  }

  const results = filterCatalog(certs, query)
  const availableCount = results.filter((c) => c.status === "available").length
  const filtered =
    query.q !== "" || query.vendor !== null || query.availableOnly || query.levels.length !== LEVELS.length

  return (
    <>
      <section className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-5 px-6 pt-9 pb-7">
          <div className="flex flex-col gap-2">
            <h1 className="font-heading text-[32px] leading-tight font-bold tracking-[-0.02em] md:text-[36px]">
              Find your certification
            </h1>
            <p className="text-base text-[#475569]">
              Pick a vendor or search by exam name or code. Every certification starts with free
              sample questions.
            </p>
          </div>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              update({ q: text })
            }}
            className="max-w-[640px]"
          >
            <SearchInput
              label="Search certifications"
              placeholder="Search, for example CLF-C02 or Kubernetes"
              value={text}
              maxLength={100}
              onChange={(e) => {
                setText(e.target.value)
                update({ q: e.target.value })
              }}
            />
          </form>
          <div role="group" aria-label="Filter by vendor" className="flex flex-wrap gap-2.5">
            <VendorChip vendor={null} pressed={query.vendor === null} onClick={() => update({ vendor: null })} />
            {VENDOR_ORDER.map((v: VendorId) => (
              <VendorChip
                key={v}
                vendor={v}
                pressed={query.vendor === v}
                onClick={() => update({ vendor: query.vendor === v ? null : v })}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#475569]">
            <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <legend className="float-left mr-5 font-semibold text-ink">Level</legend>
              {LEVELS.map((level) => (
                <label key={level} className="inline-flex min-h-6 cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={query.levels.includes(level)}
                    onChange={() => toggleLevel(level)}
                    className="size-4 accent-signal"
                  />
                  {level}
                </label>
              ))}
            </fieldset>
            <label className="inline-flex min-h-6 cursor-pointer items-center gap-1.5 sm:ml-auto">
              <input
                type="checkbox"
                checked={query.availableOnly}
                onChange={() => update({ availableOnly: !query.availableOnly })}
                className="size-4 accent-signal"
              />
              Available now only
            </label>
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-[1120px] flex-col gap-5 px-6 pt-7 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#475569]">
          <p aria-live="polite">
            {results.length} certification{results.length === 1 ? "" : "s"} · {availableCount} available now
          </p>
          <p>
            Sort: <strong className="text-ink">Available first</strong>
          </p>
        </div>

        {results.length > 0 ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-[18px]">
            {results.map((cert) => (
              <li key={cert.slug} className="flex">
                <div className="flex w-full [&>article]:w-full">
                  <CertCard cert={cert} stats={stats[cert.slug]} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyStateX
            icon={SearchX}
            title="No certifications match these filters."
            description="Try another vendor or level, or clear the search."
            action={
              filtered ? (
                <ButtonX variant="secondary" size="sm" onClick={() => {
                    lastWrittenQ.current = ""
                    setText("")
                    replaceUrl("")
                  }}>
                  Clear filters
                </ButtonX>
              ) : undefined
            }
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-input px-6 py-5">
          <p className="text-[15px] text-[#475569]">
            <span className="font-semibold text-ink">Don&apos;t see your exam?</span> Tell us which
            certification to add next.
          </p>
          <a
            href={`mailto:hello@examops.dev?subject=${encodeURIComponent("Certification request")}`}
            className="rounded-sm text-sm font-semibold text-link hover:text-link-hover"
          >
            Request a certification
          </a>
        </div>
      </div>
    </>
  )
}
