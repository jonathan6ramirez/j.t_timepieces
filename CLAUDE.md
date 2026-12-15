<!-- j.t_timepieces/CLAUDE.md -->
# jttimepieces.com

This is the public website for **JT Timepieces**, J. Ramirez's pre-owned watch business. It shows the watches for sale (the home page inventory plus a page for each watch) and has a contact form.

- Production: https://www.jttimepieces.com (Vercel)
- Local path (Windows): `C:\Users\jramirez\Documents\Typescript\j.t_timepieces`
- All data comes from **Caseback**, the admin app, in `C:\Users\jramirez\Documents\Typescript\caseback` (https://caseback.jttimepieces.com). Caseback's own `CLAUDE.md` covers the database, migrations and business rules. Schema changes always happen there, never here.

The README is a leftover from the GitHub Pages template; ignore it. The site isn't a static export, since it has API routes and ISR.

## Stack and commands

Next.js 15.5 (App Router), React 19, Tailwind CSS **3** (not 4; `tailwind.config.js`, `postcss.config.js`), shadcn/ui (`components/ui`), react-hook-form + zod, `@supabase/supabase-js` (anon/publishable key), nodemailer, sharp, sonner, next-themes.

**There are two lockfiles: `pnpm-lock.yaml` and `package-lock.json`.** When adding or updating a dependency, update both:

```bash
pnpm add <pkg>
npm install --package-lock-only   # bring package-lock.json in line
```

```bash
pnpm dev                 # next dev --turbo, http://localhost:3000
npx tsc --noEmit -p .    # type check (there's no lint script)
pnpm build
```

## Data and security (don't weaken)

- The site reads only the **`public_listings`** view in Caseback's Supabase, through `lib/listings.ts`, using the anon key. That view holds only listed watches and public details, never costs, serial numbers or anything about clients. The site has **no write access** to the database and must never get the secret key.
- Listings are cached with `unstable_cache` under `LISTINGS_TAG`. Pages use `export const revalidate = 300` (5 minutes).
- `app/api/revalidate` refreshes right away: Caseback's database trigger pings it (pg_net) with `Authorization: Bearer REVALIDATE_SECRET`, and the route calls `revalidateTag(LISTINGS_TAG)`.
- Photos are public files in Caseback's `item-photos` storage bucket. `next.config.ts` allows that host for `next/image` (qualities 75/90, cached for a month).
- `Listing.status` is `incoming | in_stock | on_memo | at_service`. An incoming watch shows "coming soon", and a watch with no price says "contact us for pricing".
- Condition grades follow Caseback's Grailzee-style list (`CONDITIONS` in `lib/listings.ts`), explained in `app/components/condition-guide.tsx`. If grades change in Caseback, update them here to match.

## Contact form → Caseback Inquiries

`app/components/contact-form.tsx` posts JSON to `app/api/contact/route.ts`, which does two things in parallel:
1. Forwards the message server to server to `CASEBACK_URL/api/inquiries` with `Authorization: Bearer CASEBACK_INQUIRY_SECRET`. That secret is the same value as `WEBSITE_INQUIRY_SECRET` in Caseback. Caseback saves it in Inquiries, matched to the watch and client.
2. Emails it to `BUSINESS_EMAIL` through Gmail, using an app password. Reply-to is the customer.

The message counts as sent if either one works. A hidden honeypot field named `website` drops bot messages quietly. A form on a watch page also sends `watch: { stockId, title, url }`.

## Where things are

```
app/page.tsx                    home: header, inventory, contact, footer
app/watch/[stockId]/page.tsx    one watch (gallery, specs, condition guide, contact form)
app/og/watch/[stockId]/route.ts link-preview image (cover photo, via sharp)
app/api/contact, app/api/revalidate
app/components/                 site header/footer, contact form/section, condition guide,
                                inventory/ (browser, card, gallery, viewer)
app/components/site-config.ts   business name, phone, email, nav links, contact reasons
lib/listings.ts                 Listing type, queries, CONDITIONS
app/sitemap.ts, app/robots.ts
```

## Environment variables (Vercel; see .env.example)

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `REVALIDATE_SECRET`, `BUSINESS_EMAIL`, `APP_PASSWORD`, `CASEBACK_URL`, `CASEBACK_INQUIRY_SECRET`.

## How J. likes to work

- Put a file-path comment at the top of every file and code block, e.g. `// j.t_timepieces/app/page.tsx`.
- When updating, send only the files that changed.
- **Don't delete files.** List leftovers so J. removes them by hand.
- For Vercel, Supabase and GitHub, give click-by-click UI steps.
- Copy is plain English and customer-facing. Keep it warm and short.
- Check that the mobile layout doesn't overflow, especially on watch pages.

## Status (2026-12-15)

- Most recent work: contact-form inquiries go to Caseback (needs `CASEBACK_URL` and `CASEBACK_INQUIRY_SECRET` in Vercel), the Grailzee-style condition guide, and link-preview images.
- Commented out in `CONTACT_REASONS`: "Schedule a viewing".
