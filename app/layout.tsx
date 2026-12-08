// j.t_timepieces/app/layout.tsx
import type { Metadata } from "next"
import { Toaster } from "@/components/ui/sonner"
import { SITE } from "./components/site-config"
import "./global.css"

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: SITE.name,
  description: "Luxury watches and exceptional service.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="bg-background antialiased">
        {children}
        {/* Shows the "Message sent" confirmation from the contact form. */}
        <Toaster theme="light" position="top-center" />
      </body>
    </html>
  )
}
