// j.t_timepieces/app/components/inventory/watch-card.tsx
import Image from "next/image"
import Link from "next/link"
import { Watch } from "lucide-react"
import { photoUrl, priceLabel, STATUS_LABEL, subtitle, type Listing } from "@/lib/listings"

export function WatchCard({ listing, priority = false }: { listing: Listing; priority?: boolean }) {
  const cover = listing.photos[0]
  const sub = subtitle(listing)
  return (
    <Link
      href={`/watch/${encodeURIComponent(listing.stock_id)}`}
      className="group flex flex-col overflow-hidden rounded-lg border bg-card transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        {cover ? (
          <Image
            src={photoUrl(cover)}
            alt={listing.title}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 360px, 48vw"
            quality={90}
            // contain, not cover: the whole watch shows, whatever the photo's shape.
            className="object-contain transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <Watch className="size-10" strokeWidth={1.25} />
          </div>
        )}
        {listing.status !== "in_stock" && (
          <span className="absolute left-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-[11px] sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-xs font-medium shadow-sm">
            {STATUS_LABEL[listing.status]}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-0.5 p-3 sm:gap-1 sm:p-4">
        <p className="truncate text-[11px] font-medium uppercase tracking-widest text-muted-foreground sm:text-xs">{listing.brand}</p>
        <h3 className="line-clamp-2 text-sm font-medium leading-snug sm:text-base">{listing.title}</h3>
        {sub && <p className="truncate text-xs text-muted-foreground sm:text-sm">{sub}</p>}
        {listing.price == null ? (
          <p className="mt-auto pt-1.5 text-xs font-medium text-muted-foreground sm:pt-2 sm:text-sm">{priceLabel(null)}</p>
        ) : (
          <p className="mt-auto pt-1.5 text-sm font-semibold tabular-nums sm:pt-2 sm:text-base">{priceLabel(listing.price)}</p>
        )}
      </div>
    </Link>
  )
}
