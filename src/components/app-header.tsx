import Link from "next/link"
import { Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { LogoMark } from "@/components/brand/logo-mark"
import { AppHeaderMobileMenu } from "@/components/app-header-mobile-menu"
import { UserMenu } from "@/components/marketing/user-menu"
import { ThemeToggle } from "@/components/theme-toggle"
import { auth, signOutAction } from "@/lib/auth"

const SIGNED_OUT_LINKS = [
  { label: "Certifications", href: "/certs" },
  { label: "Pricing", href: "/pricing" },
]

const SIGNED_IN_LINKS = [
  { label: "Home", href: "/dashboard" },
  { label: "Certifications", href: "/certs" },
]

// Plain GET form: /certs?q=<term> filters the catalog server-side.
export function HeaderSearch({ className }: { className?: string }) {
  return (
    <form action="/certs" method="get" role="search" className={className}>
      <label className="flex h-9 items-center gap-2 rounded-lg bg-muted px-3 text-muted-foreground focus-within:ring-3 focus-within:ring-ring/50">
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <span className="sr-only">Search certifications</span>
        <input
          type="search"
          name="q"
          placeholder="Search certifications"
          className="h-full w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
      </label>
    </form>
  )
}

// Shared header for the marketing and dashboard layouts. Admin and practice
// routes keep their own headers.
export async function AppHeader() {
  const session = await auth()
  const user = session?.user
  const links = user ? SIGNED_IN_LINKS : SIGNED_OUT_LINKS

  const authSlot = user ? (
    <UserMenu user={user} signOutAction={signOutAction} />
  ) : (
    <>
      <Button variant="ghost" render={<Link href="/login" />}>
        Sign in
      </Button>
      <Button render={<Link href="/login" />}>Start free</Button>
    </>
  )

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/90 backdrop-blur-md">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6 lg:px-8"
      >
        <Link href="/" aria-label="ExamOps home" className="text-foreground">
          <LogoMark withWordmark />
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <HeaderSearch className="ml-auto hidden w-full max-w-xs md:block" />

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {authSlot}
        </div>

        <AppHeaderMobileMenu
          links={links}
          search={<HeaderSearch />}
          authSlot={authSlot}
        />
      </nav>
    </header>
  )
}
