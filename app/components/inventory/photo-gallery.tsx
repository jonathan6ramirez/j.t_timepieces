// j.t_timepieces/app/components/inventory/photo-gallery.tsx
// Big photo with arrows, swipe and thumbnails. Click or tap it to open the
// full-screen viewer, where you can zoom in.
"use client"

import * as React from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Expand, Watch } from "lucide-react"
import { PhotoViewer } from "./photo-viewer"
import { cn } from "@/lib/utils"

export function PhotoGallery({ photos, alt }: { photos: string[]; alt: string }) {
  const [index, setIndex] = React.useState(0)
  const [viewing, setViewing] = React.useState(false)
  const strip = React.useRef<HTMLDivElement>(null)

  // Keep the current photo's thumbnail in view when swiping through many photos.
  React.useEffect(() => {
    const row = strip.current
    const thumb = row?.children[index] as HTMLElement | undefined
    if (!row || !thumb) return
    const left = thumb.offsetLeft - row.offsetLeft
    if (left < row.scrollLeft || left + thumb.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollTo({ left: left - (row.clientWidth - thumb.offsetWidth) / 2, behavior: "smooth" })
    }
  }, [index])
  const touchX = React.useRef<number | null>(null)
  const count = photos.length
  const go = React.useCallback((step: number) => setIndex((i) => (i + step + count) % count), [count])

  if (!count) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-lg border bg-muted text-muted-foreground">
        <Watch className="size-14" strokeWidth={1} />
      </div>
    )
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div
        className="group relative aspect-square cursor-zoom-in overflow-hidden rounded-lg border bg-muted"
        onClick={() => setViewing(true)}
        tabIndex={count > 1 ? 0 : undefined}
        role={count > 1 ? "region" : undefined}
        aria-roledescription={count > 1 ? "carousel" : undefined}
        aria-label={count > 1 ? `Photos, ${index + 1} of ${count}` : undefined}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(-1)
          if (e.key === "ArrowRight") go(1)
        }}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current == null) return
          const dx = e.changedTouches[0].clientX - touchX.current
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
          touchX.current = null
        }}
      >
        {photos.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={i === 0 ? alt : `${alt}, photo ${i + 1}`}
            fill
            priority={i === 0}
            sizes="(min-width: 1024px) 560px, 100vw"
            quality={90}
            // The whole photo, never cropped.
            className={cn("object-contain transition-opacity duration-300", i === index ? "opacity-100" : "opacity-0")}
            aria-hidden={i !== index}
          />
        ))}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            setViewing(true)
          }}
          aria-label="View full screen and zoom"
          title="View full screen and zoom"
          className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-background/90 shadow-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
        >
          <Expand className="size-4" />
        </button>
        {count > 1 && (
          <>
            <Arrow side="left" onClick={() => go(-1)} />
            <Arrow side="right" onClick={() => go(1)} />
            <span className="absolute bottom-3 right-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium tabular-nums shadow-sm">
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <div ref={strip} className="relative flex min-w-0 gap-2 overflow-x-auto pb-1">
          {photos.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index}
              className={cn(
                "relative size-16 shrink-0 overflow-hidden rounded-md border-2 bg-muted transition-opacity sm:size-20",
                i === index ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
              )}
            >
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      {viewing && <PhotoViewer photos={photos} alt={alt} index={index} onIndexChange={setIndex} onClose={() => setViewing(false)} />}
    </div>
  )
}

function Arrow({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      aria-label={side === "left" ? "Previous photo" : "Next photo"}
      className={cn(
        "absolute top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 shadow-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100",
        side === "left" ? "left-3" : "right-3"
      )}
    >
      <Icon className="size-5" />
    </button>
  )
}
