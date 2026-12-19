import { cn } from "@/lib/utils"

// Indigo rounded square with a white check (canvas board 03). The square stays
// the fill indigo in both themes; the wordmark inherits the current text color.
export function LogoMark({
  size = 28,
  withWordmark = false,
  className,
}: {
  size?: number
  withWordmark?: boolean
  className?: string
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 28 28"
        aria-hidden={withWordmark ? "true" : undefined}
        role={withWordmark ? undefined : "img"}
        aria-label={withWordmark ? undefined : "ExamOps"}
        className="shrink-0"
      >
        <rect width="28" height="28" rx="8" fill="#4F46E5" />
        <path
          d="M8 14.5l4 4 8-9"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {withWordmark && (
        <span className="text-base font-bold tracking-tight">ExamOps</span>
      )}
    </span>
  )
}
