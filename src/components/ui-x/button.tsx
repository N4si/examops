import Link from "next/link"
import type { ComponentProps, ReactNode } from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// Buttons from docs/design/final. Primary = Signal fill, secondary = outlined,
// ghost = text only. Pass href to render a link that looks like a button.
export const buttonXVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] font-semibold whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-signal text-white hover:bg-signal-hover",
        secondary:
          "border border-input bg-transparent text-foreground hover:bg-muted",
        ghost: "text-link hover:bg-muted hover:text-link-hover",
      },
      size: {
        sm: "h-9 px-3.5 text-sm",
        md: "h-11 px-4 text-sm",
        lg: "h-12 px-[22px] text-base",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
)

type Variants = VariantProps<typeof buttonXVariants>

type ButtonAsButton = Variants &
  ComponentProps<"button"> & { href?: undefined; children: ReactNode }
type ButtonAsLink = Variants &
  Omit<ComponentProps<typeof Link>, "href"> & { href: string; children: ReactNode }

export function ButtonX(props: ButtonAsButton | ButtonAsLink) {
  if (props.href !== undefined) {
    const { variant, size, className, href, ...rest } = props as ButtonAsLink
    return (
      <Link href={href} className={cn(buttonXVariants({ variant, size }), className)} {...rest} />
    )
  }
  const { variant, size, className, type = "button", ...rest } = props as ButtonAsButton
  return (
    <button type={type} className={cn(buttonXVariants({ variant, size }), className)} {...rest} />
  )
}
