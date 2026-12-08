// j.t_timepieces/app/sitemap.ts
import type { MetadataRoute } from "next"
import { getListings } from "@/lib/listings"
import { SITE } from "./components/site-config"

export const revalidate = 300

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const listings = await getListings()
  return [
    { url: SITE.url, changeFrequency: "daily", priority: 1 },
    ...listings.map((l) => ({
      url: `${SITE.url}/watch/${encodeURIComponent(l.stock_id)}`,
      lastModified: l.updated_at,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ]
}
