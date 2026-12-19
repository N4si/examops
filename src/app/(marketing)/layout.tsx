import type { ReactNode } from "react"

import { AppHeader } from "@/components/app-header"
import { MarketingFooter } from "@/components/marketing/footer"

// Marketing pages use the dark Midnight surface (docs/design/final/home.html).
export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="surface-midnight flex min-h-screen flex-col bg-background text-base leading-[1.6] text-foreground">
      <AppHeader tone="dark" />
      <main className="flex-1">{children}</main>
      <MarketingFooter tone="dark" />
    </div>
  )
}
