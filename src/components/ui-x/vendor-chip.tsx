import { VendorLogo } from "@/components/ui-x/brand-images"
import { VENDORS, type VendorId } from "@/lib/catalog"
import { cn } from "@/lib/utils"

/** Vendor filter chip: a toggle button with the vendor's official logo. */
export function VendorChip({
  vendor,
  label,
  pressed,
  onClick,
}: {
  /** null = the "All" chip. */
  vendor: VendorId | null
  label?: string
  pressed: boolean
  onClick: () => void
}) {
  const v = vendor ? VENDORS[vendor] : null
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors",
        pressed
          ? "border-ink bg-ink text-white"
          : "border-border bg-white text-ink hover:border-[#CBD5E1]"
      )}
    >
      {vendor && <VendorLogo vendor={vendor} onDark={pressed} height={18} className="pointer-events-none" decorative />}
      {label ?? v?.name ?? "All"}
    </button>
  )
}
