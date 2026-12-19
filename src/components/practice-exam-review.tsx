"use client"

import { useState } from "react"

import { ButtonX } from "@/components/ui-x/button"
import { cn } from "@/lib/utils"

export type ReviewQuestionSummary = {
  index: number
  text: string
  answered: boolean
  flagged: boolean
}

export function PracticeExamReview({
  questions,
  onJump,
  onSubmit,
  submitting = false,
}: {
  questions: ReviewQuestionSummary[]
  onJump: (index: number) => void
  onSubmit: () => void
  submitting?: boolean
}) {
  const [confirmingSubmit, setConfirmingSubmit] = useState(false)
  const unansweredCount = questions.filter((q) => !q.answered).length

  function handleSubmitClick() {
    if (unansweredCount > 0 && !confirmingSubmit) {
      setConfirmingSubmit(true)
      return
    }
    onSubmit()
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-[-0.02em]">Review your answers</h1>
        <p className="mt-1 text-[#475569]">
          {questions.length - unansweredCount} of {questions.length} answered
          {unansweredCount > 0 && ` · ${unansweredCount} unanswered`}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {questions.map((q) => (
          <button
            key={q.index}
            type="button"
            onClick={() => onJump(q.index)}
            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-white p-4 text-left transition-colors hover:border-[#CBD5E1]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="shrink-0 font-mono text-sm text-[#64748B]">
                {q.index + 1}
              </span>
              <span className="truncate text-sm">{q.text}</span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {q.flagged && (
                <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-xs font-semibold text-[#92400E]">
                  Flagged
                </span>
              )}
              <span
                className={cn(
                  "rounded-full border px-2 py-0.5 text-xs",
                  q.answered
                    ? "border-transparent bg-signal-soft font-semibold text-signal-link"
                    : "border-border text-[#475569]"
                )}
              >
                {q.answered ? "Answered" : "Unanswered"}
              </span>
            </div>
          </button>
        ))}
      </div>

      {confirmingSubmit && unansweredCount > 0 && (
        <div className="rounded-xl border border-flag bg-[#FFFBEB] p-4">
          <p className="text-sm font-medium">
            You have {unansweredCount} unanswered question{unansweredCount === 1 ? "" : "s"}.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Submit anyway, or go back and finish them first?
          </p>
          <div className="mt-3 flex gap-2">
            <ButtonX variant="secondary" onClick={() => setConfirmingSubmit(false)}>
              Go back
            </ButtonX>
            <ButtonX onClick={onSubmit} disabled={submitting}>
              {submitting ? "Submitting…" : "Submit anyway"}
            </ButtonX>
          </div>
        </div>
      )}

      {!confirmingSubmit && (
        <ButtonX size="lg" onClick={handleSubmitClick} disabled={submitting} className="mt-2">
          {submitting ? "Submitting…" : "Submit exam"}
        </ButtonX>
      )}
    </div>
  )
}
