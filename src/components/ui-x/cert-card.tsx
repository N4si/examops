import Link from "next/link"

import { CertBadge, VendorLogo } from "@/components/ui-x/brand-images"
import { ButtonX } from "@/components/ui-x/button"
import { StatusPill } from "@/components/ui-x/status-pill"
import type { CatalogCert } from "@/lib/catalog"
import { cn } from "@/lib/utils"

export type CertCardStats = { questions: number; practiceSets: number }

function statsLine(stats: CertCardStats | undefined) {
  if (!stats || stats.questions === 0) return null
  const sets = `${stats.practiceSets} practice set${stats.practiceSets === 1 ? "" : "s"}`
  return `${stats.questions} questions · ${sets}`
}

const notifyHref = (cert: CatalogCert) =>
  `mailto:hello@examops.dev?subject=${encodeURIComponent(`Notify me: ${cert.code}`)}`

/**
 * Certification card. tone="light" for the catalog (Paper), tone="dark" for
 * the home page (Midnight). Available certs link to their page; others offer
 * "Notify me".
 */
export function CertCard({
  cert,
  stats,
  tone = "light",
  headingLevel = 3,
}: {
  cert: CatalogCert
  stats?: CertCardStats
  tone?: "light" | "dark"
  headingLevel?: 2 | 3
}) {
  const dark = tone === "dark"
  const available = cert.status === "available"
  const Heading = headingLevel === 2 ? "h2" : "h3"
  const meta = available ? statsLine(stats) : cert.status === "coming-next" ? "In preparation" : "Planned"

  return (
    <article
      className={cn(
        "relative flex flex-col gap-3.5 rounded-2xl p-5",
        dark
          ? cn("border bg-midnight-surface text-[#E6E9F2]", available ? "border-signal" : "border-midnight-border")
          : cn("bg-white", available ? "border-2 border-signal" : "border border-border")
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className={cn("flex items-center gap-3", !dark && "flex-col items-start")}>
          <CertBadge cert={cert} size={dark ? 56 : 72} onDark={dark} />
          {dark && <VendorLogo vendor={cert.vendor} onDark height={20} />}
        </div>
        <StatusPill status={cert.status} tone={tone} />
      </div>
      {!dark && <VendorLogo vendor={cert.vendor} height={22} />}
      <div className="flex flex-col gap-1">
        <Heading className={cn("text-[17px] leading-snug font-semibold", dark && "text-lg text-white")}>
          {available ? (
            <Link
              href={`/certs/${cert.slug}`}
              className="rounded-sm after:absolute after:inset-0 after:rounded-2xl after:content-['']"
            >
              {cert.name}
            </Link>
          ) : (
            cert.name
          )}
        </Heading>
        <span className={cn("font-mono text-xs", dark ? "text-[#8B93AB]" : "text-[#64748B]")}>
          {cert.code} · {cert.level}
        </span>
      </div>
      {meta && <span className={cn("text-sm", dark ? "text-[#C3CAD9]" : "text-[#475569]")}>{meta}</span>}
      {!dark &&
        (available ? (
          <ButtonX href={`/certs/${cert.slug}`} size="sm" className="relative z-10 mt-auto w-full" tabIndex={-1} aria-hidden="true">
            Start free sample
          </ButtonX>
        ) : (
          <ButtonX
            href={notifyHref(cert)}
            variant="secondary"
            size="sm"
            className="relative z-10 mt-auto w-full"
            aria-label={`Notify me when ${cert.code} launches`}
          >
            Notify me
          </ButtonX>
        ))}
      {dark && !available && (
        <a
          href={notifyHref(cert)}
          className="relative z-10 self-start rounded-sm text-sm text-link hover:text-link-hover"
          aria-label={`Get notified when ${cert.code} launches`}
        >
          Get notified when it launches
        </a>
      )}
    </article>
  )
}
