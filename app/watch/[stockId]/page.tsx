// j.t_timepieces/app/watch/[stockId]/page.tsx
// One watch: photos, price, details and a message form about it.
import type { Metadata } from "next"
import type { ReactNode } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  conditionLabel,
  getListing,
  getListings,
  includedLabel,
  photoUrl,
  priceLabel,
  STATUS_LABEL,
  subtitle,
  type Listing,
} from "@/lib/listings"
import { ConditionGuide } from "../../components/condition-guide"
import { ContactForm } from "../../components/contact-form"
import { PhotoGallery } from "../../components/inventory/photo-gallery"
import { SiteFooter } from "../../components/site-footer"
import { SiteHeader } from "../../components/site-header"
import { SITE } from "../../components/site-config"

export const revalidate = 300

type Props = { params: Promise<{ stockId: string }> }

// Pre-build every listed watch; new ones are built on first visit.
export async function generateStaticParams() {
  const listings = await getListings()
  return listings.map((l) => ({ stockId: l.stock_id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { stockId } = await params
  const l = await getListing(decodeURIComponent(stockId))
  if (!l) return { title: `No longer available · ${SITE.name}`, robots: { index: false } }
  const description =
    l.description?.slice(0, 160) ?? [l.brand, l.model, subtitle(l), priceLabel(l.price)].filter(Boolean).join(" · ")
  const path = `/watch/${encodeURIComponent(l.stock_id)}`
  // A JPEG made for link previews from the cover photo (see app/og/watch).
  // ?v= changes with the cover, so apps that cache previews pick up a new one.
  const image = {
    url: `/og/watch/${encodeURIComponent(l.stock_id)}?v=${coverVersion(l.photos[0])}`,
    width: 1200,
    height: 630,
    type: "image/jpeg",
    alt: l.title,
  }
  return {
    title: `${l.title} · ${SITE.name}`,
    description,
    alternates: { canonical: path },
    openGraph: { title: l.title, description, url: path, siteName: SITE.name, images: [image], type: "website" },
    twitter: { card: "summary_large_image", title: l.title, description, images: [image] },
  }
}

// Short, stable tag for the cover photo's file name ("none" without photos).
function coverVersion(cover: string | undefined) {
  if (!cover) return "none"
  let h = 0
  for (const ch of cover) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h.toString(36)
}

export default async function WatchPage({ params }: Props) {
  const { stockId } = await params
  const l = await getListing(decodeURIComponent(stockId))
  if (!l) notFound()

  const url = `${SITE.url}/watch/${encodeURIComponent(l.stock_id)}`
  const groups = specGroups(l)
  const sub = subtitle(l)

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        <Button asChild variant="ghost" size="sm" className="-ml-3 mb-4">
          <Link href="/#inventory">
            <ArrowLeft /> All watches
          </Link>
        </Button>

        {/* minmax(0, …) and min-w-0 stop a long row of thumbnails (or a long
            word) from stretching the page wider than the phone screen. */}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
          <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <PhotoGallery photos={l.photos.map(photoUrl)} alt={l.title} />
          </div>

          <div className="flex min-w-0 flex-col gap-6 [overflow-wrap:anywhere]">
            <div>
              <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">{l.brand}</p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">{l.title}</h1>
              {sub && <p className="mt-2 text-muted-foreground">{sub}</p>}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {l.price == null ? (
                  // No price set: point them to the message form below.
                  <a href="#inquire" className="text-xl font-semibold underline-offset-4 hover:underline">
                    {priceLabel(null)}
                  </a>
                ) : (
                  <p className="text-2xl font-semibold tabular-nums">{priceLabel(l.price)}</p>
                )}
                <span className="rounded-full border bg-card px-2.5 py-1 text-xs font-medium">{STATUS_LABEL[l.status]}</span>
              </div>
              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <Button asChild size="lg">
                  <a href="#inquire">Ask about this watch</a>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href={`tel:${SITE.phone}`}>Call {SITE.phone}</a>
                </Button>
              </div>
            </div>

            {l.description && <p className="whitespace-pre-line leading-relaxed">{l.description}</p>}

            {groups.map((g) => (
              <section key={g.title}>
                <h2 className="mb-2 text-sm font-semibold uppercase tracking-widest text-muted-foreground">{g.title}</h2>
                <dl className="divide-y rounded-lg border bg-card">
                  {g.rows.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-4 py-2.5 text-sm">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </div>

        <div id="inquire" className="mx-auto mt-12 max-w-2xl scroll-mt-20">
          <ContactForm
            title="Ask about this watch"
            description={`We'll reply by email about the ${l.title} — usually within a day.`}
            defaultReason="Availability / pricing"
            defaultMessage={`Hi, I'm interested in the ${l.title}${l.reference_number ? ` (ref. ${l.reference_number})` : ""}.${l.price == null ? " Could you share the price?" : ""}`}
            watch={{ stockId: l.stock_id, title: l.title, url }}
          />
        </div>
      </main>
      <SiteFooter />

      <script
        type="application/ld+json"
        // Lets search engines show the price and availability.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(l, url)).replace(/</g, "\\u003c") }}
      />
    </div>
  )
}

// ------------------------------------------------------------------ helpers

const mm = (v: number | null) => (v == null ? null : `${Number(v)} mm`)

function specGroups(l: Listing) {
  const condition = conditionLabel(l.condition)
  const groups: { title: string; rows: [string, ReactNode][] }[] = [
    {
      title: "Overview",
      rows: [
        ["Brand", l.brand],
        ["Model", l.model],
        ["Reference", l.reference_number],
        ["Year", l.production_year],
        [
          "Condition",
          condition && (
            <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              {condition}
              <ConditionGuide current={l.condition} />
            </span>
          ),
        ],
        ["Included", includedLabel(l.items_included)],
      ],
    },
    {
      title: "Case",
      rows: [
        ["Diameter", mm(l.case_diameter_mm)],
        ["Lug to lug", mm(l.lug_to_lug_mm)],
        ["Thickness", mm(l.thickness_mm)],
        ["Material", l.case_material],
        ["Bezel", [l.bezel_material, l.bezel_type].filter(Boolean).join(", ") || null],
        ["Crystal", l.crystal],
        ["Water resistance", l.water_resistance],
      ],
    },
    {
      title: "Dial",
      rows: [
        ["Color", l.dial_color],
        ["Numerals", l.dial_numerals],
      ],
    },
    {
      title: "Movement",
      rows: [
        ["Type", l.movement],
        ["Caliber", l.caliber],
        ["Power reserve", l.power_reserve_hours == null ? null : `${l.power_reserve_hours} hours`],
      ],
    },
    {
      title: "Bracelet",
      rows: [
        ["Material", l.bracelet_material],
        ["Color", l.bracelet_color],
        ["Type", l.bracelet_type],
        ["Clasp", [l.clasp_type, l.clasp_material].filter(Boolean).join(", ") || null],
      ],
    },
  ]
  return groups
    .map((g) => ({ ...g, rows: g.rows.filter(([, v]) => v != null && v !== "" && v !== false) }))
    .filter((g) => g.rows.length)
}

function productJsonLd(l: Listing, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: l.title,
    brand: { "@type": "Brand", name: l.brand },
    model: l.model,
    mpn: l.reference_number ?? undefined,
    sku: l.stock_id,
    description: l.description ?? undefined,
    image: l.photos.map(photoUrl),
    itemCondition:
      l.condition === "new" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
    offers:
      l.price == null
        ? undefined
        : {
            "@type": "Offer",
            url,
            priceCurrency: "USD",
            price: l.price,
            availability:
              l.status === "in_stock"
                ? "https://schema.org/InStock"
                : l.status === "incoming"
                  ? "https://schema.org/PreOrder"
                  : "https://schema.org/LimitedAvailability",
          },
  }
}
