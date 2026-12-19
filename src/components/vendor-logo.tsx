import { VENDORS, type VendorId } from "@/lib/catalog"

// Maps Certification.logoSlug (database) to the official vendor logos in
// public/brand/vendors (see public/brand/SOURCES.md). Vendors without an
// official file get a neutral placeholder; we never draw vendor logos.
const SLUG_TO_VENDOR: Record<string, VendorId> = {
  aws: "aws",
  azure: "azure",
  gcp: "google-cloud",
  "google-cloud": "google-cloud",
  kubernetes: "cncf",
  cncf: "cncf",
  hashicorp: "hashicorp",
  terraform: "hashicorp",
}

export function vendorIdForSlug(slug: string): VendorId | undefined {
  return SLUG_TO_VENDOR[slug]
}

/** Official vendor logo at a given height (logos are wordmarks, so width varies). */
export function VendorLogo({ slug, size = 24 }: { slug: string; size?: number }) {
  const id = vendorIdForSlug(slug)
  const v = id ? VENDORS[id] : undefined
  if (!v?.logo) {
    return (
      <div
        className="shrink-0 rounded-full bg-muted"
        style={{ width: size, height: size }}
        aria-hidden="true"
      />
    )
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={v.logo}
      alt={`${v.name} logo`}
      height={size}
      className="shrink-0 object-contain"
      style={{ height: size, width: "auto", maxWidth: size * 4 }}
    />
  )
}
