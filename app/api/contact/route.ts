// j.t_timepieces/app/api/contact/route.ts
// A message from the site's contact form goes two places: Caseback's
// Inquiries (server to server, with the shared CASEBACK_INQUIRY_SECRET) and
// the business inbox by email. It counts as sent if either one works.
import nodemailer from "nodemailer"

type Inquiry = {
  name?: string
  email?: string
  phone?: string
  reason?: string
  message?: string
  // Hidden field people never see; bots fill it in.
  website?: string
  // Set when the message was sent from a watch's page.
  watch?: { stockId?: string; title?: string; url?: string }
}

const clean = (v: unknown, max = 200) => (typeof v === "string" ? v.replace(/[\r\n]+/g, " ").trim().slice(0, max) : "")

export async function POST(req: Request) {
  try {
    const body: Inquiry = await req.json()
    // A bot filled in the hidden field: say it worked and drop it.
    if (typeof body.website === "string" && body.website.trim()) return Response.json({ message: "Sent" })
    const name = clean(body.name)
    const email = clean(body.email)
    const phone = clean(body.phone, 40)
    const reason = clean(body.reason, 80)
    const message = typeof body.message === "string" ? body.message.trim().slice(0, 5000) : ""
    const watch = body.watch
      ? { stockId: clean(body.watch.stockId, 40), title: clean(body.watch.title), url: clean(body.watch.url, 300) }
      : null

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
      return Response.json({ error: "Name, a valid email and a message are required." }, { status: 400 })
    }

    const inquiry = { name, email, phone, reason, message, watch }
    const [toCaseback, toInbox] = await Promise.allSettled([sendToCaseback(inquiry), sendEmail(inquiry)])
    if (toCaseback.status === "rejected") console.error("Inquiry not sent to Caseback:", toCaseback.reason)
    if (toInbox.status === "rejected") console.error("Inquiry email failed:", toInbox.reason)
    const delivered = [toCaseback, toInbox].some((r) => r.status === "fulfilled" && r.value)
    if (!delivered) return Response.json({ error: "Failed to send message." }, { status: 500 })

    return Response.json({ message: "Sent" })
  } catch (err) {
    console.error(err)
    return Response.json({ error: "Failed to send message." }, { status: 500 })
  }
}

type CleanInquiry = {
  name: string
  email: string
  phone: string
  reason: string
  message: string
  watch: { stockId: string; title: string; url: string } | null
}

// Records the message in Caseback → Inquiries. Skipped (false) until both
// CASEBACK_URL and CASEBACK_INQUIRY_SECRET are set.
async function sendToCaseback(inquiry: CleanInquiry): Promise<boolean> {
  const base = process.env.CASEBACK_URL?.trim().replace(/\/$/, "")
  const secret = process.env.CASEBACK_INQUIRY_SECRET?.trim()
  if (!base || !secret) return false
  const res = await fetch(`${base}/api/inquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${secret}` },
    body: JSON.stringify(inquiry),
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  })
  if (!res.ok) throw new Error(`Caseback answered ${res.status}: ${(await res.text()).slice(0, 200)}`)
  return true
}

// Emails the message to the business inbox. Skipped (false) without the
// Gmail settings.
async function sendEmail({ name, email, phone, reason, message, watch }: CleanInquiry): Promise<boolean> {
  if (!process.env.BUSINESS_EMAIL || !process.env.APP_PASSWORD) return false
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.BUSINESS_EMAIL,
      pass: process.env.APP_PASSWORD, // Gmail app password, not the account password
    },
  })

  const subject = watch?.title ? `Inquiry: ${watch.title} — ${name}` : `New inquiry from ${name}`
  const details = [
    `Name: ${name}`,
    `Email: ${email}`,
    phone ? `Phone: ${phone}` : "",
    reason ? `About: ${reason}` : "",
    watch?.title ? `Watch: ${watch.title}${watch.stockId ? ` (${watch.stockId})` : ""}` : "",
    watch?.url ? `Link: ${watch.url}` : "",
  ].filter(Boolean)
  const text = `${details.join("\n")}\n\n${message}`

  const sent = await transporter.sendMail({
    from: `"Website inquiries" <${process.env.BUSINESS_EMAIL}>`,
    to: process.env.BUSINESS_EMAIL,
    replyTo: `"${name.replace(/"/g, "")}" <${email}>`, // hitting Reply answers the customer
    subject,
    text,
  })
  console.info("Inquiry emailed:", sent.messageId)
  return true
}
