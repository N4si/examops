import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="min-h-screen bg-paper">
      <div className="h-[61px] border-b border-border bg-white" />
      <main className="mx-auto flex max-w-[1120px] flex-wrap gap-8 px-6 pt-10">
        <Skeleton className="h-96 flex-[999_1_560px] rounded-2xl bg-border/60" />
        <Skeleton className="h-72 flex-[1_1_260px] rounded-2xl bg-border/60" />
      </main>
    </div>
  )
}
