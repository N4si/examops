import { notFound } from "next/navigation"

import { PracticeExam, type PracticeQuestion } from "@/components/practice-exam"
import { auth } from "@/lib/auth"
import { getCatalogCert } from "@/lib/catalog"
import { prisma } from "@/lib/prisma"

export default async function PracticeSetPage({
  params,
}: {
  params: { setId: string }
}) {
  const [set, session] = await Promise.all([
    prisma.practiceSet.findUnique({
      where: { id: params.setId },
      include: { cert: true },
    }),
    auth(),
  ])

  if (!set) notFound()

  const rows = await prisma.question.findMany({
    where: { practiceSetId: set.id },
    orderBy: { createdAt: "asc" },
  })

  // Answers and explanations stay on the server — they're returned by the
  // grading server actions only after the user submits.
  const questions: PracticeQuestion[] = rows.map((q) => ({
    id: q.id,
    domain: q.domain,
    text: q.text,
    options: q.options as string[],
    multiSelect: q.correctAnswers.length > 1,
  }))

  const catalogCert = getCatalogCert(set.cert.slug)

  return (
    <PracticeExam
      questions={questions}
      setId={set.id}
      certName={catalogCert?.name ?? set.cert.name}
      examCode={catalogCert?.code ?? set.cert.name}
      setName={set.name}
      exitHref={`/certs/${set.cert.slug}`}
      passingScore={set.cert.passingScore}
      examDurationMinutes={set.cert.examDurationMinutes}
      isSignedIn={Boolean(session?.user)}
    />
  )
}
