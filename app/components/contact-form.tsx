// j.t_timepieces/app/components/contact-form.tsx
// The message form. On a watch's page it starts filled in for that watch.
"use client"

import * as React from "react"
import { Send } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { CONTACT_ENDPOINT, CONTACT_REASONS } from "./site-config"

type FormState = { name: string; email: string; phone: string; reason: string; message: string }
type FormErrors = Partial<Record<keyof FormState, string>>

export function ContactForm({
  title = "Send us a message",
  description = "We'll reply by email — usually within a day.",
  defaultReason = "",
  defaultMessage = "",
  watch,
}: {
  title?: string
  description?: string
  defaultReason?: string
  defaultMessage?: string
  // The watch this message is about, so the email says which one.
  watch?: { stockId: string; title: string; url: string }
}) {
  const empty: FormState = { name: "", email: "", phone: "", reason: defaultReason, message: defaultMessage }
  const [form, setForm] = React.useState<FormState>(empty)
  const [errors, setErrors] = React.useState<FormErrors>({})
  const [submitting, setSubmitting] = React.useState(false)
  // Hidden from people; bots fill it in, and the message is dropped.
  const [website, setWebsite] = React.useState("")

  const update = (key: keyof FormState) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function validate(): boolean {
    const next: FormErrors = {}
    if (!form.name.trim()) next.name = "Please enter your name."
    if (!form.email.trim()) next.email = "Please enter your email."
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "That email doesn't look right."
    if (!form.message.trim()) next.message = "Let us know how we can help."
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit() {
    if (!validate()) return
    setSubmitting(true)
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, watch, website }),
      })
      if (!res.ok) throw new Error(`Request failed (${res.status})`)
      toast.success("Message sent", { description: "Thanks — we'll be in touch soon." })
      setForm(empty)
    } catch (err) {
      toast.error("Couldn't send your message", { description: "Please try again, or email us directly." })
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label htmlFor="website">Website</label>
            <input id="website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </div>
          <Field>
            <FieldLabel htmlFor="name">Name</FieldLabel>
            <Input id="name" value={form.name} onChange={(e) => update("name")(e.target.value)} aria-invalid={!!errors.name} placeholder="Jane Doe" autoComplete="name" />
            {errors.name && <FieldError>{errors.name}</FieldError>}
          </Field>

          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => update("email")(e.target.value)}
              aria-invalid={!!errors.email}
              placeholder="jane@example.com"
              autoComplete="email"
            />
            {errors.email && <FieldError>{errors.email}</FieldError>}
          </Field>

          <Field>
            <FieldLabel htmlFor="phone">Phone</FieldLabel>
            <Input id="phone" type="tel" value={form.phone} onChange={(e) => update("phone")(e.target.value)} placeholder="Optional" autoComplete="tel" />
            <FieldDescription>Optional — if you'd rather we call.</FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="reason">What's this about?</FieldLabel>
            <Select value={form.reason} onValueChange={update("reason")}>
              <SelectTrigger id="reason">
                <SelectValue placeholder="Choose one" />
              </SelectTrigger>
              <SelectContent>
                {CONTACT_REASONS.map((reason) => (
                  <SelectItem key={reason} value={reason}>
                    {reason}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="message">Message</FieldLabel>
            <Textarea
              id="message"
              value={form.message}
              onChange={(e) => update("message")(e.target.value)}
              aria-invalid={!!errors.message}
              placeholder="Tell us what you're looking for…"
              className="min-h-32"
            />
            {errors.message && <FieldError>{errors.message}</FieldError>}
          </Field>

          <Button type="button" onClick={handleSubmit} disabled={submitting} className="w-full sm:w-auto">
            {submitting ? "Sending…" : "Send message"}
            {!submitting && <Send />}
          </Button>
        </FieldGroup>
      </CardContent>
    </Card>
  )
}
