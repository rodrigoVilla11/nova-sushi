# Nõva Sushi

Marketing site and franchise-lead funnel for Nõva Sushi, a two-location sushi brand in Córdoba, Argentina. Live at [nova-sushi.com](https://nova-sushi.com).

## Context

Nõva Sushi sells mostly delivery and takeaway, and the business runs on WhatsApp: customers order by chat, each branch has its own number, and the full menu lives on Pedisy, a third-party ordering platform. In 2025 the brand started selling franchises, and the owners were answering the same investor questions one by one over chat.

The site does two things. For customers, it gets them to the right channel in one or two taps: the WhatsApp number of the branch they want, or the Pedisy menu. For prospective franchisees, it publishes the investment range, the operating numbers, the formats and the process up front, and ends in an application form, so the first conversation starts from a structured lead instead of "how much does it cost?".

One constraint shaped the whole design: nobody at the business is going to operate a backend. So there is no server, no database and no form service. Every conversion is a handoff to a channel the owners already use every day. The site is in production and is the brand's only web presence.

## Features

- Home page (`/`): hero with a rotating photo collage, menu browser, brand timeline, franchise call-to-action, and a locations block with hours, phone links and a Google Maps embed.
- Branch-aware WhatsApp ordering. Every "order" button opens a two-branch picker and deep-links to that branch's number with a prefilled message. A floating button keeps this reachable from anywhere on the page.
- Menu browser over 87 dishes in 14 categories: category tabs, debounced free-text search over name, description and tags, a result cap with "showing 12 of N", and a detail modal with a per-dish WhatsApp link.
- Franchise page (`/franquicias`): concept, differentiators, operating metrics, two store formats, investment breakdown (what is and isn't included), three ROI scenarios, a five-step process, a trust block and the application form.
- Application form without a server: client-side validation, a structured message built from the fields, delivery via WhatsApp or email, and a visible fallback link if the browser blocks the popup.
- Search-engine and share metadata: `Restaurant` JSON-LD with both branches and opening hours, `FAQPage` and `BreadcrumbList` on the franchise page, Open Graph and Twitter cards, canonical URLs, `robots.txt` and `sitemap.xml`.
- Reduced-motion and keyboard support: the collage stops rotating and timeline videos don't autoplay under `prefers-reduced-motion`; the dish modal traps focus and closes on Escape; tabs, navigation dots and the branch picker carry ARIA state.

## Architecture

Next.js 15 App Router, rendered statically at build time. There are two page routes plus `robots.ts` and `sitemap.ts`. All content is data committed to the repo under `src/data/` and `src/lib/config.ts`; components read it directly. Layout and pages are server components; almost every section is a client component because it animates with framer-motion, so the whole page ships as client JavaScript.

```
src/
  app/
    layout.tsx            root metadata, Restaurant JSON-LD, footer
    page.tsx              home: DotsNav, StickyCTA, Hero, MenuShowcase, Story, HomeFranchiseCTA, Location
    franquicias/page.tsx  franchise page: metadata, FAQPage + Breadcrumb JSON-LD, 10 sections
    robots.ts, sitemap.ts
  components/             home sections and shared widgets (WaBranchPicker, DotsNav, OverlapCollage, ...)
  components/franchise/   one component per section of /franquicias
  data/
    dishes.json           menu catalog, exported from Pedisy
    franchise-data.ts     metrics, formats, investment, ROI scenarios, process steps, form options
    steps.ts              brand timeline
  lib/config.ts           branches (addresses, phones, WhatsApp numbers, map URLs) and site URLs
public/                   photos and hero assets
```

Where the data comes from and where the visitor ends up:

```mermaid
flowchart LR
  subgraph data["Static data in the repo"]
    D["dishes.json<br/>(Pedisy export)"]
    F["franchise-data.ts<br/>steps.ts · config.ts"]
  end
  subgraph app["Next.js 15, static render"]
    H["/"]
    Q["/franquicias"]
    S["JSON-LD · robots · sitemap"]
  end
  D --> H
  F --> H
  F --> Q
  F --> S
  IMG["Pedisy S3 bucket<br/>(dish images)"] -.->|"next/image remotePatterns"| H
  H -->|"order · branch picker"| WA["wa.me → branch number"]
  H -->|"full menu"| P["Pedisy"]
  Q -->|"application form"| WA2["wa.me → franchise number"]
  Q -->|"application form"| M["mailto:"]
```

## Stack

- Framework: Next.js 15.4 (App Router), React 19, TypeScript 5 in strict mode.
- Styling: Tailwind CSS 4 through `@tailwindcss/postcss`; a small button system (`.btn-primary`, `.btn-wa`, `.btn-outline`, `.btn-ghost`) defined with `@apply` in `globals.css`.
- Animation: framer-motion 12 (scroll-linked transforms, `whileInView` reveals, `AnimatePresence` crossfades).
- Images: `next/image`, with `remotePatterns` allowing Pedisy's S3 bucket for dish photos; brand photos are served from `public/`.
- Data: JSON and TypeScript modules. No database, no API routes, no server actions.
- Tooling: ESLint 9 with `next/core-web-vitals` and `next/typescript`.
- Hosting: Vercel. Domain `nova-sushi.com`.
- External services: WhatsApp deep links (`wa.me`), Pedisy (ordering), Google Maps (embed and links).

## Technical decisions

### 1. No backend: leads and orders are handoffs, with a popup-blocker fallback

**Problem.** Franchise applications and orders need to reach the owners reliably, but the business has no one to run a server, a database or an email pipeline, and it already operates on WhatsApp. A form that posts to an API would add infrastructure to maintain and a second inbox nobody checks.

**Solution.** The application form (`FranchiseApplyForm.tsx`) validates on the client (name, phone with at least 8 digits, city, capital range, consent), serializes the fields into a fixed-format message, and opens either `wa.me/<franchise number>?text=...` or `mailto:?subject=&body=`. `window.open` returns `null` when a popup blocker intervenes; in that case the composed link is rendered as a visible anchor with a "tap here to send" message, so the lead is never silently dropped. Orders follow the same pattern with `WaBranchPicker`: one component, used in the hero and in the floating button, that routes to the WhatsApp number of the branch the customer picks. All numbers, addresses and URLs live in `src/lib/config.ts`, so a phone-number change is a one-line edit.

**Trade-off.** There is no server-side record of applications, no deduplication and no analytics on submissions; the lead exists only if the visitor completes the send in WhatsApp or their mail client. For a two-location business that answers leads within a day this is acceptable. If volume grows, the first addition would be a route handler that stores the application before the redirect.

### 2. The menu is a committed Pedisy export, normalized at module load

**Problem.** The catalog is managed in Pedisy, which is the source of truth for names, prices and photos. Its export has its own shape (`intern_name`, `cost_price`, `stock`, `is_suggest`), inconsistent whitespace, no stable ids, and image URLs on an S3 bucket whose filenames contain `õ`.

**Solution.** The export is committed as `src/data/dishes.json` and mapped once, at module load in `MenuShowcase.tsx`, from a permissive `RawDish` type to the `Dish` type the UI uses: ids fall back to a slug of the name plus index, image URLs go through `encodeURI` (74 of the 87 entries have a non-ASCII filename), price is coerced to `number | null`, category defaults to "Otros". The S3 host is allow-listed in `next.config.ts` so `next/image` can resize and re-encode remote photos. Filtering is in memory: category first, then a 250 ms-debounced substring match over name, description and tags; the grid renders at most 12 results and points to Pedisy for the full menu, which keeps the DOM small on the mobile snap carousel.

**Trade-off.** Updating the menu means re-exporting from Pedisy and committing, so prices can drift from the ordering platform between deploys. The export is bundled as-is, including internal fields; that should become a build step that strips them (see project status).

### 3. Hero collage: rotate one photo at a time, never duplicate, never cover the logo

**Problem.** The hero shows around 40 brand photos in a collage that keeps changing while the visitor reads. Naive rotation shows the same photo in two slots, re-mounts everything on each tick, and can slide an image under the logo and buttons.

**Solution.** `OverlapCollage.tsx` keeps an array of image indices per slot plus a per-slot version counter. Every `interval` it replaces exactly one slot, choosing at random from the images not currently displayed (falling back to "next index" only if the pool is empty), and bumps that slot's version. The version is the `key` of the `motion.div` inside `AnimatePresence mode="wait"`, so only the replaced slot crossfades. Slots are percentage-based rectangles for desktop (9) and mobile (3), and each one is tested against a rectangular exclusion zone around the logo/CTA before rendering. `useReducedMotion` disables the interval entirely.

**Trade-off.** Slot geometry is hand-tuned per breakpoint rather than computed from the container, and the collage renders both breakpoint trees with CSS visibility rather than measuring the viewport, so the mobile tree is in the DOM on desktop and vice versa. Only the first two mobile slots are `priority` images; the rest load lazily.

### 4. Structured data generated from the same arrays that render the UI

**Problem.** A local business with two branches needs search engines to understand both locations, their hours and the franchise FAQ, and that data must not drift from what the page shows.

**Solution.** `layout.tsx` emits a `Restaurant` JSON-LD node with `hasBranch` containing one `Restaurant` per branch, each with `PostalAddress` and shared `OpeningHoursSpecification`. `franquicias/page.tsx` emits a `@graph` with `BreadcrumbList` and a `FAQPage` whose questions are mapped from `FRANCHISE_PROCESS_STEPS`, the same array that renders the process section. `metadataBase` and per-page `alternates.canonical` come from `CONTACT.siteUrl`; `robots.ts` and `sitemap.ts` are route handlers rather than static files.

**Trade-off.** The franchise steps are written as steps, not as questions, so the `FAQPage` markup is a loose fit. `sitemap.ts` sets `lastModified` to build time, which changes on every deploy regardless of content. `robots.ts` and `sitemap.ts` hard-code the site URL instead of reading `CONTACT.siteUrl`.

## Local setup

Prerequisites: Node.js 20 or newer and npm. (A `pnpm-lock.yaml` is also committed; `package-lock.json` is the one that matches current `package.json`.)

```bash
git clone https://github.com/rodrigoVilla11/nova-sushi.git
cd nova-sushi
npm install
npm run dev        # http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build
npm run start      # serve the production build
npm run lint       # next lint
```

Environment variables: none are required. The only one referenced in the codebase is optional and belongs to a component that is not currently mounted:

```
NEXT_PUBLIC_SPOTIFY_PLAYLIST_ID
```

Business data (branch names, addresses, phone and WhatsApp numbers, map URLs, site URL, ordering URL) is in `src/lib/config.ts`. Franchise numbers and copy are in `src/data/franchise-data.ts`. To update the menu, replace `src/data/dishes.json` with a fresh Pedisy export.

## Project status

In production at nova-sushi.com. Content is maintained (photos and phone numbers were last updated in August 2026); feature development is not active.

Known gaps, in the order I would fix them:

- `FRANCHISE_TRUST.openingSince` still holds the placeholder `[AÑO_DE_APERTURA]` and renders as such on `/franquicias`; `totalOrders` renders with a doubled `+`.
- The `brand.*` colors are defined in a Tailwind v3-style `tailwind.config.ts`, but the project runs Tailwind v4, which only reads a JS config through an explicit `@config` directive, and `globals.css` has neither `@config` nor an `@theme` block. Utilities such as `text-brand-accent` and `bg-brand-accent/10`, used throughout the franchise sections and in `DotsNav`, therefore don't resolve. The `.btn-*` classes hard-code their colors and are unaffected.
- `dishes.json` ships internal fields from the Pedisy export (`cost_price`, `stock`, `is_suggest`) to the client; a build-time script should strip them.
- Dead code: `src/components/Franchise.tsx` (an earlier version of the franchise section) and `SpotifyBlock.tsx` / `SpotifyEmbed.tsx` are not imported anywhere.
- `public/` holds 178 full-resolution photos (about 325 MB in git); the hero references 41 of them. Unused ones should be removed and the rest pre-sized or moved out of the repo.
- Duplicate tooling files: two lockfiles and two PostCSS configs (`postcss.config.mjs`, `postcss.config.ts`); the `@/components/*` path alias in `tsconfig.json` points at a directory that doesn't exist (imports use `src/...` via `baseUrl`).
- The Alta Gracia branch has `mapsEmbed: null`, so only the first branch gets an embedded map.
- No automated tests and no CI; linting is the only check.
