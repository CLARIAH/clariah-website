# CLARIAH-NL website — project context

New website for CLARIAH-NL (replacing the WordPress site at clariah.nl), built with **Astro 5** and hosted on **GitHub Pages** at https://roelandordelman.github.io/clariah-website/.
Language: **English** (a Dutch version may follow later).

GitHub repo: `roelandordelman/clariah-website`

## Build and run

The default Node on this machine (nvm, v16) is too old. Always use Homebrew Node:

```bash
export PATH=/opt/homebrew/bin:$PATH
npm run dev        # http://localhost:4321/
npm run build      # output in dist/
# Build exactly as on GitHub Pages (with base path) to test links:
BASE_PATH=/clariah-website SITE_URL=https://roelandordelman.github.io npx astro build
```

No tests; a clean build is the check.

## Deployment

Push to `main` → `.github/workflows/deploy.yml` builds and deploys. The workflow also runs **every night**, so events move from "upcoming" to "past" automatically. `SITE_URL` and `BASE_PATH` come from `actions/configure-pages`; when the site moves to clariah.nl (custom domain), the base becomes `/` automatically.

## Links and base path

- In `.astro` files always use `url('path/')` from `src/lib/base.ts` for internal links and images.
- In Markdown, write root-relative paths (`/news/macroscope/`, `/images/news/photo.jpg`). The rehype plugin `src/lib/rehype-links.mjs` adds the base path and makes **all external links open in a new window** (requirement from the brief). A small script in `BaseLayout.astro` does the same for links outside Markdown.

## Content

| What | Where | Notes |
|---|---|---|
| News | `src/content/news/*.md` | `title`, `date`, `description`, `image`, `image_alt`, `author` — see `_template.md` |
| Events | `src/content/events/*.md` | `date`, `end_date`, `time`, `location`, `organiser` (`clariah`/`partner`), `registration_url`, `image` — see `_template.md` |
| People (Organisation page) | `src/content/people/*.md` | `group`: `supervisory-board`, `management-board`, `coordination-team`, `former`; body = 1–3 plain-language sentences, no acronyms |
| Fellows | `src/content/fellows/*.md` | see `_template.md` |
| Partners | `src/data/partners.ts` | logos in `public/images/partners/` |
| Newsletter archive | `src/data/newsletters.ts` | PDFs in `public/images/files/` |
| Menu, LinkedIn, Zenodo, contact | `src/data/site.ts` | |

Images: news photos in `public/images/news/`, event images in `public/images/events/`. Keep images ≤ 1600 px wide (`sips -Z 1600 file.jpg`).

The sidebar (upcoming CLARIAH events, partner events, latest news, newsletter/LinkedIn) appears on every page except where `sidebar={false}` is passed to `BaseLayout`.

## Site structure

- `/` home — hero text from the 2026 brief, what CLARIAH offers, who it is for, latest news
- Tools, Data & Learn: `/resources/` (incl. Documents → Zenodo), `/learn/`, `/learn/summer-school/`
- News & Events: `/news/`, `/events/`, `/newsletter/` (subscribe form posts to clariah.email-provider.eu)
- `/fellows/`
- About (right): `/about/`, `/about/organisation/`, `/about/strategy/`, `/about/partners/`
- `/privacy/` (site has no cookies/tracking; font is self-hosted via @fontsource)

INEO is intentionally left out for now.

## Background

Requirements: `../November 2026 Website updates.docx` (Janessa & Silvia). Background documents (founding memo, Roadmap 2027–2032) are in the parent folder; they are internal and not part of the repo.
