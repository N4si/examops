import { cn } from "@/lib/utils"

// ExamOps mark (docs/design/final/brand.html): a command prompt and a check
// mark. The paths are the brand mark exactly; do not edit them.
export function LogoMark({
  size = 32,
  title,
  className,
}: {
  size?: number
  /** Accessible name. Omit when the mark sits next to the wordmark. */
  title?: string
  className?: string
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <rect width="32" height="32" rx="8" fill="#4F46E5" />
      <path
        d="M6 10l5 6-5 6"
        fill="none"
        stroke="#FFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 18l3.5 3.5 6.5-9"
        fill="none"
        stroke="#FFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/**
 * Mark plus wordmark. `variant="light"` is for light backgrounds (ink
 * wordmark), `variant="dark"` for Midnight backgrounds (white wordmark).
 */
export function Logo({
  variant = "light",
  size = 30,
  className,
}: {
  variant?: "light" | "dark"
  size?: number
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 font-heading font-bold tracking-[-0.02em]",
        variant === "dark" ? "text-white" : "text-ink",
        className
      )}
      style={{ fontSize: Math.round(size * 0.66) }}
    >
      <LogoMark size={size} />
      ExamOps
    </span>
  )
}
