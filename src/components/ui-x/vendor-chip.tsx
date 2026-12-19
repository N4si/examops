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
      {v?.logo && (
        <span
          aria-hidden="true"
          className="inline-flex h-[22px] items-center rounded bg-white px-0.5"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={v.logo} alt="" style={{ height: 16, width: "auto" }} className="max-w-[44px] object-contain" />
        </span>
      )}
      {label ?? v?.name ?? "All"}
    </button>
  )
}
