import type { ReactNode } from "react"

import { AppHeader } from "@/components/app-header"
import { MarketingFooter } from "@/components/marketing/footer"

// Catalog and certification pages use the light Paper surface
// (docs/design/final/catalog.html, cert.html).
export default function CatalogLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-base leading-[1.6] text-ink">
      <AppHeader tone="light" current="/certifications" />
      <main className="flex-1">{children}</main>
      <MarketingFooter tone="dark" />
    </div>
  )
}
