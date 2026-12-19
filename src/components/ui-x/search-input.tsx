"use client"

import type { ComponentProps } from "react"
import { Search } from "lucide-react"

import { cn } from "@/lib/utils"

export function SearchInput({
  label,
  className,
  inputClassName,
  ...props
}: Omit<ComponentProps<"input">, "type"> & {
  /** Accessible label; visually hidden. */
  label: string
  inputClassName?: string
}) {
  return (
    <label
      className={cn(
        "flex items-center gap-2.5 rounded-xl border border-input bg-card px-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring",
        className
      )}
    >
      <Search className="size-[18px] shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        className={cn(
          "h-12 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-[#64748B] focus-visible:outline-none",
          inputClassName
        )}
        {...props}
      />
    </label>
  )
}
