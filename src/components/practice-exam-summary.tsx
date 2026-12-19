"use client"

import { useState } from "react"

import { ButtonX } from "@/components/ui-x/button"
import { cn } from "@/lib/utils"

export type DomainStat = { domain: string; correct: number; total: number }
export type MissedQuestion = {
  text: string
  options: string[]
  correctAnswers: string[]
  explanation: string
  detailedExplanation: string
}

function formatTime(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m}:${String(s).padStart(2, "0")}`
}

export function PracticeExamSummary({
  correctCount,
  totalCount,
  passingScore,
  domainStats,
  elapsedSeconds,
  missedQuestions,
  onRetake,
}: {
  correctCount: number
  totalCount: number
  passingScore: number | null
  domainStats: DomainStat[]
  elapsedSeconds: number
  missedQuestions: MissedQuestion[]
  onRetake: () => void
}) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null)
  const percent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0
  const passed = passingScore != null ? percent >= passingScore : null

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <section className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-white px-6 py-10 text-center">
          <h1 className="sr-only">Your results</h1>
          <p className="font-heading text-5xl font-bold tracking-[-0.02em]">
            {correctCount} / {totalCount}
          </p>
          <p className="font-heading text-lg text-[#475569]">{percent}%</p>
          {passed !== null && (
            <span
              className={cn(
                "rounded-full px-3 py-1 text-sm font-medium",
                passed ? "bg-[#DCFCE7] text-[#166534]" : "bg-[#FEE2E2] text-[#991B1B]"
              )}
            >
              {passed ? "Pass" : "Not yet passing"} · {passingScore}% required
            </span>
          )}
          <p className="font-mono text-sm text-[#475569]">
            Time taken {formatTime(elapsedSeconds)}
          </p>
      </section>

      {domainStats.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="font-heading text-xl font-bold">By domain</h2>
          {domainStats.map((stat) => {
            const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0
            return (
              <div key={stat.domain} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span>{stat.domain}</span>
                  <span className="font-mono text-[#475569]">
                    {stat.correct}/{stat.total}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-signal transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}

      {missedQuestions.length > 0 && (
        <div className="flex flex-col gap-3">
          <h2 className="font-heading text-xl font-bold">Missed questions</h2>
          <div className="flex flex-col gap-2">
            {missedQuestions.map((q, i) => (
              <div key={i} className="flex flex-col gap-2 rounded-xl border border-border bg-white p-4">
                  <button
                    type="button"
                    onClick={() => setExpandedIndex(expandedIndex === i ? null : i)}
                    aria-expanded={expandedIndex === i}
                    className="flex items-start justify-between gap-3 rounded-md text-left"
                  >
                    <span className="text-sm">
                      {q.text.length > 120 ? `${q.text.slice(0, 120)}…` : q.text}
                    </span>
                    <span className="shrink-0 text-sm font-semibold text-link">
                      {expandedIndex === i ? "Hide" : "Review answer"}
                    </span>
                  </button>

                  {expandedIndex === i && (
                    <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
                      <div className="grid gap-2">
                        {q.options.map((option) => {
                          const isRight = q.correctAnswers.includes(option)
                          return (
                            <div
                              key={option}
                              className={cn(
                                "rounded-lg border border-border p-2.5 text-sm",
                                isRight && "border-2 border-correct bg-correct-soft"
                              )}
                            >
                              {option}
                            </div>
                          )
                        })}
                      </div>
                      <p className="text-sm text-[#334155]">{q.explanation}</p>
                      <p className="text-sm text-[#334155]">
                        {q.detailedExplanation}
                      </p>
                    </div>
                  )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <ButtonX onClick={onRetake} className="flex-1">
          Retake this exam
        </ButtonX>
        <ButtonX href="/certifications" variant="secondary" className="flex-1">
          Try another certification
        </ButtonX>
      </div>
    </div>
  )
}
