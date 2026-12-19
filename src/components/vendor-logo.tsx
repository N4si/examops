import { VendorLogo as BrandVendorLogo } from "@/components/ui-x/brand-images"
import { vendorIdForSlug } from "@/lib/catalog"

export { vendorIdForSlug }

/**
 * Official vendor logo at a given height (logos are wordmarks, so width
 * varies). Pass onDark on Midnight pages: it uses the vendor's dark file, or
 * a white plate when the vendor publishes none.
 */
export function VendorLogo({
  slug,
  size = 24,
  onDark = false,
  decorative = false,
}: {
  slug: string
  size?: number
  onDark?: boolean
  /** Shown next to the vendor's name: hide the logo from screen readers. */
  decorative?: boolean
}) {
  const id = vendorIdForSlug(slug)
  if (!id) {
    return (
      <div
        className="shrink-0 rounded-full bg-muted"
        style={{ width: size, height: size }}
        aria-hidden="true"
      />
    )
  }
  return <BrandVendorLogo vendor={id} height={size} onDark={onDark} decorative={decorative} className="shrink-0" />
}
