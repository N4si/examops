import { VENDORS, type CatalogCert, type VendorId } from "@/lib/catalog"
import { cn } from "@/lib/utils"

// Official vendor logo (public/brand/vendors, see SOURCES.md). On a dark
// surface we use the vendor's dark-background file when there is one;
// otherwise the light-background file sits on a white plate so it stays
// legible. We never recolour a vendor logo.
export function VendorLogo({
  vendor,
  onDark = false,
  className,
  height = 24,
}: {
  vendor: VendorId
  onDark?: boolean
  className?: string
  height?: number
}) {
  const v = VENDORS[vendor]
  const src = onDark ? (v.logoOnDark ?? v.logo) : v.logo
  const needsPlate = onDark && !v.logoOnDark && Boolean(v.logo)

  if (!src) {
    return (
      <span
        className={cn(
          "inline-flex items-center rounded px-2 text-[11px] font-semibold",
          onDark ? "bg-midnight-border text-[#C3CAD9]" : "bg-[#F1F5F9] text-[#475569]",
          className
        )}
        style={{ height }}
      >
        {v.name}
      </span>
    )
  }

  return (
    <span
      className={cn(
        "inline-flex items-center",
        needsPlate && "rounded-md bg-white px-2 py-1",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={`${v.name} logo`}
        style={{ height, width: "auto" }}
        className="max-w-[140px] object-contain"
        loading="lazy"
      />
    </span>
  )
}

// Official certification badge, or a neutral text badge with the exam code
// when no official file is available.
export function CertBadge({
  cert,
  size = 72,
  onDark = false,
  className,
}: {
  cert: Pick<CatalogCert, "code" | "name" | "badgeImage">
  size?: number
  onDark?: boolean
  className?: string
}) {
  if (cert.badgeImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={cert.badgeImage}
        alt={`${cert.name} badge`}
        width={size}
        height={size}
        className={cn("shrink-0 object-contain", className)}
        style={{ width: size, height: size }}
        loading="lazy"
      />
    )
  }
  return (
    <span
      role="img"
      aria-label={`${cert.code} (no official badge image)`}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-xl p-1 text-center font-mono leading-tight font-medium",
        onDark ? "bg-midnight-border text-[#C3CAD9]" : "bg-signal-soft text-signal-link",
        className
      )}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size / 6.5)) }}
    >
      {cert.code}
    </span>
  )
}
