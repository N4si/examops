"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { FileQuestion } from "lucide-react"

import { checkPracticeAnswer, submitExamAttempt } from "@/app/actions/exam"
import { LogoMark } from "@/components/brand/logo"
import { PracticeExamHeader } from "@/components/practice-exam-header"
import {
  PracticeExamNavigator,
  type NavigatorQuestionStatus,
} from "@/components/practice-exam-navigator"
import { PracticeExamReview } from "@/components/practice-exam-review"
import {
  PracticeExamSummary,
  type DomainStat,
  type MissedQuestion,
} from "@/components/practice-exam-summary"
import { ButtonX } from "@/components/ui-x/button"
import { EmptyStateX } from "@/components/ui-x/empty-state"
import type { PracticeFeedback } from "@/lib/exam-grading"
import { SIGN_IN_TO_CHECK_ERROR, SIGN_IN_TO_SUBMIT_ERROR } from "@/lib/signed-in-gate"
import { cn } from "@/lib/utils"

export type PracticeQuestion = {
  id: string
  domain: string
  text: string
  options: string[]
  // Only whether to render checkboxes vs radios — correct answers and
  // explanations are fetched from the server after the user submits.
  multiSelect: boolean
}

// Questions have no source field yet (needs a schema change). The player shows
// a source link when one is provided.
type Feedback = PracticeFeedback & { sourceUrl?: string; sourceTitle?: string }

type AnswerState = { selected: string[]; submitted: boolean; showDetailed: boolean }
type Mode = "practice" | "exam"
type Phase = "setup" | "in-progress" | "review" | "summary"

function formatClock(totalSeconds: number) {
  const clamped = Math.max(0, totalSeconds)
  const m = Math.floor(clamped / 60)
  const s = clamped % 60
  return `${m}:${String(s).padStart(2, "0")}`
}

// Deterministic per-seed PRNG (mulberry32) — same seed always produces the
// same shuffle, so a re-render mid-attempt doesn't reshuffle under the user.
function mulberry32(seed: number) {
  let state = seed | 0
  return function random() {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle<T>(array: T[], random: () => number): T[] {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

// Answers are submitted as option text, not an option index, so shuffling
// `options` never requires remapping anything on the server.
function shuffleForAttempt(source: PracticeQuestion[], seed: number): PracticeQuestion[] {
  const random = mulberry32(seed)
  return shuffle(source, random).map((q) => ({ ...q, options: shuffle(q.options, random) }))
}

export function PracticeExam({
  questions,
  setId,
  certName,
  examCode,
  setName,
  exitHref,
  passingScore,
  examDurationMinutes,
  isSignedIn = false,
}: {
  questions: PracticeQuestion[]
  setId: string
  certName: string
  /** Exam code shown in the player header, e.g. CLF-C02. */
  examCode: string
  setName: string
  /** Where Exit and the empty state go, normally the certification page. */
  exitHref: string
  passingScore: number | null
  examDurationMinutes: number
  isSignedIn?: boolean
}) {
  const [phase, setPhase] = useState<Phase>("setup")
  const [mode, setMode] = useState<Mode>("practice")
  const [activeQuestions, setActiveQuestions] = useState<PracticeQuestion[]>(questions)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, AnswerState>>({})
  const [flagged, setFlagged] = useState<Set<string>>(new Set())
  const [examStartedAt, setExamStartedAt] = useState<Date | null>(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  )
  const [finalCorrect, setFinalCorrect] = useState(0)
  const [finalDomainStats, setFinalDomainStats] = useState<DomainStat[]>([])
  const [finalMissed, setFinalMissed] = useState<MissedQuestion[]>([])
  // Practice-mode feedback per question, filled in by the server on submit.
  const [feedback, setFeedback] = useState<Record<string, Feedback>>({})
  const [checkingAnswer, setCheckingAnswer] = useState(false)
  const [checkError, setCheckError] = useState<string | null>(null)
  // Set when the server says the session is gone (e.g. it expired mid-attempt).
  const [signInRequired, setSignInRequired] = useState(false)
  // Set when a signed-out user tries to submit an exam.
  const [submitNeedsSignIn, setSubmitNeedsSignIn] = useState(false)
  const [submittingExam, setSubmittingExam] = useState(false)
  const [submitError, setSubmitError] = useState(false)
  // Guards against a double submit (e.g. the auto-submit effect re-firing on
  // every timer tick while the server request is in flight).
  const submittingRef = useRef(false)

  const examDurationSeconds = examDurationMinutes * 60
  const remainingSeconds = examDurationSeconds - elapsedSeconds
  const isOverTime = mode === "exam" && remainingSeconds < 5 * 60

  function getAnswerState(questionId: string): AnswerState {
    return answers[questionId] ?? { selected: [], submitted: false, showDetailed: false }
  }

  async function finalizeExam() {
    if (submittingRef.current || !examStartedAt) return
    // Grading needs a session; don't send answers just to get an error back.
    if (!isSignedIn || signInRequired) {
      setSubmitNeedsSignIn(true)
      setPhase("review")
      return
    }
    submittingRef.current = true
    setSubmittingExam(true)
    setSubmitError(false)

    const submittedAnswers: Record<string, string[]> = {}
    for (const q of activeQuestions) {
      const selected = getAnswerState(q.id).selected
      if (selected.length > 0) submittedAnswers[q.id] = selected
    }

    try {
      const result = await submitExamAttempt({
        setId,
        startedAt: examStartedAt.toISOString(),
        answers: submittedAnswers,
      })
      if (!result.ok) {
        if (result.error === SIGN_IN_TO_SUBMIT_ERROR) {
          setSignInRequired(true)
          setSubmitNeedsSignIn(true)
        } else {
          setSubmitError(true)
        }
        setPhase("review")
        return
      }

      // Keep the summary in this attempt's shuffled order, as before.
      const position = new Map(activeQuestions.map((q, i) => [q.id, i]))
      const domainOrder = Array.from(new Set(activeQuestions.map((q) => q.domain)))
      const domainStats: DomainStat[] = [...result.domainStats].sort(
        (a, b) => domainOrder.indexOf(a.domain) - domainOrder.indexOf(b.domain)
      )
      const missed: MissedQuestion[] = [...result.missed]
        .sort((a, b) => (position.get(a.questionId) ?? 0) - (position.get(b.questionId) ?? 0))
        .map((m) => ({
          text: m.text,
          options: activeQuestions[position.get(m.questionId) ?? -1]?.options ?? m.options,
          correctAnswers: m.correctAnswers,
          explanation: m.explanation,
          detailedExplanation: m.detailedExplanation,
        }))

      setFinalCorrect(result.correctCount)
      setFinalDomainStats(domainStats)
      setFinalMissed(missed)
      setSaveState(result.saved ? "saved" : isSignedIn ? "error" : "idle")
      setPhase("summary")
    } catch {
      setSubmitError(true)
      // Land on the review screen so the user can retry the submit manually.
      setPhase("review")
    } finally {
      submittingRef.current = false
      setSubmittingExam(false)
    }
  }

  // Timer: ticks while an attempt is actively in progress (including review,
  // which still counts against exam-mode time). Stops on setup/summary.
  useEffect(() => {
    if (phase !== "in-progress" && phase !== "review") return
    const interval = setInterval(() => {
      setElapsedSeconds((s) => s + 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [phase])

  // Exam-mode auto-submit when the countdown hits zero.
  useEffect(() => {
    if (mode !== "exam" || phase !== "in-progress") return
    if (remainingSeconds > 0) return
    void finalizeExam()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSeconds, mode, phase])

  function startExam() {
    setActiveQuestions(shuffleForAttempt(questions, Date.now()))
    setExamStartedAt(new Date())
    setPhase("in-progress")
  }

  function goToIndex(index: number) {
    if (index < 0 || index >= activeQuestions.length) return
    setCurrentIndex(index)
    setCheckError(null)
  }

  function toggleOption(option: string) {
    const q = activeQuestions[currentIndex]
    const isMultiSelect = q.multiSelect
    setAnswers((current) => {
      const existing = current[q.id] ?? { selected: [], submitted: false, showDetailed: false }
      if (existing.submitted) return current
      const nextSelected = isMultiSelect
        ? existing.selected.includes(option)
          ? existing.selected.filter((o) => o !== option)
          : [...existing.selected, option]
        : [option]
      return { ...current, [q.id]: { ...existing, selected: nextSelected } }
    })
  }

  function toggleFlag(questionId: string) {
    setFlagged((current) => {
      const next = new Set(current)
      if (next.has(questionId)) next.delete(questionId)
      else next.add(questionId)
      return next
    })
  }

  async function handleSubmitAnswer() {
    const q = activeQuestions[currentIndex]
    if (checkingAnswer) return
    setCheckingAnswer(true)
    setCheckError(null)
    try {
      const result = await checkPracticeAnswer({
        questionId: q.id,
        selected: getAnswerState(q.id).selected,
      })
      if (!result.ok) {
        if (result.error === SIGN_IN_TO_CHECK_ERROR) setSignInRequired(true)
        else setCheckError(result.error)
        return
      }
      setFeedback((current) => ({
        ...current,
        [q.id]: {
          isCorrect: result.isCorrect,
          correctAnswers: result.correctAnswers,
          explanation: result.explanation,
          detailedExplanation: result.detailedExplanation,
        },
      }))
      setAnswers((current) => ({
        ...current,
        [q.id]: { ...(current[q.id] ?? { selected: [], showDetailed: false }), submitted: true },
      }))
    } catch {
      setCheckError("Couldn't check your answer. Please try again.")
    } finally {
      setCheckingAnswer(false)
    }
  }

  function handleToggleDetailed() {
    const q = activeQuestions[currentIndex]
    setAnswers((current) => ({
      ...current,
      [q.id]: { ...getAnswerState(q.id), showDetailed: true },
    }))
  }

  function handleFinishExam() {
    const unansweredCount = activeQuestions.filter(
      (q) => getAnswerState(q.id).selected.length === 0
    ).length
    if (mode === "exam" && unansweredCount > 0) {
      const proceed = window.confirm(
        `You have ${unansweredCount} unanswered question${unansweredCount === 1 ? "" : "s"}. Go to review anyway?`
      )
      if (!proceed) return
    }
    setPhase("review")
  }

  function handleRetake() {
    setPhase("setup")
    setMode("practice")
    setActiveQuestions(questions)
    setCurrentIndex(0)
    setAnswers({})
    setFlagged(new Set())
    setExamStartedAt(null)
    setElapsedSeconds(0)
    setSaveState("idle")
    setFeedback({})
    setCheckError(null)
    setSubmitError(false)
    setSubmitNeedsSignIn(false)
  }

  // Keyboard shortcuts: 1-9 select an option, F flags, arrow keys (or N/P) move.
  useEffect(() => {
    if (phase !== "in-progress") return

    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target as HTMLElement | null
      if (
        target &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable)
      )
        return

      const q = activeQuestions[currentIndex]
      const key = e.key.toLowerCase()

      // Inside the answer radiogroup, arrow keys move between options and
      // select them (standard radio behaviour) instead of changing question.
      const radio = target?.closest('[role="radio"]')
      if (radio && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        const radios = Array.from(
          radio.closest('[role="radiogroup"]')?.querySelectorAll<HTMLElement>('[role="radio"]') ?? []
        )
        const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1
        const next = (radios.indexOf(radio as HTMLElement) + step + radios.length) % radios.length
        e.preventDefault()
        radios[next]?.focus()
        toggleOption(q.options[next])
        return
      }
      if (e.key >= "1" && e.key <= "9") {
        const idx = Number(e.key) - 1
        if (idx < q.options.length) toggleOption(q.options[idx])
      } else if (key === "f") {
        toggleFlag(q.id)
      } else if (e.key === "ArrowRight" || key === "n") {
        e.preventDefault()
        goToIndex(currentIndex + 1)
      } else if (e.key === "ArrowLeft" || key === "p") {
        e.preventDefault()
        goToIndex(currentIndex - 1)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, currentIndex, activeQuestions])

  const contextLabel = `${examCode} · ${setName} · ${mode === "exam" ? "Exam mode" : "Practice mode"}`

  if (questions.length === 0) {
    return (
      <PlayerFrame examCode={examCode} certName={certName} exitHref={exitHref}>
        <EmptyStateX
          icon={FileQuestion}
          title="No questions in this practice set yet."
          action={
            <Link href={exitHref} className="text-sm font-semibold text-link hover:text-link-hover">
              Back to the certification
            </Link>
          }
        />
      </PlayerFrame>
    )
  }

  const mustSignInToCheck = !isSignedIn || signInRequired
  const signInHref = `/login?callbackUrl=${encodeURIComponent(`/practice/${setId}`)}`

  function signInPrompt(message: string) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-signal/30 bg-signal-soft px-4 py-3 text-sm text-ink">
        <span>{message}</span>
        <Link href={signInHref} className="font-semibold text-link hover:text-link-hover">
          Sign in
        </Link>
      </div>
    )
  }

  const signInBanner = !isSignedIn && (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white px-4 py-2.5 text-sm text-[#475569]">
      <span>Sign in to check answers and save your progress.</span>
      <Link href={signInHref} className="font-semibold text-link hover:text-link-hover">
        Sign in
      </Link>
    </div>
  )

  // ---------- Setup screen ----------
  if (phase === "setup") {
    const modes: { value: Mode; title: string; body: string }[] = [
      {
        value: "practice",
        title: "Practice mode",
        body: "Check each answer as you go and read the explanation. No time pressure.",
      },
      {
        value: "exam",
        title: "Exam mode",
        body: `Answer everything, then submit once. ${examDurationMinutes}-minute countdown, like the real exam.`,
      },
    ]
    return (
      <PlayerFrame examCode={examCode} certName={certName} exitHref={exitHref}>
        <div className="mx-auto flex max-w-xl flex-col gap-6">
          {signInBanner}
          <section className="flex flex-col gap-6 rounded-2xl border border-border bg-white p-8">
            <div className="flex flex-col gap-1">
              <p className="font-mono text-xs text-[#64748B]">
                {examCode} · {setName}
              </p>
              <h1 className="font-heading text-2xl font-bold tracking-[-0.02em]">
                {questions.length} question{questions.length === 1 ? "" : "s"}
              </h1>
            </div>
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-3 text-sm font-semibold">Choose a mode</legend>
              {modes.map((m) => (
                <label
                  key={m.value}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-4 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
                    mode === m.value ? "border-2 border-signal bg-signal-soft p-[15px]" : "border-border"
                  )}
                >
                  <input
                    type="radio"
                    name="mode"
                    id={`mode-${m.value}`}
                    value={m.value}
                    checked={mode === m.value}
                    onChange={() => setMode(m.value)}
                    className="mt-1 size-4 accent-signal focus-visible:outline-none"
                  />
                  <span className="flex flex-col gap-1">
                    <span className="text-base font-semibold">{m.title}</span>
                    <span className="text-sm text-[#475569]">{m.body}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            <ButtonX onClick={startExam} size="lg" className="w-full">
              Start {mode === "exam" ? "exam" : "practice"}
            </ButtonX>
          </section>
        </div>
      </PlayerFrame>
    )
  }

  // ---------- Review screen ----------
  if (phase === "review") {
    const reviewQuestions = activeQuestions.map((q, i) => ({
      index: i,
      text: q.text,
      answered: getAnswerState(q.id).selected.length > 0,
      flagged: flagged.has(q.id),
    }))

    return (
      <PlayerFrame examCode={examCode} certName={certName} exitHref={exitHref}>
        {submitNeedsSignIn ? (
          <div className="mx-auto mb-6 max-w-2xl">
            {signInPrompt("Sign in to submit your exam and see your results.")}
          </div>
        ) : (
          signInBanner && <div className="mx-auto mb-6 max-w-2xl">{signInBanner}</div>
        )}
        {submitError && (
          <p role="alert" className="mx-auto mb-4 max-w-2xl text-sm text-incorrect">
            Couldn&apos;t submit your exam. Please try again.
          </p>
        )}
        <PracticeExamReview
          questions={reviewQuestions}
          submitting={submittingExam}
          onJump={(i) => {
            goToIndex(i)
            setPhase("in-progress")
          }}
          onSubmit={() => void finalizeExam()}
        />
      </PlayerFrame>
    )
  }

  // ---------- Summary screen ----------
  if (phase === "summary") {
    return (
      <PlayerFrame examCode={examCode} certName={certName} exitHref={exitHref}>
        {signInBanner && <div className="mx-auto mb-6 max-w-2xl">{signInBanner}</div>}
        {isSignedIn && saveState === "error" && (
          <p role="alert" className="mb-4 text-sm text-incorrect">
            Couldn&apos;t save this attempt. Your score below is still accurate.
          </p>
        )}
        <PracticeExamSummary
          correctCount={finalCorrect}
          totalCount={activeQuestions.length}
          passingScore={passingScore}
          domainStats={finalDomainStats}
          elapsedSeconds={elapsedSeconds}
          missedQuestions={finalMissed}
          onRetake={handleRetake}
        />
      </PlayerFrame>
    )
  }

  // ---------- In-progress screen ----------
  const question = activeQuestions[currentIndex]
  const isMultiSelect = question.multiSelect
  const answerState = getAnswerState(question.id)
  const questionFeedback = feedback[question.id]
  const isCorrect = questionFeedback?.isCorrect ?? false
  const showFeedback = mode === "practice" && answerState.submitted && Boolean(questionFeedback)
  const isLast = currentIndex === activeQuestions.length - 1
  const canCheck = mode === "practice" && !answerState.submitted && !mustSignInToCheck
  const statuses: NavigatorQuestionStatus[] = activeQuestions.map((q) => {
    const f = feedback[q.id]
    const checked = mode === "practice" && getAnswerState(q.id).submitted && f
    return {
      answered: getAnswerState(q.id).selected.length > 0,
      flagged: flagged.has(q.id),
      result: checked ? (f.isCorrect ? "correct" : "incorrect") : undefined,
    }
  })
  const timerSeconds = mode === "exam" ? remainingSeconds : elapsedSeconds

  return (
    <div className="min-h-screen bg-paper text-ink">
      <PracticeExamHeader
        contextLabel={contextLabel}
        current={currentIndex + 1}
        total={activeQuestions.length}
        timerLabel={formatClock(timerSeconds)}
        timerLabelA11y={
          mode === "exam"
            ? `Time remaining ${formatClock(remainingSeconds)}`
            : `Time elapsed ${formatClock(elapsedSeconds)}`
        }
        isOverTime={isOverTime}
        isFlagged={flagged.has(question.id)}
        onToggleFlag={() => toggleFlag(question.id)}
        exitHref={exitHref}
      />

      <main className="mx-auto flex max-w-[1120px] flex-wrap items-start gap-8 px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-6">
          {/* Practice mode shows an inline sign-in prompt under the options instead. */}
          {mode === "exam" && signInBanner}
          <section
            aria-labelledby="question-text"
            className="flex flex-col gap-[22px] rounded-2xl border border-border bg-white p-5 sm:p-9"
          >
            <div className="flex flex-wrap justify-between gap-3">
              <span className="text-[13px] font-semibold text-signal-link">{question.domain}</span>
              <a
                href={`mailto:hello@examops.dev?subject=${encodeURIComponent(`Question error: ${question.id}`)}`}
                className="text-[13px] text-[#64748B] hover:text-ink"
              >
                Report an error
              </a>
            </div>
            <h1 id="question-text" className="text-xl leading-normal font-semibold sm:text-[22px]">
              {question.text}
            </h1>
            {isMultiSelect && (
              <p className="-mt-2 text-sm text-[#475569]">
                Choose {questionFeedback?.correctAnswers.length ?? "all"} that apply.
              </p>
            )}

            <div
              role={isMultiSelect ? "group" : "radiogroup"}
              aria-labelledby="question-text"
              className="flex flex-col gap-3"
            >
              {question.options.map((option, i) => {
                const isSelected = answerState.selected.includes(option)
                const isRight = questionFeedback?.correctAnswers.includes(option) ?? false
                const state = showFeedback
                  ? isRight
                    ? "correct"
                    : isSelected
                      ? "incorrect"
                      : "idle"
                  : isSelected
                    ? "selected"
                    : "idle"

                return (
                  <button
                    key={option}
                    type="button"
                    role={isMultiSelect ? "checkbox" : "radio"}
                    aria-checked={isSelected}
                    aria-disabled={showFeedback || undefined}
                    onClick={() => {
                      if (!showFeedback) toggleOption(option)
                    }}
                    className={cn(
                      "flex items-center gap-3.5 rounded-xl border px-[18px] py-4 text-left text-base transition-colors",
                      state === "idle" && "border-border bg-white",
                      state === "idle" && !showFeedback && "hover:border-[#CBD5E1] hover:bg-paper",
                      state === "selected" && "border-2 border-signal bg-signal-soft px-[17px] py-[15px]",
                      state === "correct" && "border-2 border-correct bg-correct-soft px-[17px] py-[15px]",
                      state === "incorrect" && "border-2 border-incorrect bg-incorrect-soft px-[17px] py-[15px]",
                      showFeedback && "cursor-default"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-[13px]",
                        state === "idle" && "border border-input text-[#64748B]",
                        state === "selected" && "bg-signal text-white",
                        state === "correct" && "bg-[#15803D] text-white",
                        state === "incorrect" && "bg-incorrect text-white"
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className="flex flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                      <span className="flex-1">{option}</span>
                      {state === "incorrect" && (
                        <span className="text-sm font-semibold text-[#B91C1C] sm:shrink-0">Your answer</span>
                      )}
                      {state === "correct" && (
                        <span className="text-sm font-semibold text-[#15803D] sm:shrink-0">
                          {isSelected ? "Your answer · correct" : "Correct answer"}
                        </span>
                      )}
                    </span>
                  </button>
                )
              })}
            </div>

            <div aria-live="polite" className="flex flex-col gap-[22px] empty:hidden">
              {showFeedback && (
                <div className="flex flex-col gap-3 border-t border-border pt-[22px]">
                  <h2 className="text-base font-semibold">
                    <span className={isCorrect ? "text-[#15803D]" : "text-[#B91C1C]"}>
                      {isCorrect ? "Correct." : "Not quite."}
                    </span>{" "}
                    Explanation
                  </h2>
                  <p className="text-[15px] leading-[1.65] text-[#334155]">
                    {questionFeedback?.explanation}
                  </p>
                  {questionFeedback?.detailedExplanation &&
                    (answerState.showDetailed ? (
                      <p className="text-[15px] leading-[1.65] text-[#334155]">
                        {questionFeedback.detailedExplanation}
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={handleToggleDetailed}
                        className="self-start text-sm font-medium text-link hover:text-link-hover"
                      >
                        Show detailed explanation
                      </button>
                    ))}
                  {questionFeedback?.sourceUrl && (
                    <a
                      href={questionFeedback.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="self-start text-sm font-medium text-link hover:text-link-hover"
                    >
                      Source: {questionFeedback.sourceTitle ?? "official documentation"}
                    </a>
                  )}
                </div>
              )}
              {checkError && (
                <p role="alert" className="text-sm text-incorrect">
                  {checkError}
                </p>
              )}
            </div>

            {mode === "practice" &&
              mustSignInToCheck &&
              signInPrompt("Sign in to check your answers and see explanations.")}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <ButtonX
                variant="secondary"
                onClick={() => goToIndex(currentIndex - 1)}
                disabled={currentIndex === 0}
              >
                Previous
              </ButtonX>
              <span className="hidden text-[13px] text-[#64748B] md:inline">
                Keys 1 to {Math.min(question.options.length, 9)} answer · F flags · arrow keys move
              </span>
              {canCheck ? (
                <ButtonX
                  onClick={() => void handleSubmitAnswer()}
                  disabled={answerState.selected.length === 0 || checkingAnswer}
                >
                  {checkingAnswer ? "Checking…" : "Check answer"}
                </ButtonX>
              ) : isLast ? (
                <ButtonX onClick={handleFinishExam}>
                  {mode === "exam" ? "Review and submit" : "Finish"}
                </ButtonX>
              ) : (
                <ButtonX onClick={() => goToIndex(currentIndex + 1)}>Next question</ButtonX>
              )}
            </div>
          </section>
        </div>

        <PracticeExamNavigator
          statuses={statuses}
          currentIndex={currentIndex}
          onJump={goToIndex}
          onFinish={handleFinishExam}
          finishLabel={mode === "exam" ? "Finish exam" : "Finish practice"}
        />
      </main>
    </div>
  )
}

// Light top bar for the setup, review and summary screens.
function PlayerFrame({
  examCode,
  certName,
  exitHref,
  children,
}: {
  examCode: string
  certName: string
  exitHref: string
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex min-w-0 items-center gap-4">
            <Link href="/" aria-label="ExamOps home" className="inline-flex rounded-md">
              <LogoMark size={30} />
            </Link>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="font-mono text-xs text-[#64748B]">{examCode}</span>
              <span className="truncate text-base font-semibold">{certName}</span>
            </div>
          </div>
          <Link
            href={exitHref}
            className="inline-flex h-9 items-center rounded-lg border border-input bg-white px-3.5 text-sm hover:bg-muted"
          >
            Exit
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-[1120px] px-4 pt-8 pb-16 sm:px-6 sm:pt-10">{children}</main>
    </div>
  )
}
