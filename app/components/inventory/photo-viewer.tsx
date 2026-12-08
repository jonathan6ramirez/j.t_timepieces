// j.t_timepieces/app/components/inventory/photo-viewer.tsx
// Full-screen photo viewer with zoom, in the same tab.
//   Desktop: click to zoom in where you clicked (click again to zoom out),
//            scroll wheel to zoom, drag to move around, arrow keys between
//            photos, + / - / 0 to zoom, Esc to close.
//   Phone:   tap to zoom in or out, pinch to zoom, drag to move around,
//            swipe left/right between photos when zoomed out.
"use client"
/* eslint-disable @next/next/no-img-element -- the original photo, unresized, so zooming stays sharp */

import * as React from "react"
import { createPortal } from "react-dom"
import { ChevronLeft, ChevronRight, Minus, Plus, X } from "lucide-react"
import { cn } from "@/lib/utils"

const MAX_SCALE = 4
const TAP_SCALE = 2.5

type View = { s: number; x: number; y: number }
const FIT: View = { s: 1, x: 0, y: 0 }

export function PhotoViewer({
  photos,
  alt,
  index,
  onIndexChange,
  onClose,
}: {
  photos: string[]
  alt: string
  index: number
  onIndexChange: (i: number) => void
  onClose: () => void
}) {
  const count = photos.length
  const stageRef = React.useRef<HTMLDivElement>(null)
  const imgRef = React.useRef<HTMLImageElement>(null)
  const closeRef = React.useRef<HTMLButtonElement>(null)
  const [view, setView] = React.useState<View>(FIT)
  const [animate, setAnimate] = React.useState(true)
  const [loaded, setLoaded] = React.useState(false)

  // Pointer tracking for drag, pinch, tap and swipe.
  const pointers = React.useRef(new Map<number, { x: number; y: number }>())
  const gesture = React.useRef<{
    start: { x: number; y: number }
    view: View
    moved: boolean
    pinch?: { dist: number; mid: { x: number; y: number } }
  } | null>(null)

  const go = React.useCallback(
    (step: number) => {
      if (count < 2) return
      setView(FIT)
      setLoaded(false)
      onIndexChange((index + step + count) % count)
    },
    [count, index, onIndexChange]
  )

  // ---------------------------------------------------------------- geometry

  // The photo's on-screen size when it just fits the screen.
  function fitted() {
    const stage = stageRef.current?.getBoundingClientRect()
    const img = imgRef.current
    if (!stage || !img?.naturalWidth) return { w: 0, h: 0, cw: stage?.width ?? 0, ch: stage?.height ?? 0 }
    const k = Math.min(stage.width / img.naturalWidth, stage.height / img.naturalHeight)
    return { w: img.naturalWidth * k, h: img.naturalHeight * k, cw: stage.width, ch: stage.height }
  }

  // Keep the photo from being dragged off screen.
  function clamp(v: View): View {
    const s = Math.min(MAX_SCALE, Math.max(1, v.s))
    if (s === 1) return FIT
    const { w, h, cw, ch } = fitted()
    const mx = Math.max(0, (w * s - cw) / 2)
    const my = Math.max(0, (h * s - ch) / 2)
    return { s, x: Math.min(mx, Math.max(-mx, v.x)), y: Math.min(my, Math.max(-my, v.y)) }
  }

  // Zoom to scale s, keeping the screen point (px, py) still.
  function zoomAt(v: View, s: number, px: number, py: number): View {
    const stage = stageRef.current?.getBoundingClientRect()
    if (!stage) return v
    const p = { x: px - (stage.left + stage.width / 2), y: py - (stage.top + stage.height / 2) }
    const next = Math.min(MAX_SCALE, Math.max(1, s))
    return clamp({ s: next, x: p.x - ((p.x - v.x) * next) / v.s, y: p.y - ((p.y - v.y) * next) / v.s })
  }

  function zoomBy(factor: number) {
    const stage = stageRef.current?.getBoundingClientRect()
    if (!stage) return
    setAnimate(true)
    setView((v) => zoomAt(v, v.s * factor, stage.left + stage.width / 2, stage.top + stage.height / 2))
  }

  // ------------------------------------------------------------ page effects

  React.useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [])

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
      else if (e.key === "ArrowLeft") go(-1)
      else if (e.key === "ArrowRight") go(1)
      else if (e.key === "+" || e.key === "=") zoomBy(1.5)
      else if (e.key === "-") zoomBy(1 / 1.5)
      else if (e.key === "0") setView(FIT)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  // Wheel zoom needs a non-passive listener to stop the page scrolling.
  React.useEffect(() => {
    const el = stageRef.current
    if (!el) return
    function onWheel(e: WheelEvent) {
      e.preventDefault()
      setAnimate(false)
      setView((v) => zoomAt(v, v.s * Math.exp(-e.deltaY * 0.002), e.clientX, e.clientY))
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  })

  // ---------------------------------------------------------------- pointers

  function onPointerDown(e: React.PointerEvent) {
    if (e.button !== 0) return
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    setAnimate(false)
    const pts = [...pointers.current.values()]
    if (pts.length === 1) {
      gesture.current = { start: { x: e.clientX, y: e.clientY }, view, moved: false }
    } else if (pts.length === 2) {
      const [a, b] = pts
      gesture.current = {
        start: gesture.current?.start ?? a,
        view,
        moved: true,
        pinch: { dist: Math.hypot(a.x - b.x, a.y - b.y), mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } },
      }
    }
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const g = gesture.current
    const pts = [...pointers.current.values()]

    if (pts.length >= 2 && g.pinch) {
      const [a, b] = pts
      const dist = Math.hypot(a.x - b.x, a.y - b.y)
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      const zoomed = zoomAt(g.view, g.view.s * (dist / g.pinch.dist), g.pinch.mid.x, g.pinch.mid.y)
      setView(clamp({ ...zoomed, x: zoomed.x + mid.x - g.pinch.mid.x, y: zoomed.y + mid.y - g.pinch.mid.y }))
      return
    }

    const dx = e.clientX - g.start.x
    const dy = e.clientY - g.start.y
    if (Math.hypot(dx, dy) > 6) g.moved = true
    if (g.view.s > 1) setView(clamp({ ...g.view, x: g.view.x + dx, y: g.view.y + dy }))
  }

  function onPointerUp(e: React.PointerEvent) {
    const g = gesture.current
    pointers.current.delete(e.pointerId)
    if (pointers.current.size > 0) {
      // One finger lifted after a pinch: carry on dragging with the other.
      const [rest] = [...pointers.current.values()]
      gesture.current = { start: rest, view, moved: true }
      return
    }
    gesture.current = null
    if (!g) return
    const dx = e.clientX - g.start.x
    const dy = e.clientY - g.start.y
    setAnimate(true)

    if (!g.moved) {
      // Tap or click: zoom in where tapped, or back out.
      setView((v) => (v.s > 1 ? FIT : zoomAt(v, TAP_SCALE, e.clientX, e.clientY)))
    } else if (g.view.s === 1 && !g.pinch && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      go(dx < 0 ? 1 : -1)
    }
  }

  const zoomed = view.s > 1

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${alt}, photo ${index + 1} of ${count}`}
      className="fixed inset-0 z-[100] flex flex-col bg-neutral-950 text-white"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 sm:px-4">
        <span className="text-sm tabular-nums text-white/70">
          {count > 1 ? `${index + 1} / ${count}` : ""}
        </span>
        <div className="flex items-center gap-1">
          <ToolButton label="Zoom out" onClick={() => zoomBy(1 / 1.5)} disabled={!zoomed}>
            <Minus />
          </ToolButton>
          <button
            type="button"
            onClick={() => {
              setAnimate(true)
              setView(FIT)
            }}
            className="min-w-14 rounded-md px-2 py-1.5 text-sm tabular-nums text-white/80 hover:bg-white/10"
            aria-label="Reset zoom"
            title="Reset zoom (0)"
          >
            {Math.round(view.s * 100)}%
          </button>
          <ToolButton label="Zoom in" onClick={() => zoomBy(1.5)} disabled={view.s >= MAX_SCALE}>
            <Plus />
          </ToolButton>
          <ToolButton ref={closeRef} label="Close" onClick={onClose} className="ml-2">
            <X />
          </ToolButton>
        </div>
      </div>

      {/* Photo */}
      <div
        ref={stageRef}
        className={cn("relative flex-1 touch-none select-none overflow-hidden", zoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in")}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <img
          ref={imgRef}
          key={photos[index]}
          src={photos[index]}
          alt={index === 0 ? alt : `${alt}, photo ${index + 1}`}
          draggable={false}
          onLoad={() => setLoaded(true)}
          className={cn(
            "absolute inset-0 size-full object-contain will-change-transform",
            animate && "transition-transform duration-200 ease-out",
            loaded ? "opacity-100" : "opacity-0"
          )}
          style={{ transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.s})` }}
        />
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="size-8 animate-spin rounded-full border-2 border-white/20 border-t-white/80" />
          </div>
        )}

        {count > 1 && !zoomed && (
          <>
            <NavButton side="left" onClick={() => go(-1)} />
            <NavButton side="right" onClick={() => go(1)} />
          </>
        )}
      </div>

      <p className="px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 text-center text-xs text-white/50">
        <span className="sm:hidden">Tap to zoom · pinch to zoom more · drag to look around</span>
        <span className="hidden sm:inline">Click to zoom · scroll to zoom more · drag to look around · Esc to close</span>
      </p>
    </div>,
    document.body
  )
}

const ToolButton = React.forwardRef<
  HTMLButtonElement,
  { label: string; onClick: () => void; disabled?: boolean; className?: string; children: React.ReactNode }
>(function ToolButton({ label, onClick, disabled, className, children }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "flex size-9 items-center justify-center rounded-md text-white/85 hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent [&_svg]:size-5",
        className
      )}
    >
      {children}
    </button>
  )
})

function NavButton({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      // Don't let the press start a drag or a tap-to-zoom underneath.
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={onClick}
      aria-label={side === "left" ? "Previous photo" : "Next photo"}
      className={cn(
        "absolute top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/20",
        side === "left" ? "left-2 sm:left-4" : "right-2 sm:right-4"
      )}
    >
      <Icon className="size-6" />
    </button>
  )
}
