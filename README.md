# Nõva Sushi

Marketing site and franchise-lead funnel for Nõva Sushi, a three-location sushi brand in Córdoba, Argentina. Live at [nova-sushi.com](https://nova-sushi.com).

## Context

Nõva Sushi sells mostly delivery and takeaway, and the business runs on WhatsApp: customers order by chat, each branch has its own number, and each branch takes online orders on its own Gourmetify menu. In 2025 the brand started selling franchises, and the owners were answering the same investor questions one by one over chat.

The site does two things. For customers, it gets them to the right channel in one or two taps: the WhatsApp number or the online menu of the branch they want. For prospective franchisees, it publishes the investment range, the operating numbers, the formats and the process up front, and ends in an application form, so the first conversation starts from a structured lead instead of "how much does it cost?".

One constraint shaped the whole design: nobody at the business is going to operate a backend. So there is no server, no database and no form service. Every conversion is a handoff to a channel the owners already use every day. The site is in production and is the brand's only web presence. The menu is the one exception to "no backend": the page is regenerated on the server every 10 minutes with the menu read from Gourmetify, the ordering system the branches already use.

## Features

- Home page (`/`): hero with one product photo and the main order button, the two signature products, the live menu, a locations block with per-branch hours, menu and phone links and a Google Maps embed, the brand timeline and a franchise call-to-action.
- Branch-aware ordering. Every "order" button opens a branch picker and deep-links to that branch's online menu or WhatsApp number (with a prefilled message). A floating button keeps this reachable from anywhere on the page.
- Live menu: each branch's menu is read from Gourmetify on the server and refreshed every 10 minutes. Branch selector, category tabs in the menu's own order, debounced search, list prices, an out-of-stock mark and a detail modal that links to that branch's online menu and WhatsApp.
- On phones, a bottom bar with "Pedir online" and "WhatsApp" appears after the hero; on larger screens, a WhatsApp button in the corner.
- Franchise page (`/franquicias`): concept, differentiators, operating metrics, two store formats, investment breakdown (what is and isn't included), a five-step process, a trust block and the application form.
- Application form without a server: client-side validation, a structured message built from the fields, delivery via WhatsApp or email, and a visible fallback link if the browser blocks the popup.
- Search-engine and share metadata: `Restaurant` JSON-LD with every branch and opening hours, `FAQPage` and `BreadcrumbList` on the franchise page, Open Graph and Twitter cards, canonical URLs, `robots.txt` and `sitemap.xml`.
- Reduced-motion and keyboard support: timeline videos don't autoplay and the pickers and dish modal don't animate under `prefers-reduced-motion`; nothing on the hero starts hidden; the dish modal traps focus and closes on Escape; tabs, navigation dots and the branch picker carry ARIA state.

## Architecture

Next.js 15 App Router. `/franquicias` is static; `/` is static with incremental regeneration every 10 minutes for the menu. There are two page routes plus `robots.ts` and `sitemap.ts`. All content is data committed to the repo under `src/data/` and `src/lib/config.ts`; components read it directly. Layout and pages are server components; almost every section is a client component because it animates with framer-motion, so the whole page ships as client JavaScript.

```
src/
  app/
    layout.tsx            root metadata, Restaurant JSON-LD, footer
    page.tsx              home: Hero, Featured, MenuShowcase, Location, Story, HomeFranchiseCTA
    franquicias/page.tsx  franchise page: metadata, FAQPage + Breadcrumb JSON-LD, 9 sections
    robots.ts, sitemap.ts
  components/             home sections and shared widgets (BranchPicker, DotsNav, StickyCTA, ...)
  components/franchise/   one component per section of /franquicias
  data/
    franchise-data.ts     metrics, formats, investment, process steps, form options
    steps.ts              brand timeline
  lib/menu.ts           reads each branch's menu from Gourmetify and keeps only what the page shows
  lib/config.ts           branches (addresses, phones, opening hours, menu and map URLs) and site URLs
public/                   photos and hero assets
```

Where the data comes from and where the visitor ends up:

```mermaid
flowchart LR
  subgraph data["Static data in the repo"]
    F["franchise-data.ts<br/>steps.ts · config.ts"]
  end
  subgraph app["Next.js 15, static render"]
    H["/"]
    Q["/franquicias"]
    S["JSON-LD · robots · sitemap"]
  end
  G["Gourmetify public menu API<br/>(per branch, every 10 min)"] -->|"name, photo, price, stock"| H
  F --> H
  F --> Q
  F --> S
  IMG["gourmetify.pro/api/img<br/>(dish images)"] -.->|"next/image remotePatterns"| H
  H -->|"order · branch picker"| WA["wa.me → branch number"]
  H -->|"full menu · branch picker"| P["gourmetify.pro → branch menu"]
  Q -->|"application form"| WA2["wa.me → franchise number"]
  Q -->|"application form"| M["mailto:"]
```

## Stack

- Framework: Next.js 15.4 (App Router), React 19, TypeScript 5 in strict mode.
- Styling: Tailwind CSS 4 through `@tailwindcss/postcss`; a small button system (`.btn-primary`, `.btn-wa`, `.btn-outline`, `.btn-ghost`) defined with `@apply` in `globals.css`.
- Animation: framer-motion 12 (scroll-linked transforms, `whileInView` reveals, `AnimatePresence` crossfades).
- Images: `next/image`, with `remotePatterns` allowing Gourmetify's image paths for dish photos; brand photos are served from `public/`.
- Data: TypeScript modules, plus the menu read from Gourmetify at render time. No database, no API routes, no server actions.
- Tooling: ESLint 9 with `next/core-web-vitals` and `next/typescript`.
- Hosting: Vercel. Domain `nova-sushi.com`.
- External services: WhatsApp deep links (`wa.me`), Gourmetify (ordering), Google Maps (embed and links).

## Technical decisions

### 1. No backend: leads and orders are handoffs, with a popup-blocker fallback

**Problem.** Franchise applications and orders need to reach the owners reliably, but the business has no one to run a server, a database or an email pipeline, and it already operates on WhatsApp. A form that posts to an API would add infrastructure to maintain and a second inbox nobody checks.

**Solution.** The application form (`FranchiseApplyForm.tsx`) validates on the client (name, phone with at least 8 digits, city, capital range, consent), serializes the fields into a fixed-format message, and opens either `wa.me/<franchise number>?text=...` or `mailto:?subject=&body=`. `window.open` returns `null` when a popup blocker intervenes; in that case the composed link is rendered as a visible anchor with a "tap here to send" message, so the lead is never silently dropped. Orders follow the same pattern with `BranchPicker`: one component, used in every order button, that routes to the online menu or the WhatsApp number of the branch the customer picks. All numbers, addresses and URLs live in `src/lib/config.ts`, so a phone-number change is a one-line edit.

**Trade-off.** There is no server-side record of applications, no deduplication and no analytics on submissions; the lead exists only if the visitor completes the send in WhatsApp or their mail client. For a three-location business that answers leads within a day this is acceptable. If volume grows, the first addition would be a route handler that stores the application before the redirect.

### 2. The menu is read from Gourmetify on the server, and never more than the page shows

**Problem.** The branches manage their menu, prices and stock in Gourmetify. A copy committed to the repo drifts within days, and the public menu API also returns payment methods, bank alias and discount rules that the site has no reason to publish.

**Solution.** `src/lib/menu.ts` fetches each branch's public menu on the server with a 5-second timeout and maps it to a small type: name, description, photo, list price (formatted on the server), category and out-of-stock. Only that reaches the browser. Products come grouped by category and combos come apart; both are shown. Photo URLs are kept only if they point to Gourmetify's image paths, which are the ones allowed in `next.config.ts`. The home page regenerates every 10 minutes. If Gourmetify doesn't answer during the build, that branch renders without a menu and the section shows buttons to the online menus, so the build never fails. If it doesn't answer during a regeneration, the error is thrown on purpose: Next.js keeps serving the last good page and retries on the next request.

**Trade-off.** Prices can be up to 10 minutes old, and promos are not computed here: they depend on the payment method and live in Gourmetify, so the site shows list prices and says so.

### 3. Structured data generated from the same arrays that render the UI

**Problem.** A local business with three branches needs search engines to understand every location, their hours and the franchise FAQ, and that data must not drift from what the page shows.

**Solution.** `layout.tsx` emits a `Restaurant` JSON-LD node with `hasBranch` containing one `Restaurant` per branch, each with its own `PostalAddress` and `OpeningHoursSpecification`, mapped from `BRANCHES` in `config.ts`. `franquicias/page.tsx` emits a `@graph` with `BreadcrumbList` and a `FAQPage` whose questions are mapped from `FRANCHISE_PROCESS_STEPS`, the same array that renders the process section. `metadataBase` and per-page `alternates.canonical` come from `CONTACT.siteUrl`; `robots.ts` and `sitemap.ts` are route handlers rather than static files.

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

Business data (branch names, addresses, phone and WhatsApp numbers, opening hours, menu and map URLs, site URL) is in `src/lib/config.ts`. Franchise numbers and copy are in `src/data/franchise-data.ts`. The menu needs no update: it is read from Gourmetify (`src/lib/menu.ts`).

## Project status

In production at nova-sushi.com. Content is maintained (photos and phone numbers were last updated in August 2026); feature development is not active.

Known gaps, in the order I would fix them:

- The `brand.*` colors are defined in a Tailwind v3-style `tailwind.config.ts`, but the project runs Tailwind v4, which only reads a JS config through an explicit `@config` directive, and `globals.css` has neither `@config` nor an `@theme` block. Utilities such as `text-brand-accent` and `bg-brand-accent/10`, used throughout the franchise sections, therefore don't resolve. The `.btn-*` classes hard-code their colors and are unaffected.
- Dead code: `src/components/Franchise.tsx` (an earlier version of the franchise section) and `SpotifyBlock.tsx` / `SpotifyEmbed.tsx` are not imported anywhere.
- `public/` holds 178 full-resolution photos (about 325 MB in git); the site uses a handful of them. Unused ones should be removed and the rest pre-sized or moved out of the repo.
- Duplicate tooling files: two lockfiles and two PostCSS configs (`postcss.config.mjs`, `postcss.config.ts`); the `@/components/*` path alias in `tsconfig.json` points at a directory that doesn't exist (imports use `src/...` via `baseUrl`).
- The Centro and Alta Gracia branches have `mapsEmbed: null`, so only the first branch gets an embedded map.
- No automated tests and no CI; linting is the only check.
