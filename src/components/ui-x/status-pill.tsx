import { cn } from "@/lib/utils"
import type { CertStatus } from "@/lib/catalog"

export const STATUS_LABEL: Record<CertStatus, string> = {
  available: "Available",
  "coming-next": "Coming next",
  planned: "Planned",
}

// Colours from docs/design/final (catalog = light, home = dark). Every pair is
// at least 4.5:1.
const LIGHT: Record<CertStatus, string> = {
  available: "bg-[#DCFCE7] text-[#166534]",
  "coming-next": "bg-[#FEF3C7] text-[#92400E]",
  planned: "bg-[#F1F5F9] text-[#475569]",
}
const DARK: Record<CertStatus, string> = {
  available: "bg-[#1A2244] text-[#A5B4FC]",
  "coming-next": "bg-midnight-border text-[#C3CAD9]",
  planned: "bg-midnight-border text-[#C3CAD9]",
}

export function StatusPill({
  status,
  tone = "light",
  className,
}: {
  status: CertStatus
  tone?: "light" | "dark"
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        (tone === "dark" ? DARK : LIGHT)[status],
        className
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  )
}

/** Small neutral label, e.g. "example" on the sample readiness panel. */
export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border border-input px-2 py-0.5 font-mono text-[11px] text-muted-foreground",
        className
      )}
    >
      {children}
    </span>
  )
}
