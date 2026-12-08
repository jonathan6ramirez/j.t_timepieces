// j.t_timepieces/app/components/contact-section.tsx
import { Mail, MapPin, Phone } from "lucide-react"
import { ContactForm } from "./contact-form"
import { SITE } from "./site-config"

export function ContactSection() {
  return (
    <section id="contact" className="scroll-mt-16">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1fr_1.1fr]">
        {/* Left: reach-us details */}
        <div>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Get in touch</h2>
          <p className="mt-3 max-w-md text-muted-foreground">
            Questions about anything in the catalog? Send a note and we&apos;ll get right back to you.
          </p>
          <ul className="mt-8 space-y-4 text-sm">
            <li className="flex items-center gap-3">
              <Mail className="size-4 text-muted-foreground" />
              <a href={`mailto:${SITE.email}`} className="hover:underline">
                {SITE.email}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="size-4 text-muted-foreground" />
              <a href={`tel:${SITE.phone}`} className="hover:underline">
                {SITE.phone}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="size-4 text-muted-foreground" />
              <span>{SITE.location}</span>
            </li>
          </ul>
        </div>

        {/* Right: the form */}
        <ContactForm />
      </div>
    </section>
  )
}
