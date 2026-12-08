// j.t_timepieces/next.config.ts
import type { NextConfig } from "next"

// Watch photos come from Caseback's Supabase storage.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).host : null

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseHost
      ? [{ protocol: supabaseHost.startsWith("localhost") || supabaseHost.startsWith("127.") ? "http" : "https", hostname: supabaseHost.split(":")[0], port: supabaseHost.split(":")[1] ?? "", pathname: "/storage/v1/object/public/item-photos/**" }]
      : [],
    formats: ["image/avif", "image/webp"],
    // 90 for watch photos (the default 75 softens dial text); 75 for everything else.
    qualities: [75, 90],
    // Photos only change when their path changes, so cache them for a month.
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
}

export default nextConfig
