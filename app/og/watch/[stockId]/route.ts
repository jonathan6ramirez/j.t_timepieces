// j.t_timepieces/app/og/watch/[stockId]/route.ts
// The picture shown when a watch's link is shared (iMessage, WhatsApp, Facebook,
// texts...). Watch photos are stored as large WebP files, which many of those
// apps won't use, so this serves the cover photo as a 1200×630 JPEG of about
// 100 KB: the whole watch centered over a blurred copy of the same photo.
// A watch with no photos (or one that's no longer listed) gets the logo.
import sharp from "sharp"
import { getListing, photoUrl } from "@/lib/listings"

export const runtime = "nodejs"

const W = 1200
const H = 630
const PAGE_BG = "#faf6ef"

type Ctx = { params: Promise<{ stockId: string }> }

export async function GET(req: Request, { params }: Ctx) {
  const { stockId } = await params
  const listing = await getListing(decodeURIComponent(stockId))
  const cover = listing?.photos[0]

  let jpeg: Buffer | null = null
  if (cover) {
    try {
      const res = await fetch(photoUrl(cover))
      if (res.ok) jpeg = await fromPhoto(Buffer.from(await res.arrayBuffer()))
    } catch (err) {
      console.error("Link preview: couldn't use the cover photo", err)
    }
  }
  jpeg ??= await logoCard(new URL("/jt-datum-regular.png", req.url))

  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      // The link carries the cover photo's name (?v=), so a new cover gets a new
      // address; one day of caching is safe.
      "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  })
}

async function fromPhoto(photo: Buffer) {
  const backdrop = await sharp(photo)
    .rotate()
    .resize(W, H, { fit: "cover" })
    .blur(40)
    .modulate({ brightness: 0.9 })
    .toBuffer()
  const watch = await sharp(photo).rotate().resize(W, H, { fit: "inside" }).toBuffer()
  return sharp(backdrop)
    .composite([{ input: watch, gravity: "center" }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer()
}

// The logo from the site's own public folder, on the page background. Plain
// background if even that can't be loaded.
async function logoCard(logoUrl: URL) {
  const card = sharp({ create: { width: W, height: H, channels: 3, background: PAGE_BG } })
  try {
    const res = await fetch(logoUrl)
    if (res.ok) {
      const mark = await sharp(Buffer.from(await res.arrayBuffer())).resize({ height: 380, fit: "inside" }).toBuffer()
      card.composite([{ input: mark, gravity: "center" }])
    }
  } catch (err) {
    console.error("Link preview: couldn't load the logo", err)
  }
  return card.jpeg({ quality: 85, mozjpeg: true }).toBuffer()
}
