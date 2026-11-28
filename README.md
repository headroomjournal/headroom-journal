# Headroom Journal

**Headroom Journal** is an independent digital editorial publication documenting music, space, and culture. We report on the sounds and stories happening beyond the mainstream spotlight as a living archive, reflection, and record.

- **Live URL**: [https://headroomjournal.web.id](https://headroomjournal.web.id)
- **CMS Studio**: `/studio`

---

## Key Features

- **Sanity CMS Integration**: Headless editorial content management powered by Sanity Studio v6 embedded directly at `/studio`.
- **On-Demand ISR & Webhook Revalidation**: Near-instant static page cache revalidation triggered on content publish or deletion.
- **Editorial Layout & Storytelling**: Visual-first editorial typography, responsive grid hierarchy, customizable image credits, and rich text rendering via `@portabletext/react`.
- **Multimedia Experience**: Integrated Spotify embeds for seamless audio and playlist listening experiences.
- **Taxonomy & Category Browsing**: Curated exploration across **Art**, **Pop Culture**, and **Music**.
- **Full-Text Search**: Optimized partial matching on article titles, excerpts, and rich-text content.
- **Automated Modern SEO**: Dynamic `sitemap.xml`, `robots.txt`, Schema.org `NewsArticle` JSON-LD structured data, and OpenGraph/Twitter card generation.
- **Hardened Security**: Strict HTTP headers (HSTS, nosniff, frame-ancestors, COOP), Report-Only CSP, and timing-safe webhook authentication with payload validation.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Next.js](https://nextjs.org/) 16.4.6 (App Router, Turbopack, React Server Components) |
| **Runtime & Core** | [React](https://react.dev/) 19.3.1, Node.js `>=22.22.2` |
| **Content Management** | [Sanity.io](https://www.sanity.io/) v6.25.0, [`next-sanity`](https://github.com/sanity-io/next-sanity) 13.5.1 |
| **Styling & Design** | [Tailwind CSS](https://tailwindcss.com/) v4.3.5, `@tailwindcss/typography` |
| **Typography** | Inter & Libre Baskerville (`next/font/google`) |
| **Rich Text & Media** | `@portabletext/react` 8.0.2, `@sanity/image-url` 2.2.0 |
| **Icons & Utilities** | `lucide-react` 1.83.0, `tailwind-merge`, `clsx` |
| **Code Quality & CI** | ESLint 9 (Flat Config), TypeScript 5, GitHub Actions |

---

## Getting Started

### Prerequisites

- **Node.js**: `>=22.22.2` (managed via `.nvmrc`)
- **Package Manager**: `npm` `>=10`
- Access credentials to the Headroom Journal Sanity project

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/headroomjournal/headroom-journal.git
   cd headroom-journal
   ```

2. Use the correct Node version:

   ```bash
   nvm use
   ```

3. Install dependencies:

   ```bash
   npm ci
   ```

4. Configure environment variables in `.env.local`:

   ```env
   NEXT_PUBLIC_SANITY_PROJECT_ID=your_sanity_project_id
   NEXT_PUBLIC_SANITY_DATASET=production
   NEXT_PUBLIC_SANITY_API_VERSION=2026-01-06   # optional, defaults to 2026-01-06
   SANITY_REVALIDATE_SECRET=your_revalidate_secret
   ```

5. Run the local development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) to view the site, or [http://localhost:3000/studio](http://localhost:3000/studio) to access the embedded CMS Studio.

---

## Available Scripts

```bash
npm run dev        # Starts Next.js development server with Turbopack
npm run build      # Creates an optimized production build
npm run start      # Runs the production server
npm run lint       # Runs ESLint code style checks
npm run typecheck  # Validates TypeScript types across the codebase
npm run check      # Full quality gate: typecheck, lint, and production dependency audit
```

---

## Security & Maintenance

Production dependencies are continuously monitored against modern vulnerability advisories. Automated CI checks enforce clean builds, strict typing, and high-severity audit compliance on every pull request.

For detailed migration records and architectural security specifications, refer to:
- [`AGENTS.md`](./AGENTS.md)
- [`docs/0001-stack-upgrade-security-hardening-28-nov-2026.md`](./docs/0001-stack-upgrade-security-hardening-28-nov-2026.md)

---

Built with pride for **Headroom Journal**.
