# 0001 — Stack Upgrade & Security Hardening Plan

- **Date:** 28 Nov 2026
- **Status:** Phase 0 + Phase 1 done; P2.1–P2.3 done (28 Nov 2026); P2.4 + P3 pending
- **Scope:** dependency upgrades, vulnerability remediation, security hardening, long-term maintenance baseline
- **Out of scope:** redesign, content migration, CMS schema redesign (except where required by upgrades)

> **Phase 0 result:** `next` 16.4.6 applied on branch `chore/security-upgrade-2026-11`, safe transitive fixes applied, typecheck/lint/build/smoke tests pass. Critical advisories: **0**.
>
> **Phase 1 result:** Sanity 6.25.0 + next-sanity 13.5.1 + React 19.3.1 + PortableText 8 + image-url 2 installed. `npm audit --omit=dev --audit-level=high` exits **0**. Remaining: **16 moderate**, all CLI-only `minimatch` advisories under `@sanity/cli` → `@oclif/core`. Webhook auth, headers, search cap, category validation, and `server-only` guard are done.

---

## 1. Executive summary

The project is healthy functionally but is running a dependency set with **1 critical and 27 high** production advisories (52 total including moderate/low). The critical issue is in `next@16.1.1`; the high issues cluster around `sanity@4.x` and its CLI/toolchain, plus several transitive packages.

Two upgrades remove almost all of it:

1. **`next` 16.1.1 → 16.4.6** (patch-level, fixes critical RCE advisories).
2. **`sanity` 4.22.0 → 6.25.0** with **`next-sanity` 11.6.12 → 13.5.1** (major, fixes the Sanity CLI/toolchain advisories).

Supporting libraries (`@portabletext/react`, `@sanity/image-url`, React, `styled-components`, Lucide, Tailwind tooling) should move in the same window because the new Sanity/Next versions require them or work best with them.

Beyond versions, there is one **real application-level security bug**: the revalidation webhook authorizes requests when `SANITY_REVALIDATE_SECRET` is unset and the header is omitted (`undefined !== undefined` is false). That must be fixed regardless of dependency state.

**Definition of done:** `npm audit --omit=dev --audit-level=high` exits 0, production build and Studio work, webhook rejects unauthenticated calls, and CI blocks future high/critical regressions.

---

## 2. Current state (evidence, 28 Nov 2026)

### 2.1 Installed versions

| Package | Installed | Latest | Gap |
|---|---:|---:|---|
| `next` | 16.4.6 | 16.4.6 | current (Phase 0) |
| `react` / `react-dom` | 19.2.3 | 19.3.1 | minor |
| `sanity` | 4.22.0 | 6.25.0 | **2 majors** |
| `@sanity/vision` | 4.22.0 | 6.25.0 | **2 majors** |
| `next-sanity` | 11.6.12 | 13.5.1 | **2 majors** |
| `@portabletext/react` | 6.0.2 | 8.0.2 | **2 majors** |
| `@sanity/image-url` | 1.2.0 | 2.2.0 | **1 major** |
| `styled-components` | 6.2.0 | 6.7.0 | minor |
| `lucide-react` | 0.562.0 | 1.83.0 | **1 major** |
| `tailwind-merge` | 3.4.0 | 3.7.1 | minor |
| `@tailwindcss/typography` | 0.5.19 | 0.5.20 | patch |
| `tailwindcss` / `@tailwindcss/postcss` | 4.x | 4.3.5 | minor |
| `eslint-config-next` | 16.1.1 | 16.4.6 | patch |
| `typescript` | 5.x | 7.0.2 | **major — defer** |
| `@types/node` | 20.x | 26.6.11 | keep at Node runtime major |

### 2.2 Audit snapshot

**Before Phase 0** (`npm audit --omit=dev`):

```text
critical: 1   high: 27   moderate: 23   low: 1   total: 52
```

Critical:

- `next` — unauthenticated RCE (Windows-hosted servers), AVIF RCE, SVG RCE, `use cache` typed-array RCE. Fixed in `16.4.6`.
  - Exploitability here is reduced: `images.unoptimized: true`, no `use cache`, no middleware/proxy, production host unknown. **Still must patch.**

**After Phase 0** (`npm audit --omit=dev`, 28 Nov 2026):

```text
critical: 0   high: 6   moderate: 16   low: 0   total: 22
```

Remaining high — all rooted in `sanity@4`:

- `sanity` (direct)
- `@sanity/cli`, `@sanity/codegen`, `@sanity/runtime-cli`, `adm-zip`, `zod`

These are resolved by the Phase 1 `sanity@6.25.0` upgrade. Everything else in the original high list was cleared by `next@16.4.6` + `npm audit fix`.

**After Phase 1** (`npm audit --omit=dev`, 28 Nov 2026):

```text
critical: 0   high: 0   moderate: 16   low: 0   total: 16
```

All 16 moderates are `minimatch` advisories reached through `@sanity/cli` → `@oclif/core` → CLI plugins. They are build/deploy tooling, not shipped in the Next.js runtime bundle. npm's suggested "fix" is a breaking downgrade to `sanity@5.14.1`, which is worse than the advisory. Track upstream; do not force. `overrides` pin the previously-high transitive packages to fixed releases: `js-yaml@3.15.2`, `smol-toml@1.9.1`, `postcss-selector-parser@6.1.5`.

### 2.3 Application-level findings

| Severity | Finding | Location | Status |
|---|---|---|---|
| **High** | Webhook auth bypass when env var is missing: `secret !== process.env.SANITY_REVALIDATE_SECRET` passes if both are `undefined` | `app/api/revalidate/route.ts:14` | **Fixed** — fail-closed 500, SHA-256 + `timingSafeEqual` |
| Medium | No security headers (CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, frame protection) | `next.config.ts` | **Fixed** — report-only CSP + hardening headers |
| Medium | Webhook body is trusted (`body._type`, `body.slug`) without shape/length validation | `app/api/revalidate/route.ts` | **Fixed** — 32 KB cap, type/slug validation |
| Medium | Revalidation does not invalidate category pages, so edited articles can stay stale there for 60s+ | `app/api/revalidate/route.ts` | **Fixed** — category path revalidated when provided |
| Low | Search input has no length cap; arbitrary long `q` reaches GROQ | `app/search/page.tsx` | **Fixed** — trim + 100 char cap |
| Low | `console.error` only on CMS failures; no alerting/monitoring | all fetch helpers | Open (P3.7) |
| Low | `lib/live.ts` is dead code (`defineLive` exported but never mounted) | `sanity/lib/live.ts` | **Fixed** — deleted |
| Low | `--font-sans` points at undefined `--font-geist-sans`; headings fall back to Arial | `app/globals.css` | Open (P3.5) |
| Low | `<html lang="en">` while primary copy is Indonesian | `app/layout.tsx` | Open (P3.5) |
| Low | `images.unoptimized: true` means `sizes`/`width` hints do nothing; full-size Sanity images are served | `next.config.ts`, `sanity/lib/image.ts` | Open (P2.4) |

---

## 3. Target state

| Package | Target | Why |
|---|---|---|
| `next` | `16.4.6` | fixes critical + high advisories; same major, no app API break expected |
| `react` / `react-dom` | `19.3.1` | compatible with Next 16.4 and Sanity 6 |
| `sanity` | `6.25.0` | clears CLI/toolchain advisories; requires Node ≥22.12, Vite 8 internally |
| `@sanity/vision` | `6.25.0` | peer `sanity ^6.25.0` |
| `next-sanity` | `13.5.1` | compatible with Next 16 + Sanity 6 |
| `@sanity/client` | `8.17.0` (explicit) | next-sanity 13 peer `^7.28 || ^8.11`; pin once to avoid duplicates |
| `@portabletext/react` | `8.0.2` | React 19 + RSC-aware build; ESM-only, Node ≥22.12 |
| `@sanity/image-url` | `2.2.0` | root-exported types, ESM-only |
| `styled-components` | `6.7.0` | required peer of Sanity Studio |
| `lucide-react` | `1.83.0` | current major; verify icon names (`Search`, `Menu`, `X`) |
| `tailwind-merge` | `3.7.1` | same major |
| `@tailwindcss/typography` | `0.5.20` | patch |
| `tailwindcss` / `@tailwindcss/postcss` | `4.3.5` | minor |
| `eslint-config-next` | `16.4.6` | match Next |
| Node runtime | `>=22.12` (pin 22 LTS or 24 LTS) | required by `sanity@6`, `@portabletext/react@8` |
| TypeScript | stay `5.x` for this cycle | TS 7 is a separate, high-risk migration; revisit Q1 2027 |
| ESLint | stay `9.x` for this cycle | ESLint 10 + flat-config ecosystem migration is separate |

> **Do not** jump `sanity` to v6 while leaving `next-sanity` on v11. Upgrade them together.

---

## 4. Workstreams

### P0 — Emergency patch (same day, low risk)

**Goal:** remove the critical Next advisory without touching app code.

- [x] Create branch `chore/security-upgrade-2026-11`.
- [x] Confirm Node: `node -v` must satisfy `>=22.12` (repo currently runs Node 25 locally).
- [x] Bump `next` and `eslint-config-next` to `16.4.6`.
- [x] Run `npm install`.
- [x] Run `npm audit fix` (non-force) to pull safe transitive patches.
- [x] Verify: `npx tsc --noEmit`, `npm run build`, `npm run lint`.
- [x] Smoke test: `/`, `/article/<slug>`, `/category/music`, `/search?q=music`, `/studio`.
- [x] Fix lint regressions surfaced by the stricter `eslint-config-next` 16.4 rules (typed Sanity image/PortableText props, removed unused imports, escaped search quotes, documented Studio hydration gate).
- [ ] Commit + deploy.

**Acceptance:** no `next` advisory remains; site builds and renders; Studio loads.

**Phase 0 verification (28 Nov 2026):**

```text
next 16.4.6
npm audit --omit=dev: 0 critical, 6 high (all sanity@4), 16 moderate
npx tsc --noEmit: pass
npm run lint: pass
npm run build: pass (Turbopack, 8/8 static pages)
smoke: /, /article/<slug>, /category/music, /category/pop-culture,
       /search?q=music, /studio, /privacy, /terms -> 200
POST /api/revalidate without secret -> 401
```

---

### P1 — Sanity 6 / next-sanity 13 migration (planned, medium risk)

**Goal:** clear the `sanity` high advisories and align the CMS stack with Next 16.

- [x] `npm install sanity@6.25.0 @sanity/vision@6.25.0 next-sanity@13.5.1 @sanity/client@8.17.0 styled-components@6.7.0`
- [x] `npm install react@19.3.1 react-dom@19.3.1 @portabletext/react@8.0.2 @sanity/image-url@2.2.0`
- [x] `npm install lucide-react@1.83.0 tailwind-merge@3.7.1 @tailwindcss/typography@0.5.20`
- [x] `npm install tailwindcss@4.3.5 @tailwindcss/postcss@4.3.5`
- [x] Add `engines.node: ">=22.22.2"`, `engines.npm: ">=10"`, and `packageManager: "npm@11.6.2"` to `package.json`.
- [x] Add `.nvmrc` (`22.22.2`) and match CI/deploy runtime.
- [x] Add `overrides` for `js-yaml@3.15.2`, `smol-toml@1.9.1`, and `postcss-selector-parser@6.1.5` to clear the remaining high/moderate transitive advisories without a breaking Sanity downgrade.

Code checks:

- [x] `sanity.config.ts`: no `auth.mode` usage. Keep `basePath: "/studio"`, `structureTool`, `visionTool`.
- [x] `app/studio/[[...tool]]/page.tsx`: `next-sanity/studio` still exports `metadata`/`viewport`; `export const dynamic = "force-static"` remains valid.
- [x] `sanity/lib/image.ts`: root import `{ createImageUrlBuilder, type SanityImageSource }` from `@sanity/image-url` v2; named builder export avoids the deprecated default.
- [x] `components/PortableTextComponents.tsx`: v8 keeps the same `PortableTextComponents` shape; `next build` passes.
- [x] `sanity/lib/client.ts`: `useCdn: false` stays (deliberate freshness choice) and now imports `server-only`.
- [x] `sanity/lib/live.ts`: deleted (was dead code; no `SANITY_API_READ_TOKEN` in the project).
- [x] Run `npx tsc --noEmit` and fix type drift (`@sanity/image-url` v2 types, PortableText v8 types).
- [ ] Test Studio: open `/studio`, create/edit/publish a draft article, verify image upload and Portable Text editing. (`/studio` renders 200; content mutation needs a human pass.)
- [x] Test webhook behavior locally: 401 without/with wrong secret, 400 malformed body, 500 when env is unset (code path), 200 with valid secret.

**Acceptance:** `npm audit --omit=dev --audit-level=high` exits 0; Studio CRUD works; article images and Portable Text render.

**Phase 1 verification (28 Nov 2026):**

```text
sanity 6.25.0, next-sanity 13.5.1, react 19.3.1, @portabletext/react 8.0.2
npm audit --omit=dev --audit-level=high: exit 0 (0 high, 0 critical, 16 moderate CLI-only)
npx tsc --noEmit: pass
npm run lint: pass
npm run build: pass (Turbopack, 8/8 static pages)
```

**Rollback:** revert the branch; no data migration is involved. Sanity schema is unchanged.

---

### P2 — Application security hardening (independent of upgrades)

#### P2.1 Fix webhook authentication (High)

`app/api/revalidate/route.ts`:

- [x] Fail closed when `SANITY_REVALIDATE_SECRET` is missing (return 500, log configuration error).
- [x] Reject missing/empty header before comparing.
- [x] Compare with `crypto.timingSafeEqual` over SHA-256 digests (fixed length, no length leak).
- [x] Read and size-cap the body at 32 KB, parse defensively, require an object.
- [x] Require a string `_type`; validate slug (string or `{ current }`) ≤ 200 chars matching `^[a-z0-9]+(?:-[a-z0-9]+)*$`.
- [x] Revalidate `/`, `/article/<slug>` (or the whole `/article` segment on deletion), and `/category/<category-slug>` when `category` is present.
- [x] Remove the 2s/3s sleeps; webhook now invalidates immediately.
- [x] Return generic error messages; log details server-side.

Test cases:

- [x] No header + secret configured → 401.
- [x] Wrong header → 401.
- [x] Secret env missing → 500.
- [x] Valid header + `article` payload → 200 and paths revalidated.
- [x] Valid header + malformed body → 400.

#### P2.2 Security headers

Add to `next.config.ts` via `headers()` (scope public routes; give `/studio` its own relaxed policy because Sanity Studio needs CDN/websocket origins):

- [x] `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` (only after confirming HTTPS-only).
- [x] `X-Content-Type-Options: nosniff`
- [x] `Referrer-Policy: strict-origin-when-cross-origin`
- [x] `X-Frame-Options: DENY` + CSP `frame-ancestors 'none'`
- [x] `Permissions-Policy: camera=(), microphone=(), geolocation=(), browsing-topics=()`
- [x] `Content-Security-Policy-Report-Only` first:
  - `default-src 'self'`
  - `img-src 'self' https://cdn.sanity.io https://images.unsplash.com data: blob:`
  - `media-src 'self' https://cdn.sanity.io`
  - `frame-src 'self' https://open.spotify.com https://*.spotify.com`
  - `script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.sanity.io` initially (Next + Studio); tighten with nonces later
  - `connect-src 'self' https://*.sanity.io wss://*.sanity.io`
- [ ] After 1–2 weeks of clean reports, switch public pages to enforcing CSP. `/studio` will need a relaxed, separate policy.
- [x] `poweredByHeader: false`, `reactStrictMode: true`.

#### P2.3 Input and fetch hygiene

- [x] Cap search query length at 100 chars and trim in `app/search/page.tsx`.
- [x] Keep GROQ parameterization (already safe); never interpolate user input.
- [x] Add `import "server-only"` to `sanity/lib/client.ts` to prevent accidental client import of the CMS client.
- [x] Validate `category` slug against the known map before querying; unknown categories now `notFound()`.
- [ ] Ensure all fetch errors are logged with enough context to alert on (or wire Sentry later). Open (P3.7).

#### P2.4 Image handling

- [ ] Decide explicitly:
  - **Option A (recommended for cost/security):** keep `images.unoptimized: true`, but generate correctly-sized Sanity URLs per card variant (`urlFor(...).width(400|800|1200).url()`), and remove ineffective `sizes` hints or keep them for future.
  - **Option B:** enable Next image optimization with exact `remotePatterns`, `dangerouslyAllowSVG: false`, `contentDispositionType: "attachment"`, limited `qualities`/`deviceSizes`; re-test the critical advisories are gone.
- [ ] Ensure fallback logo branch (`imageUrl === "/logo.png"`) still renders contained/grayscale.

---

### P3 — Longevity and best-practice baseline

#### P3.1 Runtime and package management

- [x] `engines.node: ">=22.22.2"`, `engines.npm: ">=10"`.
- [x] `packageManager: "npm@11.6.2"` for reproducible installs.
- [x] Commit `.nvmrc` (`22.22.2`); use it in CI and document in README.
- [x] Keep `package-lock.json` committed; use `npm ci` everywhere.

#### P3.2 CI quality gate (GitHub Actions)

- [ ] Workflow on PR + `main`:
  - `npm ci`
  - `npx tsc --noEmit`
  - `npm run lint`
  - `npm run build`
  - `npm audit --omit=dev --audit-level=high`
- [ ] `permissions: contents: read`; pin actions to major versions or SHAs.
- [ ] Optional: `npm audit --audit-level=high` (full, including dev) as a non-blocking report until Sanity toolchain is clean.
- [ ] Add `npm run typecheck` and `npm run check` scripts.

#### P3.3 Dependency governance

- [ ] Add Renovate (preferred) or Dependabot:
  - group `next` + `eslint-config-next` + `react` + `react-dom`
  - group `sanity` + `@sanity/*` + `next-sanity` + `styled-components`
  - group Tailwind tooling
  - weekly schedule, separate major-upgrade PRs, automerge patch/minor after CI
- [ ] Enable Dependabot/security alerts and private vulnerability reporting.
- [ ] Document upgrade cadence in `docs/`: majors reviewed quarterly, patches monthly, security advisories within 7 days (critical: 24–48h).

#### P3.4 SEO, metadata, resilience

- [ ] Add `metadataBase: new URL("https://headroomjournal.com")` in `app/layout.tsx`.
- [ ] Add canonical `alternates` for home, article, category.
- [ ] Add `app/sitemap.ts` (articles + categories, `revalidate = 3600`).
- [ ] Add `app/robots.ts` (`Disallow: /studio`, `/api`; sitemap URL).
- [ ] Add `app/not-found.tsx`, `app/error.tsx` (client), `app/loading.tsx`.
- [ ] Add JSON-LD `Article` structured data on article pages (headline, image, datePublished, author/publisher, mainEntityOfPage).
- [ ] Add per-article OG image fallback and `twitter:card` (partially present).
- [ ] Consider `generateStaticParams` for the latest N articles + 3 categories; keep ISR fallback for the rest.

#### P3.5 Accessibility and correctness

- [ ] Set `<html lang="id">` (or `id-ID`) to match primary copy.
- [ ] Fix font tokens: `@theme inline { --font-sans: var(--font-inter); }`; remove `--font-geist-*`; remove `body { font-family: Arial }`; keep or remove the dark-mode block deliberately (site is light-only).
- [ ] Header search: `aria-expanded`, `aria-controls`, Escape to close, focus return.
- [ ] Mobile menu: focus trap or `inert` background, Escape to close.
- [ ] Add a skip-to-content link.
- [ ] Audit color contrast and keyboard navigation on cards/nav.
- [ ] Replace `<a>` vs `<Link>` appropriately (already mostly correct).

#### P3.6 Testing

- [ ] Add Playwright smoke suite:
  - home returns 200 and shows hero
  - article page renders title/content
  - category page renders or empty state
  - search returns results for a known term
  - `/studio` returns 200 and `noindex`
  - `/api/revalidate` 401 without secret, 400 with bad body, 200 with valid secret
- [ ] Add unit tests for `slugify`, `formatDate`, `safeUrlFor` fallback.
- [ ] Wire tests into CI.

#### P3.7 Observability

- [ ] Add Sentry (or equivalent) for server fetch failures and webhook errors.
- [ ] Add uptime check for `/` and `/api/revalidate` (expect 401).
- [ ] Log revalidation events with document id/type (no secrets).

---

## 5. Execution order

| Phase | Work | Est. | Risk |
|---|---|---|---|
| 0 | Branch, Node check, Next 16.4.6 + `npm audit fix`, build, deploy | 1–2 h | Low |
| 1 | Sanity 6 + next-sanity 13 + React/PortableText/image-url + Studio smoke test | 0.5–1 day | Medium |
| 2 | Webhook auth fix + headers + input hygiene | 0.5 day | Low |
| 3 | CI + Renovate + Node pin | 0.5 day | Low |
| 4 | SEO/error boundaries/sitemap/JSON-LD | 1 day | Low |
| 5 | A11y + font/lang fixes + image sizing | 1 day | Low |
| 6 | Playwright smoke + monitoring | 1 day | Low |

Do **not** batch Phase 1 with Phase 0. Ship the Next patch first so the critical advisory is closed even if the Sanity migration slips.

---

## 6. Acceptance criteria

- [x] `npm audit --omit=dev --audit-level=high` exits `0` (no high/critical in production dependency graph).
- [x] `npm audit --audit-level=high` is clean or every remaining item is documented as dev-only with rationale. Remaining 16 moderate are CLI-only.
- [x] `npx tsc --noEmit`, `npm run lint`, `npm run build` pass.
- [x] `/`, `/article/[slug]`, `/category/[slug]`, `/search`, `/studio` render correctly on desktop and mobile. (HTTP smoke; visual pass pending.)
- [ ] Studio can create, edit, publish, upload an image, and insert Portable Text. (Needs human pass.)
- [x] Webhook: unauthenticated → 401, misconfigured → 500, valid → 200 with homepage/article/category revalidated.
- [x] Security headers present on public routes; `/studio` still works.
- [ ] CI blocks high/critical advisories and failed typecheck/build. (P3.2 pending.)
- [x] No unused `lib/live.ts`; `lang`/font tokens still open under P3.5.
- [ ] Sitemap, robots, canonical URLs, and JSON-LD validate. (P3.4 pending.)

---

## 7. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Sanity 6 requires Node ≥22.12 and Vite 8 internally | Pin Node 22/24 locally, CI, and host; verify host runtime before deploy |
| `@portabletext/react` v8 is ESM-only and React-19-compiled | Verify `next build` (not just dev); test article rendering and Studio |
| `@sanity/image-url` v2 changes type entrypoints | Update to root type import; test all image variants and fallback |
| `next-sanity` 13 peer requires `@sanity/client` 8 | Install it explicitly; check `npm ls @sanity/client` for duplicates |
| Sanity Studio breaks due to `styled-components` peer | Keep `styled-components@6.7.0`; test `/studio` before merge |
| Webhook delay removal causes stale CDN content | Prefer immediate invalidation + webhook retry; monitor; reintroduce bounded retry only if evidence requires |
| Enabling CSP breaks Next inline scripts or Studio | Start Report-Only; separate `/studio` policy; enforce after clean reports |
| Re-enabling image optimization reintroduces attack surface | Exact remote hosts, no SVG, attachment disposition; only after 16.4.6 and audit clean |
| TS 7 / ESLint 10 churn | Explicitly deferred; separate migration with its own plan |

---

## 8. Rollback

- Phase 0: revert the single commit; no schema/data change.
- Phase 1: revert branch; `package-lock.json` restore; no Sanity dataset migration. If Studio breaks in production, redeploy the previous build; the dataset remains compatible.
- Phase 2+: individual commits per item (webhook, headers, SEO, a11y) so each can be reverted independently.

---

## 9. References (Context7, Nov 2026)

- Next.js — Upgrade to v16 (async request APIs, Turbopack, middleware→proxy, `next lint` removal): `/vercel/next.js`
- Next.js — `revalidatePath` semantics: `/vercel/next.js`
- Sanity Studio — v6 changelog (Vite 8, Node 20 dropped, `auth.mode` removed): `/sanity-io/sanity`
- next-sanity — v13 embedded Studio + `defineLive` patterns: `/sanity-io/next-sanity`
- Portable Text React — v7/v8 migration (React 19, ESM, RSC builds): `/portabletext/react-portabletext`
- Tailwind CSS — `@theme inline` for font variable aliasing: `/tailwindlabs/tailwindcss.com`
- npm registry peer/engine checks for `next@16.4.6`, `sanity@6.25.0`, `next-sanity@13.5.1`, `@portabletext/react@8.0.2`, `@sanity/image-url@2.2.0`

---

## 10. Immediate next actions

1. ~~Approve this plan.~~
2. ~~Execute Phase 0 (Next 16.4.6 + safe audit fixes).~~
3. ~~Execute Phase 1 (Sanity 6) and land P2.1–P2.3.~~
4. Commit the branch, deploy, and run a human Studio CRUD pass.
5. Continue with P2.4 (image sizing), P3.2 (CI), P3.4 (SEO), and P3.5 (a11y/font/lang).
