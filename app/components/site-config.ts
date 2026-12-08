// j.t_timepieces/app/components/site-config.ts
// Business details used across the site.

export const SITE = {
  name: "JT Timepieces",
  tagline: "Browse the current collection and get in touch — we'll help you find the right piece.",
  email: "jonathan@jttimepieces.com",
  phone: "(903) 347-3481",
  location: "By appointment",
  url: "https://www.jttimepieces.com",
  // Logo lives in /public. Intrinsic size 1400×1130; rendered small via className.
  logo: { src: "/jt-datum-regular.png", width: 140, height: 113 },
}

// Where the contact form posts. Expects a JSON body of the form fields.
export const CONTACT_ENDPOINT = "/api/contact"

// "/#…" so the links also work from a watch's own page.
export const NAV_LINKS = [
  { label: "Inventory", href: "/#inventory" },
  { label: "Contact", href: "/#contact" },
]

export const CONTACT_REASONS = [
  "General question",
  "Availability / pricing",
  // "Schedule a viewing",
  "Something else"
]
