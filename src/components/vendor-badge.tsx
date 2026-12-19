import type { CSSProperties } from "react"

import { cn } from "@/lib/utils"

// Initial-letter vendor tile. Replaced by official logos (ui-x/brand-images)
// in the new design; kept until the old home page is removed.
const SIZES = {
  sm: { box: 32, icon: 18, text: "text-sm" },
  md: { box: 48, icon: 28, text: "text-lg" },
  lg: { box: 64, icon: 36, text: "text-2xl" },
} as const

export function VendorBadge({
  slug,
  vendor,
  brandColor,
  size = "md",
}: {
  slug: string
  vendor: string
  brandColor: string
  size?: keyof typeof SIZES
}) {
  const { box, text } = SIZES[size]
  void slug

  return (
    <div
      className={cn("flex shrink-0 items-center justify-center rounded-lg", text)}
      style={
        {
          width: box,
          height: box,
          backgroundColor: `color-mix(in oklch, ${brandColor} 20%, transparent)`,
          color: brandColor,
        } as CSSProperties
      }
      aria-hidden="true"
    >
      <span className="font-bold">{vendor.charAt(0).toUpperCase()}</span>
    </div>
  )
}
