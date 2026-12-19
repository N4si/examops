import type { ReactNode } from "react"

import { AppHeader } from "@/components/app-header"
import { requireAuth } from "@/lib/require-auth"

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  await requireAuth()

  return (
    <div className="flex min-h-screen flex-col bg-background text-base leading-[1.6] text-foreground">
      <AppHeader />
      <main className="flex-1">{children}</main>
    </div>
  )
}
