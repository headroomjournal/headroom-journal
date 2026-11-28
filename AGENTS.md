# AGENTS.md

Project context for AI coding agents working in this repo.

## What this is

**Headroom Journal** — an independent music/culture editorial site (Indonesian-language copy, English UI labels mixed in). Next.js App Router frontend backed by Sanity.io CMS.

Live domain referenced in code: `headroomjournal.web.id`.

## Commands

```bash
npm run dev     # next dev
npm run build   # next build
npm run start   # next start
npm run lint    # eslint (flat config, eslint.config.mjs)
npx tsc --noEmit  # type check (no script defined)
```

No test suite exists. Do not invent one unless asked.

Lint, typecheck, and build are clean after the Phase 0/1 security upgrade. `npm audit --omit=dev --audit-level=high` exits 0 (no high/critical advisories). Remaining moderate advisories are CLI-only transitive deps of `sanity` — see `docs/0001-stack-upgrade-security-hardening-28-nov-2026.md`.

## Stack

- Next.js **16.4.6** (App Router, RSC, ISR), React **19.3.1**
- Tailwind CSS **v4.3.5** (CSS-first config via `@theme` in `app/globals.css`, no `tailwind.config.js`)
- Sanity **v6.25.0** + `next-sanity` v13.5.1, embedded Studio at `/studio`
- `@portabletext/react` v8, `@sanity/image-url` v2
- `lucide-react` icons, `clsx` + `tailwind-merge` via `cn()` in `lib/utils.ts`
- Node **>=22.22.2** (`.nvmrc` pins 22.22.2); npm 11.6.2

## Environment

`.env.local` (not committed) must contain:

```env
NEXT_PUBLIC_SANITY_PROJECT_ID=...
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2026-01-06   # optional, has default
SANITY_REVALIDATE_SECRET=...                # used by webhook route
```

`sanity/env.ts` throws at import time if project ID or dataset is missing.

## Layout map

```
app/
  layout.tsx                     Root layout: fonts (Inter + Libre Baskerville), metadata, icons
  page.tsx                       Homepage: hero/spotlight, Selected Stories, Most Read, Archives, Listen
  article/[slug]/page.tsx        Article detail: generateMetadata, PortableText, Spotify, related
  category/[slug]/page.tsx       Category listing (slug -> CMS category mapping)
  search/page.tsx                Search results via GROQ `match` on title/excerpt/content
  privacy/page.tsx, terms/page.tsx
  api/revalidate/route.ts        Sanity webhook -> revalidatePath (secret header)
  studio/[[...tool]]/            Embedded Sanity Studio (force-static)
  globals.css                    Tailwind v4 import + typography plugin + theme vars
components/
  Header.tsx (client)            Sticky header, search overlay, mobile menu
  Footer.tsx                     Site footer
  ArticleCard.tsx                All card variants: hero | standard | compact | mini | audio | text-only
  PortableTextComponents.tsx     Rich text renderers (paragraphs, h2/h3, quote, lists, links, images)
  SpotifyEmbed.tsx               iframe embed; rewrites open.spotify.com -> /embed
lib/utils.ts                     cn(), slugify(), formatDate() -> DD.MM.YY
sanity/
  env.ts                         Env assertion + apiVersion
  schemaTypes/article.ts         The only document type
  schemaTypes/index.ts           Schema registry
  lib/client.ts                  createClient, useCdn: false, server-only
  lib/queries.ts                 ARTICLES_QUERY, ARTICLE_QUERY, RELATED_ARTICLES_QUERY
  lib/image.ts                   urlFor(), safeUrlFor() -> falls back to /logo.png
  structure.ts                   Studio structure (plain document list)
sanity.config.ts / sanity.cli.ts  Studio + CLI config
public/logo.png, public/assets/* Favicons/manifest
```

## Content model (`article`)

Fields: `title`, `slug`, `category` (Art | Pop Culture | Music — fixed list), `date` (datetime, **future dates are hidden** by every query), `readingTime` (number, minutes), `excerpt` (required), `imageUrl` (image, with nested `source` credit string), `spotifyUrl` (url), `content` (portable text: block styles normal/h2/h3/blockquote/center/right/justify, plus inline images with alt+caption), `views` (number, drives "Most Read"), `isPinned` (boolean, forces homepage hero).

## Data fetching conventions

- Server Components fetch directly with `client.fetch(...)`; there is no `sanityFetch`/`SanityLive` live-content setup.
- All queries filter future-dated content: `(date <= now() || !defined(date))`.
- `client` uses `useCdn: false` deliberately — do not re-enable CDN; it caused stale content (see commit `963a72e`).
- Every fetch is wrapped in try/catch returning `[]`/`null`, so the site degrades to empty states rather than erroring.
- GROQ queries live in `sanity/lib/queries.ts` except category and search queries, which are inline in their page files.
- Images: call `safeUrlFor()` before passing to components (returns `/logo.png` on missing/invalid asset). `urlFor()` is the raw builder.

## Revalidation

- Homepage and article pages: `export const revalidate = 86400` (24h safety net).
- Category page: `export const revalidate = 60`.
- Primary freshness path is the Sanity webhook -> `POST /api/revalidate` with header `x-revalidate-secret` matching `SANITY_REVALIDATE_SECRET`. Auth is timing-safe and fails closed when either side is missing. The route caps the body at 32 KB, validates `_type`/slug, then revalidates `/`, `/article/<slug>` (or the whole `/article` segment on deletion), and `/category/<slug>` when a category is present. It no longer sleeps.
- When adding pages that read CMS data, add them to the webhook revalidation logic.

## Conventions and gotchas

- **Next 16 async params**: `params` and `searchParams` are Promises — always `await params` before use.
- **Category slugs**: URL slug is lowercase/hyphenated (`pop-culture`); CMS stores display values (`Pop Culture`). Only `art`, `pop-culture`, and `music` are valid; anything else calls `notFound()`. Mapping lives in `CATEGORY_MAP` in `app/category/[slug]/page.tsx`. `slugify()` in `lib/utils.ts` is used by Header/Footer links and the revalidate route.
- **Fonts**: `layout.tsx` defines `--font-inter` and `--font-serif` via `next/font`. But `globals.css` `@theme` maps `--font-sans` to `var(--font-geist-sans)`, which is **not defined**, so `font-sans` currently resolves to nothing and headings fall back to Arial. Don't "fix" this silently; flag it or wire `--font-sans: var(--font-inter)`.
- `globals.css` also sets `body { font-family: Arial }` and a `prefers-color-scheme: dark` block, but pages force `bg-white text-black`, so the site is light-only in practice.
- **Images are unoptimized** (`next.config.ts: images.unoptimized = true`); remote patterns allow `images.unsplash.com` and `cdn.sanity.io`. `next/image` is used but no optimizer runs.
- **Security headers** live in `next.config.ts`: HSTS, `nosniff`, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, COOP, and a report-only CSP (broad enough for Studio and Spotify embeds). Tighten and enforce CSP only after checking real violation reports.
- Search input is trimmed and capped at 100 characters in `app/search/page.tsx`.
- Image fallback styling: when `imageUrl === "/logo.png"`, cards render it contained, small, and grayscale instead of `object-cover`. Preserve this branch when editing `ArticleCard`.
- Homepage section logic is positional: hero = pinned or first article; side = `slice(0,3)`; grid = `slice(3,6)`; archive = `slice(6)`; Most Read = top 4 by `views`; Listen = articles with `spotifyUrl`.
- Article detail renders a hardcoded Indonesian empty-state if `content` is missing.
- Tailwind v4: no config file — extend theme through `@theme` in `app/globals.css`.
- Path alias `@/*` -> repo root (`tsconfig.json`).
- Lint config is Next's flat ESLint setup; `npm run lint` runs bare `eslint`.

## Style

- Editorial layout: serif body (`font-serif`, Libre Baskerville), sans headings/metadata (`font-sans`), uppercase micro-labels with wide tracking, blue-600 accents, thin gray/black rules, no rounded cards except embedded media.
- Components are function components with named exports; server components by default, `"use client"` only for `Header` and Studio.
- Types are declared locally per file (`SanityArticle` etc.) rather than shared; `any` is used for image objects and PortableText content. Follow local patterns; don't introduce a types barrel unasked.
