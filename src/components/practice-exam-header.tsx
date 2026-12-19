"use client"

import Link from "next/link"
import { Flag } from "lucide-react"

import { LogoMark } from "@/components/brand/logo"
import { cn } from "@/lib/utils"

// Player top bar (docs/design/final/practice.html): mark, exam context,
// question count, timer, Flag, Exit, and a progress bar along the bottom.
export function PracticeExamHeader({
  contextLabel,
  current,
  total,
  timerLabel,
  timerLabelA11y,
  isOverTime,
  isFlagged,
  onToggleFlag,
  exitHref,
}: {
  contextLabel: string
  current: number
  total: number
  timerLabel: string
  timerLabelA11y: string
  isOverTime: boolean
  isFlagged?: boolean
  onToggleFlag?: () => void
  exitHref: string
}) {
  const progress = total > 0 ? Math.round((current / total) * 100) : 0

  return (
    <header className="border-b border-border bg-white">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-4 px-6 py-3.5">
        <div className="flex min-w-0 items-center gap-4">
          <Link href="/" aria-label="ExamOps home" className="inline-flex rounded-md">
            <LogoMark size={30} />
          </Link>
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate font-mono text-xs text-[#64748B]">{contextLabel}</span>
            <span className="text-base font-semibold">
              Question {current} of {total}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <span
            className={cn(
              "font-mono text-[15px] tabular-nums",
              isOverTime ? "font-semibold text-incorrect" : "text-[#334155]"
            )}
            role="timer"
            aria-label={timerLabelA11y}
          >
            {timerLabel}
          </span>
          {onToggleFlag && (
            <button
              type="button"
              onClick={onToggleFlag}
              aria-pressed={isFlagged}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3.5 text-sm",
                isFlagged
                  ? "border-flag bg-[#FFFBEB] font-semibold text-[#92400E]"
                  : "border-input bg-white hover:bg-muted"
              )}
            >
              <Flag className="size-4" aria-hidden="true" />
              {isFlagged ? "Flagged" : "Flag"}
            </button>
          )}
          <Link
            href={exitHref}
            className="inline-flex h-9 items-center rounded-lg border border-input bg-white px-3.5 text-sm hover:bg-muted"
          >
            Exit
          </Link>
        </div>
      </div>
      <div
        className="h-1 bg-border"
        role="progressbar"
        aria-label="Progress through the questions"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={current}
      >
        <div className="h-1 bg-signal transition-[width]" style={{ width: `${progress}%` }} />
      </div>
    </header>
  )
}
