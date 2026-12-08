// j.t_timepieces/app/page.tsx
import { ContactSection } from "./components/contact-section"
import { InventorySection } from "./components/inventory/inventory-section"
import { SiteFooter } from "./components/site-footer"
import { SiteHeader } from "./components/site-header"

// Rebuilt at most every 5 minutes, or right away when Caseback pings /api/revalidate.
export const revalidate = 300

export default function HomePage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <SiteHeader />
      <main>
        <InventorySection />
        <ContactSection />
      </main>
      <SiteFooter />
    </div>
  )
}
