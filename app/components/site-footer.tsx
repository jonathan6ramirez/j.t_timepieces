// j.t_timepieces/app/components/site-footer.tsx
import Image from "next/image"
import { SITE } from "./site-config"

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
        <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-4">
          <Image src={SITE.logo.src} alt={SITE.name} width={SITE.logo.width} height={SITE.logo.height} className="h-8 w-auto" />
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
        </div>
        <a href={`mailto:${SITE.email}`} className="text-sm text-muted-foreground hover:text-foreground">
          {SITE.email}
        </a>
      </div>
    </footer>
  )
}
