import Link from "next/link"

import { Logo } from "@/components/brand/logo"
import { cn } from "@/lib/utils"

const LINKS = [
  { label: "About", href: "/about" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Contact", href: "/contact" },
]

export function MarketingFooter({ tone = "dark" }: { tone?: "light" | "dark" }) {
  const dark = tone === "dark"
  return (
    <footer
      className={cn(
        "border-t",
        dark ? "surface-midnight border-midnight-border" : "border-border bg-white"
      )}
    >
      <div
        className={cn(
          "mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-4 px-6 py-7 text-sm",
          dark ? "text-[#8B93AB]" : "text-[#475569]"
        )}
      >
        <Link href="/" aria-label="ExamOps home" className="rounded-md">
          <Logo variant={dark ? "dark" : "light"} size={22} className="text-[15px]" />
        </Link>
        <nav aria-label="Footer" className="flex flex-wrap gap-[22px]">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn("rounded-sm", dark ? "hover:text-[#C3CAD9]" : "hover:text-ink")}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="max-w-md">
          ExamOps is not affiliated with or endorsed by any certification vendor. All trademarks belong to their
          owners.
        </p>
      </div>
    </footer>
  )
}
