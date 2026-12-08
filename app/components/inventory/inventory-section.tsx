// j.t_timepieces/app/components/inventory/inventory-section.tsx
import { getListings } from "@/lib/listings"
import { InventoryBrowser } from "./inventory-browser"

export async function InventorySection() {
  const listings = await getListings()
  return (
    <section id="inventory" className="scroll-mt-16 border-b">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Current inventory</h2>
          <p className="mt-2 text-muted-foreground">Live from our catalog. Tap any watch for photos and details.</p>
        </div>
        <InventoryBrowser listings={listings} />
      </div>
    </section>
  )
}
