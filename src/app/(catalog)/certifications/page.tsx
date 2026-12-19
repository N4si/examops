import type { Metadata } from "next"
import { Suspense } from "react"

import { CatalogBrowser } from "@/components/catalog/catalog-browser"
import type { CertCardStats } from "@/components/ui-x/cert-card"
import { CATALOG } from "@/lib/catalog"
import { prisma } from "@/lib/prisma"

export const metadata: Metadata = {
  title: "Certifications | ExamOps",
  description:
    "Find your certification. Search by exam name or code, or filter by vendor and level. Every certification starts with free sample questions.",
}

// Question counts come from the database: render per request so the build
// never needs a database connection.
export const dynamic = "force-dynamic"

export default async function CertificationsPage() {
  const rows = await prisma.certification.findMany({
    select: { slug: true, _count: { select: { questions: true, practiceSets: true } } },
  })
  const stats: Record<string, CertCardStats> = Object.fromEntries(
    rows.map((r) => [r.slug, { questions: r._count.questions, practiceSets: r._count.practiceSets }])
  )

  return (
    <Suspense>
      <CatalogBrowser certs={CATALOG} stats={stats} />
    </Suspense>
  )
}
