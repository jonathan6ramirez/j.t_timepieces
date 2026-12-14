// j.t_timepieces/app/components/condition-guide.tsx
// "Condition guide" link next to a watch's condition: opens a dialog that
// explains every grade, with this watch's highlighted.
"use client"

import { useRef } from "react"
import { X } from "lucide-react"
import { CONDITIONS } from "@/lib/listings"
import { cn } from "@/lib/utils"

export function ConditionGuide({ current }: { current: string | null }) {
  const ref = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        Condition guide
      </button>
      <dialog
        ref={ref}
        aria-labelledby="condition-guide-title"
        // A click on the dimmed backdrop (outside the panel) closes it.
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto max-h-[85dvh] w-[min(34rem,calc(100vw-2rem))] overflow-hidden rounded-xl border bg-card p-0 text-foreground shadow-xl backdrop:bg-black/50"
      >
        <div className="flex max-h-[85dvh] flex-col">
          <div className="flex items-center justify-between gap-4 border-b px-5 py-4">
            <h2 id="condition-guide-title" className="text-lg font-semibold tracking-tight">
              Condition guide
            </h2>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="space-y-4 overflow-y-auto px-5 py-4">
            {CONDITIONS.map((c) => {
              const here = c.value === current
              return (
                <section
                  key={c.value}
                  className={cn("rounded-lg px-3 py-2", here && "bg-secondary ring-1 ring-border")}
                  aria-current={here ? "true" : undefined}
                >
                  <h3 className="flex items-baseline gap-2 text-sm font-semibold uppercase tracking-widest">
                    {c.label}
                    {here && <span className="text-[11px] font-medium normal-case tracking-normal text-muted-foreground">This watch</span>}
                  </h3>
                  <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-muted-foreground">
                    {c.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        </div>
      </dialog>
    </>
  )
}
