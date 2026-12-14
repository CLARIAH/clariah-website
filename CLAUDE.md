# CLARIAH-NL website — project context

New website for CLARIAH-NL (replacing the WordPress site at clariah.nl), built with **Astro 5** and hosted on **GitHub Pages** at https://clariah.github.io/clariah-website/.
Language: **English** (a Dutch version may follow later).

GitHub repo: `CLARIAH/clariah-website`. Licences: code MIT (`LICENSE`), texts and data CC BY 4.0 (`LICENSE-CONTENT`),
except logos, photos and images.

## Preview

Anywhere other than clariah.nl (e.g. GitHub Pages) the site shows a "Preview" bar and `noindex`; this switches off
automatically once `SITE_URL` is clariah.nl.

## Build and run

The default Node on this machine (nvm, v16) is too old. Always use Homebrew Node:

```bash
export PATH=/opt/homebrew/bin:$PATH
npm run dev        # http://localhost:4321/
npm run build      # output in dist/
# Build exactly as on GitHub Pages (with base path) to test links:
BASE_PATH=/clariah-website SITE_URL=https://clariah.github.io npx astro build
```

No unit tests for the site; a clean build is the check. Accessibility: after a build with the base path,
`npm run a11y` runs axe-core (WCAG 2.0–2.2 A/AA) on every page at 1280 and 390 px in headless Chrome
(`scripts/check-a11y.mjs`; `CHROME=` for another browser); keep it at zero violations. Small accent-coloured text uses
`--accent-text`, not `--accent` (contrast).

## Deployment

Push to `main` → `.github/workflows/deploy.yml` builds and deploys. The workflow also runs **every night**, so events move from "upcoming" to "past" automatically. `SITE_URL` and `BASE_PATH` come from `actions/configure-pages`; when the site moves to clariah.nl (custom domain), the base becomes `/` automatically.

## Editing without Git: Pages CMS

`.pages.yml` (here: news, stories, events with photos, funding, key documents, publications with the *Harvest now* button and search
settings, fellows) and `registry/.pages.yml` (people, organisations, projects, work areas, facilities, labs, and the
sidebar button *Publish website*) configure https://pagescms.org: form-based editing, each save is a commit. References made in the
CMS are stored as file paths (`data/organisations/kb.md`); `ref()` in `src/content.config.ts` and the registry's
`validate.py` reduce them to ids. Keep `.pages.yml` in step when fields change in `src/content.config.ts`.

## Links and base path

- In `.astro` files always use `url('path/')` from `src/lib/base.ts` for internal links and images.
- In Markdown, write root-relative paths (`/news/macroscope/`, `/images/news/photo.jpg`). The rehype plugin `src/lib/rehype-links.mjs` adds the base path and makes **all external links open in a new window** (requirement from the brief). A small script in `BaseLayout.astro` does the same for links outside Markdown.

## Content

**Two repositories.** Master data about CLARIAH (organisations, people, projects, work areas, core facilities) lives
in the CLARIAH registry, `../clariah-registry` (GitHub `CLARIAH/clariah-registry`), symlinked here as
`./registry` (gitignored) and checked out to `./registry` in CI. Website content (news, events, fellows, funding,
publications) stays in this repo. After changing a registry field in `src/content.config.ts`, run
`npm run registry:schemas` to regenerate `registry/schemas/*.schema.json`, and `python3 scripts/validate.py` in the
registry. Commit registry changes in the registry repo.
Registry changes reach the site only when the website rebuilds: nightly, or via the registry's *Publish website*
button (`registry/.github/workflows/publish-website.yml`, dispatches `deploy.yml` here with the registry secret
`WEBSITE_DEPLOY_TOKEN`, a fine-grained token with *Actions: Read and write* on this repo only).

The full data model (fields, schema.org mapping, references) is in `docs/data-model.md`. Collections refer to each
other by file name (e.g. `organisation: kb`, `projects: [sshoc-nl]`); a wrong id breaks the build. News and events get
project labels via `projects: [...]` and then appear automatically on the project page.


| What | Where | Notes |
|---|---|---|
| News | `src/content/news/*.md` | `title`, `date`, `description`, `image`, `image_alt`, `author` — see `_template.md` |
| Events | `src/content/events/*.md` | `date`, `end_date`, `time`, `location`, `organiser` (`clariah`/`partner`), `registration_url`, `image`, `photos` (after the event, with consent), `programme` (schedule, `Programme.astro`) — see `_template.md` |
| Organisations | `registry/data/organisations/*.md` (front matter only) | partners (`partner: true`), funders, networks; ROR ids; referenced everywhere by file name |
| Projects | `registry/data/projects/*.md` | programmes (SSHOC-NL, Macroscope, PDI-SSH) and projects (`parent`); framing "CLARIAH in …", indicative only |
| Work areas | `registry/data/themes/*.md` | cross-project topics derived from the SSH-RI tasks |
| Core facilities | `registry/data/facilities/*.md` | `hosts` → organisations; category `thematic` / `generic` / `discovery` |
| Labs (local nodes) | `registry/data/labs/*.md` | DH labs, centres, DCCs, RSE teams (Roadmap B2); `hosts`, `city`, `lat`/`lon` for the map, `facilities` they work with; page `/labs/` ("Labs near you"); not core facilities (no SLA) |
| Stories | `src/content/stories/*.md` | interviews/portraits; `perspective` `using` / `building`; optional `video` (YouTube/Vimeo, click-to-load via `VideoEmbed.astro`); on the homepage once one exists |
| People (Organisation page) | `registry/data/people/*.md` | `group`: `supervisory-board`, `management-board`, `european-coordination`, `coordination-team`, `former`; `honorific_prefix`/`given_name`/`family_name` (display via `personName()` in `src/lib/data.ts`); optional `orcid`; **no personal e-mail addresses anywhere on the site, only info@clariah.nl**; body = 1–3 plain-language sentences, no acronyms |
| Fellows | `src/content/fellows/*.md` | see `_template.md` |
| Newsletter archive | `src/data/newsletters.ts` | PDFs in `public/images/files/` |
| Key documents | `src/content/documents/*.md` | roadmaps and requirements on `/about/documents/` (`kind` strategy/requirements, `status` coming/current/superseded); the files stay on GitHub/Zenodo, entries link them. Reports go to Zenodo, not here |
| Funding calls | `src/content/funding/*.md` | `deadline`, `funder`, `kind`, `relevance`; calls disappear automatically after the deadline (nightly build) |
| Publications | `src/content/publications/*.md` (one file each, checked in Pages CMS), searches in `src/data/publication-searches.yml` | written by `scripts/harvest_publications.py` (nightly + Pages CMS button), see *Publications* below; Zotero groups configured in `src/pages/publications.astro` |
| Menu, LinkedIn, Zenodo, contact | `src/data/site.ts` | |

Images: news photos in `public/images/news/`, event images in `public/images/events/`. Keep images ≤ 1600 px wide (`sips -Z 1600 file.jpg`).

The sidebar (upcoming CLARIAH events, partner events, latest news, newsletter/LinkedIn) appears only on the home page
(feedback Dec 2026); `BaseLayout` has `sidebar` default false. *Stay informed* (newsletter, LinkedIn) is in the footer.

## Site structure

- `/` home — hero text from the 2026 brief, what CLARIAH offers, who it is for, latest news
- Data & Tools: `/resources/` (incl. Documents → Key documents and Zenodo); Learn: `/learn/` (Education & training,
  `#materials`, `#workshops`), `/learn/summer-school/` (shows the next edition's dates, registration and programme)
- News & Events: `/news/`, `/events/`, `/newsletter/` (subscribe form posts to clariah.email-provider.eu)
- `/projects/` (programmes, PDI-SSH projects, work areas) and `/projects/<id>/`
- `/fellows/`, `/funding/` (calls + how CLARIAH can help, support request via pre-filled e-mail)
- `/facilities/` (core facilities), `/labs/` (labs near you, map from `src/data/nl-map.ts`), `/publications/`, `/stories/`
- About (right): `/about/`, `/about/organisation/`, `/about/strategy/` (values, principles, Roadmap themes), `/about/documents/` (Key documents: roadmaps, requirements, link to Zenodo), `/about/partners/`,
  `/about/website/` (About this website: how it is made, **use of AI** (Claude, Gemini; keep in step with the README
  section *Use of AI*), footer link)
- `/privacy/` (site has no cookies/tracking; font is self-hosted via @fontsource; third-party requests only for the
  Zotero API on /publications/, for a story video after the reader clicks play, and the visitor count)
- Visitor statistics: GoatCounter (`site.goatcounter` in `src/data/site.ts`; dashboard https://clariah.goatcounter.com),
  no cookies or personal data, **only on clariah.nl** (not on the preview). The script is self-hosted
  (`public/scripts/goatcounter.v5.js`); `BaseLayout.astro` also counts clicks to other sites (`click: host/path`) and
  downloads (`download: /path`) as events. Keep `/privacy/` in step when this changes.

Old clariah.nl addresses and short links: `src/data/redirects.ts`. `redirects` (old WordPress paths) and `shortLinks`
(stable addresses for flyers: `/summer-school/`, `/edu/`) become redirect pages via `src/pages/[...old].astro` (meta
refresh, canonical to the target; GitHub Pages has no server redirects). Old `?page_id=` / `?p=` links are forwarded
by a script on the home page (`wpIds`), and unknown old paths by prefix on the 404 page (`prefixes`). Paths that exist
unchanged (`/about/`, `/news/`, `/events/<slug>/`, `/privacy/`, `/projects/`) need no entry. When a page moves, add
its old path here.

INEO is not part of the new site: its two sources (CLARIAH Tool Store, NDE Dataset Register) are under "Finding data and tools" (`/facilities/#discovery`), and `/ineo/` (the old clariah.nl/ineo/ address) forwards there. Do not link to ineo.tools.

## Version

`package.json` `version` is the website version (semantic versioning, history in `CHANGELOG.md`); 1.0.0 = launch on
clariah.nl. It is shown in the footer (with build date and commit, `src/lib/version.ts`), in `/api/index.json`, and
as the date line of the PDF/Word documents and `/handleiding/`. Bump the minor version for a set of new features or a
change in how editors work, the patch version for fixes; content edits in Pages CMS do not bump it. When bumping:
update `package.json` and `CHANGELOG.md` in one commit, then tag it (`git tag -a vX.Y.Z -m …` and push the tag).

## Documentation (Dutch, for editors and partners)

`docs/nl/` holds the Dutch documents as Markdown, the only source: `handleiding.md` (editors' manual),
`publicaties.md` (how publications are organised), `datamodel-en-ai.md` (data model and AI/MCP, public version).
`scripts/build_docs.sh` (pandoc + XeLaTeX, settings in `docs/nl/pdf.yaml`) builds PDF and Word into `public/docs/`
(gitignored) in the deploy workflow; the manual is also a web page at `/handleiding/` (`noindex`, not in the menu).
**When a change affects Pages CMS, the data model or a way of working, update the matching document in
`docs/nl/` in the same commit.** The repository is public: internal strategy (the Roadmap-concept chapter on core
facilities, INEO and SLAs) stays in the local, internal version of the data model document outside the repo.

## Background

Requirements: `../November 2026 Website updates.docx` (Janessa & Silvia). Background documents (founding memo, Roadmap 2027–2032) are in the parent folder; they are internal and not part of the repo.

## Publications

How the list is organised: `docs/publications/README.md` (English spec) and `../Publicaties - CLARIAH-website.md`
(Dutch rationale). One file per publication in `src/content/publications/` (collection `publications`; read via
`src/lib/publications.ts`), checked by the team in Pages CMS (*Publications → All publications*). `status`:
`unchecked` (shown, "Not yet checked"), `candidate` (not shown, to check), `verified` (shown, "Checked"),
`rejected` (not shown; file kept). `category`: `about` / `enabled`. The harvester never overwrites a status a person
set (it compares `status` with the hidden `harvest_status`). Sources: facility lists (CLARIAH Publication List; URL
in the registry facility field `publications` or the profile's `clariah:publications`; last copy in
`src/data/publication-lists/`) and searches (`src/data/publication-searches.yml`, Pages CMS *Search settings*, also
`complete_through`). Provenance per file: `found_by`; per search: `src/data/publication-sources.json`.
Zenodo community (`src/data/publication-zenodo-communities.json`): read directly, records count as verified, Zenodo's
resource type is taken over. `type` (`outputTypes` in `src/lib/jsonld.ts`) splits the page into *Publications* and
*Presentations, teaching & other outputs*. Zotero items that are not CLARIAH outputs: `exclude` in the groups file.
`--no-searches` runs lists, Zenodo and citations only (testing).
Citations (OpenAlex, also for the Zotero items with a DOI; Zotero groups in `src/data/publication-zotero-groups.json`):
`src/data/publication-citations.json` and a weekly snapshot in `src/data/publication-citations-history.csv`, looked up
at the start of each run; shown per publication, as a total for the filters, per year, and on facility pages;
`/api/publication-citations.json`.

`.github/workflows/harvest-publications.yml` runs the harvester nightly (02:30 UTC) and from the Pages CMS button
*Harvest now*, commits, and starts the deploy. Locally:

```bash
python3 scripts/harvest_publications.py --local media-suite=../../mediasuite-publication-search/clariah-publications.json
```

OpenAlex full-text searches are expensive: a few runs a day exhaust the free budget (HTTP 429 with a long
Retry-After); set the repository secret `OPENALEX_API_KEY` for more. A failed search changes nothing. Optional
secrets: `SEMANTIC_SCHOLAR_API_KEY`, `CORE_API_KEY` (CORE is skipped without it). Outputs: `/publications/` (filters
`?kind=`, `?facility=`, `?checked=1`), a Publications block on facility pages, `/api/publications.json` (checked =
schema.org `Review`, facility = `mentions`), `/api/publication-sources.json`.

## Machine-readable outputs

Generated at build time from the same collections (`src/lib/jsonld.ts`, `src/lib/api.ts`):
`/api/index.json` and `/api/<collection>.json` (schema.org JSON-LD), `/llms.txt`, `/llms-full.txt`, and JSON-LD in every page head.
Menu: Data & Tools · Learn · Projects · Publications · News & Events · Fellowships & Funding · About (hamburger below 1150px).

## CLARIAH Facility Profiles (pilot)

Spec, JSON Schema and example: `docs/facility-profile/`. A facility publishes its own profile (JSON-LD); a facility entry
points to it with `profile:`. `python3 scripts/harvest_profiles.py` fetches, validates and caches profiles in
`src/data/profiles/<id>.json` (also run in the nightly workflow). Differences with the website entry are reported, never
overwritten. Staleness policy (spec, "Staleness policy"): notice when a profile is not reviewed for 6 months or the
source is failing; after 90 days without a successful harvest the site uses its own entry. Harvest state persists
between CI runs via actions/cache (`.harvest-state/`). Pilot: Media Suite, generated by `pipelines/profile/build_facility_profile.py` in the mediasuite-knowledge-base
repo (branch `facility-profile`); until that is pushed, harvest with
`--local media-suite=../../mediasuite-knowledge-base/profile/clariah-facility.json`.
Every facility has a detail page `/facilities/<id>/`; profiled facilities show components, collections, workflows,
assistant and MCP servers, and mirror the profile at `/facilities/<id>/profile.json`.

## CLARIAH MCP server (`mcp/`)

Read-only MCP server (no dependencies) that answers questions about CLARIAH from the published website API
(`/api/*.json`, `/llms.txt`); 10 tools (`about_clariah`, `search`, `get_details`, `find_facilities`, `list_events`,
`list_news`, `list_projects`, `list_funding_calls`, `list_people`, `list_publications`); `search` also covers
`documents`. Transports: stdio
(`src/stdio.js`), Streamable HTTP (`src/http.js`, via `src/node-server.js` or Cloudflare `src/worker.js`).
`cd mcp && npm test` runs the smoke test (needs Homebrew Node and network), `npm run test:unit` runs offline unit tests. Test host: Cloudflare Workers
(`cd mcp && npx wrangler deploy`, https://clariah-mcp.clariah-mcp.workers.dev/mcp); production is planned on SURF
Managed Kubernetes (MKS). The address is `site.mcpUrl` in `src/data/site.ts` (shown on `/ai/` and in `llms.txt`). Editing goes through Pages CMS (its own MCP),
never through this server. When JSON-LD fields change in `src/lib/jsonld.ts`, check `mcp/src/server.js` (normalise,
filters) and run the tests.
