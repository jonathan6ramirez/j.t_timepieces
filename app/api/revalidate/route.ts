// j.t_timepieces/app/api/revalidate/route.ts
// Caseback calls this when a listed watch changes, so the site updates now
// instead of waiting up to 5 minutes. Needs the shared REVALIDATE_SECRET.
import { timingSafeEqual } from "node:crypto"
import { revalidateTag } from "next/cache"
import { LISTINGS_TAG } from "@/lib/listings"

function authorized(req: Request) {
  const secret = process.env.REVALIDATE_SECRET
  const given = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? ""
  if (!secret || !given) return false
  const a = Buffer.from(given)
  const b = Buffer.from(secret)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function POST(req: Request) {
  if (!authorized(req)) return Response.json({ error: "Unauthorized" }, { status: 401 })
  revalidateTag(LISTINGS_TAG)
  return Response.json({ revalidated: true, at: new Date().toISOString() })
}
