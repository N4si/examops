import Link from "next/link"

import { AppHeaderMobileMenu } from "@/components/app-header-mobile-menu"
import { Logo } from "@/components/brand/logo"
import { UserMenu } from "@/components/marketing/user-menu"
import { ButtonX } from "@/components/ui-x/button"
import { auth, signOutAction } from "@/lib/auth"
import { cn } from "@/lib/utils"

const SIGNED_OUT_LINKS = [
  { label: "Certifications", href: "/certifications" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Pricing", href: "/pricing" },
]

const SIGNED_IN_LINKS = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Certifications", href: "/certifications" },
]

// Site header (docs/design/final). tone="dark" sits on Midnight marketing
// pages, tone="light" on Paper learning pages. The practice player and admin
// keep their own headers.
export async function AppHeader({
  tone = "light",
  current,
}: {
  tone?: "light" | "dark"
  /** href of the nav link for the current section, shown as active. */
  current?: string
}) {
  const session = await auth()
  const user = session?.user
  const links = user ? SIGNED_IN_LINKS : SIGNED_OUT_LINKS
  const dark = tone === "dark"

  const authSlot = user ? (
    <UserMenu user={user} signOutAction={signOutAction} />
  ) : (
    <>
      <Link
        href="/login"
        className={cn(
          "rounded-md px-1 py-2 text-[15px]",
          dark ? "text-[#C3CAD9] hover:text-white" : "text-[#334155] hover:text-ink"
        )}
      >
        Sign in
      </Link>
      <ButtonX href="/certifications" size="sm" className="px-4 text-[15px]">
        Start free
      </ButtonX>
    </>
  )

  // The mobile sheet is always light, whatever the header tone.
  const mobileAuthSlot = user ? (
    authSlot
  ) : (
    <>
      <ButtonX href="/login" variant="secondary" className="w-full">
        Sign in
      </ButtonX>
      <ButtonX href="/certifications" className="w-full">
        Start free
      </ButtonX>
    </>
  )

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b",
        dark ? "surface-midnight border-midnight-border" : "border-border bg-white"
      )}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-4 px-6"
      >
        <Link href="/" aria-label="ExamOps home" className="rounded-md">
          <Logo variant={dark ? "dark" : "light"} size={dark ? 30 : 28} />
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {links.map((link) => {
            const active = current === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-md py-2 text-[15px]",
                  dark
                    ? "text-[#C3CAD9] hover:text-white"
                    : "text-[#334155] hover:text-ink",
                  active && (dark ? "font-semibold text-white" : "font-semibold text-ink")
                )}
              >
                {link.label}
              </Link>
            )
          })}
          <div className="flex items-center gap-6">{authSlot}</div>
        </div>

        <AppHeaderMobileMenu links={links} authSlot={mobileAuthSlot} />
      </nav>
    </header>
  )
}
