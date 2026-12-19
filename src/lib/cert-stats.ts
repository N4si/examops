import type { CertCardStats } from "@/components/ui-x/cert-card"
import { prisma } from "@/lib/prisma"

/**
 * Question and practice-set counts per certification slug. The catalog pages
 * still render from the typed catalog if the database is unreachable (for
 * example a preview deployment without DATABASE_URL); the error is logged.
 */
export async function loadCertStats(): Promise<Record<string, CertCardStats>> {
  try {
    const rows = await prisma.certification.findMany({
      select: { slug: true, _count: { select: { questions: true, practiceSets: true } } },
    })
    return Object.fromEntries(
      rows.map((r) => [r.slug, { questions: r._count.questions, practiceSets: r._count.practiceSets }])
    )
  } catch (error) {
    console.error("loadCertStats: database unavailable, rendering without counts", error)
    return {}
  }
}
