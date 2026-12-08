// j.t_timepieces/app/watch/[stockId]/not-found.tsx
// A watch that sold or came off the site.
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { SiteFooter } from "../../components/site-footer"
import { SiteHeader } from "../../components/site-header"

export default function WatchNotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">This watch is no longer available</h1>
        <p className="mt-3 text-muted-foreground">
          It may have found a new home. Have a look at what&apos;s in stock now, or tell us what you&apos;re after and
          we&apos;ll help you find one.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/#inventory">See current inventory</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/#contact">Get in touch</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
