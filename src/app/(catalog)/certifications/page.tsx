import type { Metadata } from "next"
import { Suspense } from "react"

import { CatalogBrowser } from "@/components/catalog/catalog-browser"
import { CATALOG } from "@/lib/catalog"
import { loadCertStats } from "@/lib/cert-stats"

export const metadata: Metadata = {
  title: "Certifications",
  description:
    "Find your certification. Search by exam name or code, or filter by vendor and level. Every certification starts with free sample questions.",
}

// Question counts come from the database: render per request so the build
// never needs a database connection.
export const dynamic = "force-dynamic"

export default async function CertificationsPage() {
  const stats = await loadCertStats()

  return (
    <Suspense>
      <CatalogBrowser certs={CATALOG} stats={stats} />
    </Suspense>
  )
}
