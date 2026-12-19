import type { ReactNode } from "react"

import { AppHeader } from "@/components/app-header"
import { MarketingFooter } from "@/components/marketing/footer"

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-base leading-[1.6] text-foreground">
      <AppHeader />
      <main className="flex-1">{children}</main>
      <MarketingFooter />
    </div>
  )
}
