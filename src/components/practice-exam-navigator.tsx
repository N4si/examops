"use client"

import { ButtonX } from "@/components/ui-x/button"
import { cn } from "@/lib/utils"

export type NavigatorQuestionStatus = {
  answered: boolean
  flagged: boolean
  /** Practice mode only, once the answer has been checked. */
  result?: "correct" | "incorrect"
}

function cellLabel(i: number, s: NavigatorQuestionStatus) {
  const parts = [`Question ${i + 1}`]
  if (s.result === "correct") parts.push("correct")
  else if (s.result === "incorrect") parts.push("incorrect")
  else parts.push(s.answered ? "answered" : "not answered")
  if (s.flagged) parts.push("flagged")
  return parts.join(", ")
}

// Question grid (docs/design/final/practice.html): 8 columns, green/red once
// checked in practice mode, Signal tint once answered in exam mode, amber ring
// when flagged, ink ring on the current question (outline is left for focus).
export function PracticeExamNavigator({
  statuses,
  currentIndex,
  onJump,
  onFinish,
  finishLabel = "Finish exam",
}: {
  statuses: NavigatorQuestionStatus[]
  currentIndex: number
  onJump: (index: number) => void
  onFinish: () => void
  finishLabel?: string
}) {
  const correct = statuses.filter((s) => s.result === "correct").length
  const incorrect = statuses.filter((s) => s.result === "incorrect").length
  const answeredUnchecked = statuses.filter((s) => s.answered && !s.result).length
  const notAnswered = statuses.filter((s) => !s.answered && !s.result).length
  const flagged = statuses.filter((s) => s.flagged).length

  return (
    <aside
      aria-label="Question navigator"
      className="flex min-w-0 flex-[1_1_260px] flex-col gap-4 rounded-2xl border border-border bg-white p-6"
    >
      <h2 className="text-[15px] font-semibold">Questions</h2>
      <ol className="grid grid-cols-8 gap-1.5">
        {statuses.map((s, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => onJump(i)}
              aria-label={cellLabel(i, s)}
              aria-current={i === currentIndex ? "step" : undefined}
              className={cn(
                "flex h-[26px] w-full items-center justify-center rounded-md text-[11px] tabular-nums",
                s.result === "correct" && "bg-[#DCFCE7] font-semibold text-[#166534]",
                s.result === "incorrect" && "bg-[#FEE2E2] font-semibold text-[#991B1B]",
                !s.result && s.answered && "bg-signal-soft font-semibold text-signal-link",
                !s.result && !s.answered && "border border-border text-[#64748B]",
                s.flagged && "ring-2 ring-[#B45309] ring-inset",
                i === currentIndex && "shadow-[0_0_0_2px_#fff,0_0_0_4px_#0F172A]"
              )}
            >
              {i + 1}
            </button>
          </li>
        ))}
      </ol>
      <ul className="flex flex-col gap-2 text-[13px] text-[#475569]">
        {(correct > 0 || incorrect > 0) && (
          <>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-correct" />
              Correct · {correct}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-incorrect" />
              Incorrect · {incorrect}
            </li>
          </>
        )}
        {answeredUnchecked > 0 && (
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-signal-soft ring-1 ring-signal/40" />
            Answered · {answeredUnchecked}
          </li>
        )}
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 rounded-[3px] border border-input" />
          Not answered · {notAnswered}
        </li>
        {flagged > 0 && (
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-[3px] ring-2 ring-[#B45309] ring-inset" />
            Flagged · {flagged}
          </li>
        )}
      </ul>
      <ButtonX variant="secondary" onClick={onFinish} className="w-full">
        {finishLabel}
      </ButtonX>
    </aside>
  )
}
