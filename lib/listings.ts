// j.t_timepieces/lib/listings.ts
// Watches for sale, read from Caseback (Supabase). The site can only see the
// public_listings view: listed watches and public details, never costs,
// serial numbers or anything about clients.
import { createClient } from "@supabase/supabase-js"
import { unstable_cache } from "next/cache"

export type Listing = {
  stock_id: string
  brand: string
  model: string
  reference_number: string | null
  production_year: number | null
  condition: string | null
  items_included: string | null
  price: number | null
  status: "incoming" | "in_stock" | "on_memo" | "at_service"
  title: string
  description: string | null
  case_diameter_mm: number | null
  lug_to_lug_mm: number | null
  thickness_mm: number | null
  movement: string | null
  caliber: string | null
  power_reserve_hours: number | null
  water_resistance: string | null
  bezel_material: string | null
  bezel_type: string | null
  case_material: string | null
  crystal: string | null
  dial_color: string | null
  dial_numerals: string | null
  bracelet_material: string | null
  bracelet_color: string | null
  bracelet_type: string | null
  clasp_type: string | null
  clasp_material: string | null
  photos: string[]
  updated_at: string
}

// Caseback pings /api/revalidate with this tag when a listed watch changes.
export const LISTINGS_TAG = "listings"

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, "")
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

// Only real answers from Supabase are cached. A missing setting returns [] without
// caching it, so adding .env.local (or Vercel variables) takes effect right away.
const fetchListings = unstable_cache(
  async (): Promise<Listing[]> => {
    const supabase = createClient(SUPABASE_URL!, SUPABASE_KEY!, { auth: { persistSession: false } })
    const { data, error } = await supabase.from("public_listings").select("*").order("updated_at", { ascending: false })
    // Throwing (instead of returning []) keeps the last good page up if
    // Supabase has a hiccup, rather than showing an empty catalog.
    if (error) throw new Error(`Couldn't load inventory: ${error.message}`)
    return (data ?? []).map((r) => ({ ...r, price: r.price == null ? null : Number(r.price) })) as Listing[]
  },
  ["public-listings", SUPABASE_URL ?? ""],
  // Also refreshes on its own every 5 minutes, in case a ping is missed.
  { tags: [LISTINGS_TAG], revalidate: 300 }
)

export async function getListings(): Promise<Listing[]> {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.warn("Inventory is off: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.")
    return []
  }
  return fetchListings()
}

export async function getListing(stockId: string) {
  const all = await getListings()
  return all.find((l) => l.stock_id.toUpperCase() === stockId.toUpperCase()) ?? null
}

export function photoUrl(path: string) {
  return `${SUPABASE_URL}/storage/v1/object/public/item-photos/${path.split("/").map(encodeURIComponent).join("/")}`
}

// --------------------------------------------------------------- wording

export const STATUS_LABEL: Record<Listing["status"], string> = {
  in_stock: "Available",
  incoming: "Arriving soon",
  on_memo: "On hold",
  at_service: "Being serviced",
}

// Condition grades (the same as Caseback's, which follow Grailzee's) and what
// each means, for the condition guide on the watch page.
export const CONDITIONS = [
  { value: "new", label: "New", points: ["Unworn, with no signs of wear."] },
  { value: "like_new", label: "Like New", points: ["Mint, with only light handling marks."] },
  {
    value: "very_good",
    label: "Very Good",
    points: [
      "Worn, with minimal signs of wear.",
      "Crystal, hands, dial, case and movement in very good condition.",
      "May have been polished.",
    ],
  },
  {
    value: "good",
    label: "Good",
    points: [
      "Signs of wear or scratches.",
      "Crystal, hands, dial, case and movement in good condition.",
      "No large dents and no hairline cracks.",
      "May have been polished.",
    ],
  },
  {
    value: "fair",
    label: "Fair",
    points: [
      "Obvious signs of wear or scratches.",
      "Crystal may have been replaced.",
      "Dents may be visible or deep.",
      "May have been polished, and may need service.",
    ],
  },
  {
    value: "vintage",
    label: "Vintage",
    points: [
      "Made before 2000.",
      "The photos show its condition.",
      "Works as it should unless noted otherwise.",
      "May need service, and may have genuine parts that aren't original to it.",
    ],
  },
  {
    value: "aftermarket",
    label: "Aftermarket",
    points: [
      "Cosmetically customized.",
      "Only the original parts can be authenticated.",
      "The photos show its condition.",
      "Works as it should unless noted otherwise.",
    ],
  },
] as const
const CONDITION: Record<string, string> = Object.fromEntries(CONDITIONS.map((c) => [c.value, c.label]))
const INCLUDED: Record<string, string> = {
  watch_only: "Watch only",
  box: "Original box",
  papers: "Original papers",
  box_and_papers: "Original box and papers",
}
export const conditionLabel = (v: string | null) => (v ? (CONDITION[v] ?? v) : null)
export const includedLabel = (v: string | null) => (v ? (INCLUDED[v] ?? v) : null)

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
// No retail price set in Caseback: the watch is still listed, with this instead.
export const NO_PRICE = "Contact us for pricing"
export const priceLabel = (p: number | null) => (p == null ? NO_PRICE : usd.format(p))

// The ref line under a title: "126610LV · 2023"
export const subtitle = (l: Listing) => [l.reference_number, l.production_year].filter(Boolean).join(" · ")
