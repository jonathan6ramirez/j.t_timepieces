// j.t_timepieces/app/api/contact/route.ts
// Emails a message from the site's contact form to the business inbox.
import nodemailer from "nodemailer"

type Inquiry = {
  name?: string
  email?: string
  phone?: string
  reason?: string
  message?: string
  // Set when the message was sent from a watch's page.
  watch?: { stockId?: string; title?: string; url?: string }
}

const clean = (v: unknown, max = 200) => (typeof v === "string" ? v.replace(/[\r\n]+/g, " ").trim().slice(0, max) : "")

export async function POST(req: Request) {
  try {
    const body: Inquiry = await req.json()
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

    return Response.json({ message: "Sent" })
  } catch (err) {
    console.error(err)
    return Response.json({ error: "Failed to send email." }, { status: 500 })
  }
}
