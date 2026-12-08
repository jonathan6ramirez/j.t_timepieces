// j.t_timepieces/app/components/inventory/inventory-browser.tsx
// Search, brand filter and sort over the watches the server already loaded.
"use client"

import * as React from "react"
import { Search, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Listing } from "@/lib/listings"
import { WatchCard } from "./watch-card"

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "brand", label: "Brand A–Z" },
] as const
type Sort = (typeof SORTS)[number]["value"]

export function InventoryBrowser({ listings }: { listings: Listing[] }) {
  const [query, setQuery] = React.useState("")
  const [brand, setBrand] = React.useState<string | null>(null)
  const [sort, setSort] = React.useState<Sort>("newest")

  const brands = React.useMemo(() => {
    const counts = new Map<string, number>()
    for (const l of listings) counts.set(l.brand, (counts.get(l.brand) ?? 0) + 1)
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [listings])

  const shown = React.useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    const rows = listings.filter((l) => {
      if (brand && l.brand !== brand) return false
      if (!words.length) return true
      const hay = [l.brand, l.model, l.title, l.reference_number, l.dial_color, l.case_material, l.production_year]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
      return words.every((w) => hay.includes(w))
    })
    // Watches without a price sort last when sorting by price.
    const price = (l: Listing, dir: 1 | -1) => (l.price == null ? Infinity : l.price * dir)
    return [...rows].sort((a, b) => {
      if (sort === "price_asc") return price(a, 1) - price(b, 1)
      if (sort === "price_desc") return price(a, -1) - price(b, -1)
      if (sort === "brand") return a.brand.localeCompare(b.brand) || a.title.localeCompare(b.title)
      return b.updated_at.localeCompare(a.updated_at)
    })
  }, [listings, query, brand, sort])

  if (!listings.length) {
    return (
      <div className="rounded-lg border border-dashed px-6 py-16 text-center">
        <p className="font-medium">New pieces are on the way.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Looking for something specific?{" "}
          <a href="#contact" className="underline underline-offset-4">
            Tell us
          </a>{" "}
          and we&apos;ll find it.
        </p>
      </div>
    )
  }

  const filtered = query || brand

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search brand, model, reference…"
            aria-label="Search watches"
            className="pl-9 text-base sm:text-sm"
          />
        </div>
        <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
          <SelectTrigger className="sm:w-48" aria-label="Sort">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORTS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {brands.length > 1 && (
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Brand">
          <Chip active={!brand} onClick={() => setBrand(null)}>
            All <span className="text-muted-foreground">{listings.length}</span>
          </Chip>
          {brands.map(([name, n]) => (
            <Chip key={name} active={brand === name} onClick={() => setBrand(brand === name ? null : name)}>
              {name} <span className={cn(brand === name ? "text-primary-foreground/70" : "text-muted-foreground")}>{n}</span>
            </Chip>
          ))}
        </div>
      )}

      <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
        {shown.length} {shown.length === 1 ? "watch" : "watches"}
        {filtered ? " found" : ""}
      </p>

      {shown.length ? (
        <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {shown.map((l, i) => (
            <WatchCard key={l.stock_id} listing={l} priority={i < 3} />
          ))}
        </div>
      ) : (
        <div className="mt-3 rounded-lg border border-dashed px-6 py-12 text-center">
          <p className="font-medium">Nothing matches that.</p>
          <Button
            variant="link"
            onClick={() => {
              setQuery("")
              setBrand(null)
            }}
          >
            <X /> Clear search
          </Button>
        </div>
      )}
    </div>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-accent"
      )}
    >
      {children}
    </button>
  )
}
