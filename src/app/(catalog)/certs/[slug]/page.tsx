import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Gauge, Timer } from "lucide-react"

import { CertBadge, VendorLogo } from "@/components/ui-x/brand-images"
import { ButtonX } from "@/components/ui-x/button"
import { EmptyStateX } from "@/components/ui-x/empty-state"
import { StatusPill } from "@/components/ui-x/status-pill"
import { VENDORS, domainKey, getCatalogCert, type CatalogCert } from "@/lib/catalog"
import { prisma } from "@/lib/prisma"

const NOT_PUBLISHED = "Not published"

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const cert = getCatalogCert(params.slug)
  if (!cert) return {}
  return {
    title: `${cert.name} (${cert.code})`,
    description: `Study path, official exam domains and practice exams for ${cert.name} (${cert.code}).`,
  }
}

function Fact({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  if (value === NOT_PUBLISHED) {
    return (
      <div className="flex gap-1.5">
        <dt>{label}</dt>
        <dd className="text-[#64748B]">not published</dd>
      </div>
    )
  }
  return (
    <div className="flex gap-1.5">
      <dt>{label}</dt>
      <dd>
        <strong className="font-semibold text-ink">{value}</strong>
        {suffix && ` ${suffix}`}
      </dd>
    </div>
  )
}

function notifyHref(cert: CatalogCert) {
  return `mailto:hello@examops.dev?subject=${encodeURIComponent(`Notify me: ${cert.code}`)}`
}

export default async function CertDetailPage({ params }: { params: { slug: string } }) {
  const cert = getCatalogCert(params.slug)
  if (!cert) notFound()

  // Practice sets and notes exist only for certifications that have content.
  // If the database is unreachable the page still renders from the catalog,
  // without practice sets (logged).
  const dbCert = await prisma.certification
    .findUnique({
    where: { slug: cert.slug },
    include: {
      practiceSets: {
        orderBy: { number: "asc" },
        include: { _count: { select: { questions: true } } },
      },
      studyNotes: { orderBy: { title: "asc" }, select: { id: true, title: true, domain: true } },
    },
    })
    .catch((error: unknown) => {
      console.error(`cert page ${cert.slug}: database unavailable`, error)
      return null
    })
  const sets = (dbCert?.practiceSets ?? []).filter((s) => s._count.questions > 0)
  const notes = dbCert?.studyNotes ?? []
  const available = cert.status === "available" && sets.length > 0
  const vendor = VENDORS[cert.vendor]

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: cert.name,
    courseCode: cert.code,
    description: `Study path and practice exams for ${cert.name}.`,
    provider: { "@type": "Organization", name: "ExamOps" },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-4 px-6 pt-8 pb-7">
          <nav aria-label="Breadcrumb" className="text-sm text-[#64748B]">
            <ol className="flex gap-1.5">
              <li>
                <Link href="/certifications" className="rounded-sm text-link hover:text-link-hover">
                  Certifications
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href={`/certifications?vendor=${cert.vendor}`}
                  className="rounded-sm text-link hover:text-link-hover"
                >
                  {vendor.name}
                </Link>
              </li>
            </ol>
          </nav>
          <div className="flex flex-wrap items-center gap-4">
            <CertBadge cert={cert} size={80} />
            <div className="flex min-w-0 flex-col gap-1">
              <h1 className="font-heading text-[28px] leading-tight font-bold tracking-[-0.02em] md:text-[34px]">
                {cert.name}
              </h1>
              <div className="flex flex-wrap items-center gap-3">
                <VendorLogo vendor={cert.vendor} height={22} />
                <span className="font-mono text-[13px] text-[#64748B]">
                  {cert.code} · {cert.level}
                </span>
                <StatusPill status={cert.status} />
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm text-[#475569]">
            <dl className="contents">
              <Fact label="Questions" value={cert.facts.questions} />
              <Fact label="Duration" value={cert.facts.duration} />
              <Fact label="Pass mark" value={cert.facts.passingScore} />
              <Fact label="Exam fee" value={cert.facts.fee} />
            </dl>
            <a
              href={cert.examGuideUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm font-medium text-link hover:text-link-hover"
            >
              Official exam guide<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-[1120px] flex-wrap items-start gap-7 px-6 pt-8 pb-16">
        <section
          aria-labelledby="study-path"
          className="flex min-w-0 flex-[999_1_560px] flex-col gap-5 rounded-2xl border border-border bg-white p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="study-path" className="font-heading text-[22px] font-bold">
              Study path
            </h2>
            <span className="text-sm text-[#64748B]">
              {cert.domains.length} domains from the official exam guide
            </span>
          </div>

          <ol className="flex flex-col">
            {cert.domains.map((domain, i) => {
              const domainNotes = notes.filter((n) => domainKey(n.domain) === domainKey(domain.name))
              return (
                <li key={domain.name} className="flex gap-[18px]">
                  <div className="flex flex-col items-center">
                    <span
                      aria-hidden="true"
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-input text-[15px] font-bold text-[#64748B]"
                    >
                      {i + 1}
                    </span>
                    <span aria-hidden="true" className="min-h-6 w-0.5 flex-1 bg-border" />
                  </div>
                  <div className="flex flex-1 flex-col gap-1 pt-1.5 pb-[22px]">
                    <div className="flex flex-wrap justify-between gap-x-3">
                      <h3 className="text-base font-semibold">
                        <span className="sr-only">Domain {i + 1}: </span>
                        {domain.name}
                      </h3>
                      <span className="text-[13px] text-[#64748B]">
                        {domain.weight === NOT_PUBLISHED ? "Weight not published" : `${domain.weight} of exam`}
                      </span>
                    </div>
                    {domainNotes.length > 0 && (
                      <ul className="mt-1 flex flex-col gap-1 text-sm">
                        {domainNotes.map((n) => (
                          <li key={n.id}>
                            <Link
                              href={`/certs/${cert.slug}/notes/${n.id}`}
                              className="rounded-sm text-link hover:text-link-hover"
                            >
                              Read: {n.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              )
            })}
            <li className="flex gap-[18px]">
              <span
                aria-hidden="true"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-ink text-white"
              >
                <Timer className="size-[18px]" />
              </span>
              <div className="flex flex-1 flex-col gap-1 pt-1.5">
                <h3 className="text-base font-semibold">Final: full mock exams</h3>
                <p className="text-sm text-[#64748B]">
                  {available
                    ? `${sets.length} timed exam${sets.length === 1 ? "" : "s"} at the real length. Aim for 80% before you book.`
                    : "Timed exams at the real length, once this certification is available."}
                </p>
              </div>
            </li>
          </ol>
        </section>

        <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-5">
          <section aria-labelledby="readiness" className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-[22px]">
            <h2 id="readiness" className="text-[15px] font-semibold">
              Readiness
            </h2>
            <EmptyStateX
              icon={Gauge}
              title="Start a drill to see your readiness"
              description="Your score by domain appears here once you have answered some questions."
              className="py-6"
            />
          </section>

          {available ? (
            <section aria-labelledby="mock-exams" className="flex flex-col gap-3.5 rounded-2xl border border-border bg-white p-[22px]">
              <h2 id="mock-exams" className="text-[15px] font-semibold">
                Mock exams
              </h2>
              <ul className="flex flex-col text-sm">
                {sets.map((set) => (
                  <li
                    key={set.id}
                    className="flex items-center justify-between gap-3 border-b border-[#F1F5F9] py-2.5 last:border-b-0"
                  >
                    <span>
                      {set.name}
                      <span className="ml-2 font-mono text-xs text-[#64748B]">{set._count.questions} questions</span>
                    </span>
                    <Link
                      href={`/practice/${set.id}`}
                      className="rounded-sm font-semibold text-link hover:text-link-hover"
                      aria-label={`Start ${set.name}`}
                    >
                      Start
                    </Link>
                  </li>
                ))}
              </ul>
              <ButtonX href={`/practice/${sets[0].id}`} className="w-full">
                Start free sample
              </ButtonX>
            </section>
          ) : (
            <section aria-labelledby="not-yet" className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-[22px]">
              <h2 id="not-yet" className="text-[15px] font-semibold">
                Practice questions
              </h2>
              <p className="text-sm text-[#475569]">
                {cert.status === "coming-next"
                  ? "We're writing and reviewing questions for this exam now."
                  : "This certification is on our list. Questions are not written yet."}
              </p>
              <ButtonX href={notifyHref(cert)} variant="secondary" className="w-full">
                Notify me
              </ButtonX>
            </section>
          )}
        </aside>
      </div>
    </>
  )
}
