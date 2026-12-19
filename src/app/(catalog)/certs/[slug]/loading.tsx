import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <>
      <section className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-4 px-6 pt-8 pb-7">
          <Skeleton className="h-4 w-40 bg-border/60" />
          <div className="flex items-center gap-4">
            <Skeleton className="size-20 rounded-xl bg-border/60" />
            <Skeleton className="h-9 w-96 max-w-full bg-border/60" />
          </div>
          <Skeleton className="h-5 w-full max-w-2xl bg-border/60" />
        </div>
      </section>
      <div className="mx-auto flex max-w-[1120px] flex-wrap gap-7 px-6 pt-8">
        <Skeleton className="h-96 flex-[999_1_560px] rounded-2xl bg-border/60" />
        <Skeleton className="h-64 flex-[1_1_300px] rounded-2xl bg-border/60" />
      </div>
    </>
  )
}
