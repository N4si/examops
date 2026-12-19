import type { Metadata } from "next"
import Link from "next/link"

import { VendorLogo } from "@/components/ui-x/brand-images"
import { ButtonX } from "@/components/ui-x/button"
import { CertCard } from "@/components/ui-x/cert-card"
import { Badge } from "@/components/ui-x/status-pill"
import { VENDOR_ORDER, getCatalogCert } from "@/lib/catalog"
import { loadCertStats } from "@/lib/cert-stats"

export const metadata: Metadata = {
  title: { absolute: "ExamOps: know you're ready before exam day" },
  description:
    "Study notes, drills and full mock exams for cloud, DevOps, Kubernetes and AI certifications. Every answer explained.",
}

// Question counts come from the database, so render per request (the build
// must not need a database connection).
export const dynamic = "force-dynamic"

const FEATURED = ["aws-cloud-practitioner", "kcna", "az-900"]
const SAMPLE_HREF = "/certs/aws-cloud-practitioner"

// Illustrative numbers for the "example" readiness panel; not user data.
const EXAMPLE_DOMAINS = [
  { name: "Cloud Concepts", pct: 82 },
  { name: "Security and Compliance", pct: 71 },
  { name: "Cloud Technology and Services", pct: 76 },
  { name: "Billing, Pricing, and Support", pct: 58, weak: true },
]

const STEPS: { n: string; title: string; body: string; soon?: boolean }[] = [
  { n: "01", title: "Read", body: "Short notes for every exam objective, linked to the official docs." },
  { n: "02", title: "Drill", body: "Ten-question drills by topic, with an explanation after each answer.", soon: true },
  { n: "03", title: "Revise", body: "Flashcards and a deck of every question you missed.", soon: true },
  { n: "04", title: "Test", body: "Timed mock exams at the real length, scored by domain." },
]

const TRUST = [
  { title: "Original questions only", body: "Written from the official exam guide. No exam dumps, ever." },
  { title: "Reviewed by a person", body: "Every question is checked against its source before it goes live." },
  { title: "Spot an error? Report it", body: "Each question has a report button, so you can flag a mistake." },
]

export default async function HomePage() {
  const stats = await loadCertStats()
  const featured = FEATURED.map((slug) => getCatalogCert(slug)).filter((c) => c !== undefined)

  return (
    <>
      <section className="dot-grid">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-12 px-6 pt-14 pb-14 md:pt-20 md:pb-[72px]">
          <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-5">
            <p className="font-mono text-[13px] text-link">Cloud · DevOps · Kubernetes · AI</p>
            <h1 className="font-heading text-[40px] leading-[1.04] font-bold tracking-[-0.025em] text-white md:text-[56px]">
              Know you&apos;re ready before exam day.
            </h1>
            <p className="max-w-[520px] text-lg leading-relaxed text-[#C3CAD9]">
              Study notes, quick drills and full mock exams for each certification. Every answer is
              explained and linked to the official docs, and your readiness score shows exactly what
              to study next.
            </p>
            <div className="mt-2 flex flex-wrap gap-3">
              <ButtonX href={SAMPLE_HREF} size="lg">
                Try 10 free questions
              </ButtonX>
              <ButtonX href="/certifications" variant="secondary" size="lg">
                Browse certifications
              </ButtonX>
            </div>
            <p className="text-sm text-[#8B93AB]">No card needed. Sign in with Google, GitHub or email.</p>
          </div>

          <section
            aria-labelledby="example-readiness"
            className="flex min-w-0 flex-[1_1_420px] flex-col gap-[18px] rounded-2xl border border-midnight-border bg-midnight-surface p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="example-readiness" className="text-[15px] font-semibold text-white">
                Your readiness · CLF-C02
              </h2>
              <Badge>example</Badge>
            </div>
            <p className="flex flex-wrap items-baseline gap-3">
              <span className="font-heading text-[52px] leading-none font-bold text-white">74%</span>
              <span className="text-sm text-[#8B93AB]">ready · target 80% before booking</span>
            </p>
            <ul className="flex flex-col gap-3">
              {EXAMPLE_DOMAINS.map((d) => (
                <li key={d.name} className="flex flex-col gap-1.5">
                  <div className="flex justify-between gap-3 text-sm">
                    <span>{d.name}</span>
                    <span className={d.weak ? "font-mono text-[#FBBF24]" : "font-mono text-[#C3CAD9]"}>
                      {d.pct}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-midnight-border" aria-hidden="true">
                    <div
                      className={d.weak ? "h-1.5 rounded-full bg-flag" : "h-1.5 rounded-full bg-[#6366F1]"}
                      style={{ width: `${d.pct}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-midnight px-4 py-3.5">
              <span className="text-sm">Next: Billing, Pricing, and Support</span>
              <Link href={SAMPLE_HREF} className="rounded-sm text-sm font-semibold text-link hover:text-link-hover">
                Start a 10-question drill
              </Link>
            </div>
          </section>
        </div>
      </section>

      <section aria-label="Vendors" className="border-y border-midnight-border">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-5 px-6 py-[22px]">
          <span className="text-sm text-[#8B93AB]">Practice for exams from</span>
          <ul className="flex flex-wrap items-center gap-4">
            {VENDOR_ORDER.map((v) => (
              <li key={v} className="flex h-9 items-center">
                <VendorLogo vendor={v} onDark height={24} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="how-it-works"
        aria-labelledby="how-heading"
        className="mx-auto flex max-w-[1120px] scroll-mt-20 flex-col gap-7 px-6 pt-16 pb-6"
      >
        <h2 id="how-heading" className="font-heading text-[30px] font-bold text-white">
          One path from first topic to exam day
        </h2>
        <ol className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          {STEPS.map((s) => (
            <li
              key={s.n}
              className="flex flex-col gap-2.5 rounded-[14px] border border-midnight-border bg-midnight-surface p-[22px]"
            >
              <span className="font-mono text-xs text-link">{s.n}</span>
              <h3 className="flex flex-wrap items-center gap-2 text-[17px] font-semibold text-white">
                {s.title}
                {s.soon && (
                  <span className="rounded-full bg-midnight-border px-2 py-0.5 text-xs font-semibold text-[#C3CAD9]">
                    Coming soon
                  </span>
                )}
              </h3>
              <p className="text-sm leading-[1.55] text-[#C3CAD9]">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="certs-heading" className="mx-auto flex max-w-[1120px] flex-col gap-6 px-6 pt-12 pb-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="certs-heading" className="font-heading text-[30px] font-bold text-white">
            Certifications
          </h2>
          <Link href="/certifications" className="rounded-sm text-[15px] font-semibold text-link hover:text-link-hover">
            View all certifications
          </Link>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-4">
          {featured.map((cert) => (
            <CertCard key={cert.slug} cert={cert} stats={stats[cert.slug]} tone="dark" />
          ))}
        </div>
      </section>

      <section aria-label="How we write questions" className="mx-auto max-w-[1120px] px-6 pt-12 pb-16">
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6 rounded-2xl border border-midnight-border p-7">
          {TRUST.map((t) => (
            <li key={t.title} className="flex flex-col gap-1.5">
              <h3 className="font-semibold text-white">{t.title}</h3>
              <p className="text-sm leading-[1.55] text-[#C3CAD9]">{t.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
