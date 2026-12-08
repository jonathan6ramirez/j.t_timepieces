// j.t_timepieces/app/robots.ts
import type { MetadataRoute } from "next"
import { SITE } from "./components/site-config"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE.url}/sitemap.xml`,
  }
}
