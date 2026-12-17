# Changelog

Versions of the CLARIAH-NL website (this repository together with the CLARIAH registry). The version is in
`package.json` and shown at the bottom of every page; the Dutch documents in `docs/nl/` (manual, publications, data
model) carry the same version number. Version 1.0.0 will be the launch on clariah.nl.

Numbering ([semantic versioning](https://semver.org)): a new **minor** version (0.**7**.0) for a set of new features
or a change in how editors work; a **patch** (0.6.**1**) for fixes and small improvements. Content edited in Pages
CMS (news, events, publications, …) does not change the version; the commit shown next to the version identifies
the exact build.


## v0.16.1 (17 December 2026)

- **Organisation:** European Coordination shows the CLARIN and DARIAH logos, with links to clarin.eu, dariah.eu and
  CLARIN-NL (clarin.nl). The logos are in the registry (organisation field *Logo*).
- **Zenodo:** new records from the CLARIAH community get the "cite all versions" (concept) DOI, which always resolves
  to the latest version; the same rule applies to the DOI field of Key documents. The Capabilities Reference is
  published (Key documents: current).
- **News:** the Early Career Board call now has the full text and the application form from the old site.

## v0.16.0 (14 December 2026)

Feedback from the coordination team:

- **Menu:** *Learn* is a menu of its own (Education & training, Summer School, Teaching materials, Workshops);
  *Data, Tools & Learn* becomes *Data & Tools*; *All projects* becomes *Overview*; *Fellows & Funding* becomes
  *Fellowships & Funding*.
- **Event programmes:** new field *Programme* (Pages CMS) for a schedule with parts of the day, parallel sessions,
  speakers, abstracts and outlines; shown as a schedule with sessions that open on click, and as `subEvent` in JSON-LD.
  The programme of the Community Event (3 December 2026) is converted.
- **Summer School:** the page shows the next edition itself (title, dates, location, registration or when it opens,
  programme), so no extra step to the event page; the event page links back.
- **Education & training:** new introduction (training for researchers too), *Fellowships* instead of *Teaching
  Fellowships*, and a *Workshops* paragraph instead of *For lecturers*.
- **Calmer pages:** the sidebar with events and news only on the home page; *Stay informed* in the footer
  ("newsletter and LinkedIn"); *Get involved* removed from the home page; roles on the Organisation page no longer in
  link colour.
- Restored hyphens lost in the move from the old site ("CLARIAH-NL").

## v0.15.0 (13 December 2026)

- **Old addresses keep working:** every address of the old clariah.nl (from its sitemap) forwards to the matching new
  page, including old `?page_id=` and `?p=` links and old category, tag and location pages. Table:
  `src/data/redirects.ts`.
- **Short links** for flyers and slides: `/summer-school/` (also `/summerschool/`) and `/edu/` (also `/education/`).

## v0.14.0 (13 December 2026)

- **Accessibility:** every page checked with axe-core against WCAG 2.2 AA, at desktop and mobile width
  (`npm run a11y`, `scripts/check-a11y.mjs`); now zero violations. Fixes: contrast of small accent-coloured text
  (sidebar dates, labels; new colour `--accent-text`), spacing of the CLARIN centre links, the labs map as a group of
  links, and a leftover empty video link in the AuChAnn news item. *About this website* has an accessibility section.
- **Licences:** code under MIT (`LICENSE`), texts and data under CC BY 4.0 (`LICENSE-CONTENT`), except logos, photos and
  images; the same in the CLARIAH registry.
- *About this website*: more precise wording of how AI was used; the introduction line removed.

## v0.13.0 (13 December 2026)

- **About this website** (`/about/website/`, linked in the footer): how the website is made and how generative AI
  (Claude, Gemini) was used, with human responsibility for the content, in line with the transparency principle of
  the Netherlands Code of Conduct for Research Integrity. Same disclosure as a *Use of AI* section in the README of
  this repository and of the CLARIAH registry.

## v0.12.2 (13 December 2026)

- Code review fixes:
  - Profile harvester (`scripts/harvest_profiles.py`): parse registry YAML front matter with PyYAML (`yaml.safe_load`) instead of regexes so multi-line lists and scalars work reliably; install `pyyaml` in the deploy workflow.
  - Publications: avoid rendering empty `<a href="">` links when a publication has neither a DOI nor a URL; validate `http(s)://` URLs from Zotero; read `ZCITES`/`ZSKIP` fresh against cached raw Zotero items; normalise `"Last, First"` author strings in `scripts/harvest_publications.py` and existing records; guard `publicationLd()` against trailing `et al.` and missing `checked_by`; index `by_openalex` and fold diacritics in `title_key()`.
  - Fix broken `#sshoc-nl` link on `/fellows/` (now points to `/projects/sshoc-nl/`), relative URL handling in `funding.astro`, `newsletter.astro` and `jsonld.ts`, `1 day` singularisation, `.ics` backslash/newline escaping, mobile menu `Escape`/outside-click closing and exact `aria-current="page"` in `Header.astro`, focus outline contrast on `/newsletter/`, `.orcid` alignment on `/about/organisation/`, invalid profile wording on `/facilities/<id>/`, and include `labs` and `stories` in `llms-full.txt`.
  - MCP server (`mcp/`): add `labs` and `stories` collections, fix word-boundary project filtering and over-aggressive short stemming, deduplicate concurrent cache refreshes, validate/clamp tool arguments, cap Node HTTP request body size, return `-32600` for empty JSON-RPC batches, and add offline unit tests (`npm run test:unit`).

## v0.12.1 (11 December 2026)

- Key documents moved under About: `/about/documents/` (menu About → Key documents, after Strategic agenda). The
  *Documents* item under Data, Tools & Learn again points to the Documents section of the overview, which links to
  both Key documents and Zenodo.

## v0.12.0 (11 December 2026)

- **Key documents** (`/documents/`): the roadmaps and the requirements for CLARIAH software, services and
  infrastructure, with who they are for, version, status and links. First entries: Roadmap 2027–2032 (coming),
  Shared Development Roadmap 2022–2023, Software and Service Requirements, Infrastructure Requirements and Software
  Metadata Requirements. The documents themselves stay on GitHub or Zenodo.
- New collection `documents` (Pages CMS: *Key documents*), in JSON-LD as `DigitalDocument`, in `/api/documents.json`,
  `llms.txt`, `llms-full.txt` and the MCP server's search.
- Menu item *Documents* is now *Key documents*; links from Strategic agenda, Core facilities and Data, Tools & Learn.

## v0.11.3 (11 December 2026)

- Menzo Windhouwer added under European Coordination as CLARIN Deputy National Coordinator.
- CLARIN centres: the two shared K-centres in which the Dutch Language Institute is a partner (CLARIN-ELEXIS for
  lexicography, LLMs4SSH for large language models). New option *Shared centre* (`distributed`) on CLARIN centres in
  Pages CMS.

## v0.11.2 (11 December 2026)

- *With thanks* on the Organisation page shows the period of former members (registry field `period`), e.g.
  "Jan Odijk (Board Member, 2009–2024)".

## v0.11.1 (10 December 2026)

- The CLARIN centres block moved from the Organisation page to *Finding data and tools* on the Core facilities page
  (`/facilities/#clarin-centres`), next to the CLARIN Virtual Language Observatory; European Coordination now links
  there.

## v0.11.0 (10 December 2026)

- **CLARIN centres in the Netherlands** on the Organisation page (under European Coordination): three B-centres, three
  C-centres and two knowledge centres, linking to the CLARIN Centre Registry. New registry field `clarin_centres` on
  organisations (Pages CMS: *CLARIN centres*), published in JSON-LD as a role in CLARIN ERIC.

## v0.10.1 (10 December 2026)

- Links to ineo.tools in news and events now point to the CLARIAH Tool Store or to *Finding data and tools*
  (`/facilities/#discovery`, a new anchor). The old address `/ineo/` forwards there.

## v0.10.0 (10 December 2026)

- **Visitor statistics** with GoatCounter, without cookies or personal data, only on clariah.nl (the preview is not
  counted). Besides page views it counts clicks to other websites, such as the facilities, and downloads of
  documents. The script is served from the site itself. The privacy page explains what is counted.

## v0.9.5 (9 December 2026)

- New CLARIAH-NL logo in the header (`public/images/brand/clariah-nl-logo.png`, transparent); the separate "NL"
  next to the old logo is gone.

## v0.9.4 (9 December 2026)

- Every publication in `/api/publications.json` has an `@id`: the DOI, else the URL, else an id on the publications
  page. One output had neither, which made the MCP tool `get_details` fail.

## v0.9.3 (9 December 2026)

- The website and the registry moved to the CLARIAH GitHub organisation (`CLARIAH/clariah-website`,
  `CLARIAH/clariah-registry`); the preview is now at https://clariah.github.io/clariah-website/. Links to the source
  code, the workflows and the MCP server point to the new location.

## v0.9.2 (8 December 2026)

- Publications: a search that only proposes candidates (such as a facility named somewhere in the full text) no
  longer attaches its facility label; four wrong Nederlab labels removed.

## v0.9.1 (8 December 2026)

- Citations per year: the chart explains that it counts citations received in a year, and a click on a year lists
  which publications were cited then, most cited first (`/publications/?cited=2026`).

## v0.9.0 (8 December 2026)

- **Publications and other outputs**: presentations, posters, teaching material, software and other outputs are
  listed under their own tab, so they no longer count as publications. The type can be corrected in Pages CMS
  (*Type of output*) and sets the schema.org type in the open data.
- **Zenodo**: the CLARIAH community on Zenodo is read directly; its records count as checked.
- Zotero items that are not CLARIAH outputs can be excluded (one book from 2002 had nearly doubled the citation
  total).
- Documentation: where publications already live, and what CLARIAH asks of partners.

## v0.8.0 (8 December 2026)

- **Citations**: how often each publication is cited, from OpenAlex, also for the Zotero items with a DOI. Shown per
  publication (*Cited N×*, linking to the citing works), as a total for the current filters, as a chart of citations
  per year, and on facility pages; open data at `/api/publication-citations.json`. A weekly snapshot keeps the
  growth over time.

## v0.7.0 (7 December 2026)

- **Publish website** button in the registry's Pages CMS: editors make several changes to people, organisations,
  projects, facilities or labs and then put them online in one go (a few minutes), instead of waiting for the nightly
  build. The registry is validated first.

## v0.6.0 (6 December 2026)

- **Labs near you**: digital humanities labs and centres at universities and institutes, on a map of the
  Netherlands (new registry collection `labs`).
- **Stories**: interviews and portraits from the community (working with or building the infrastructure), with
  click-to-load video; on the homepage as soon as there is one.
- **Events**: optional photos after the event.
- **Strategic agenda**: the values and principles of the Roadmap 2027–2032; project sections moved to Projects.
- **Documentation**: Dutch manual, publications and data model documents in `docs/nl/`, built to PDF and Word on
  every deploy; the manual also as a web page (`/handleiding/`).
- Version number in the footer, the documents and `/api/index.json`.

## v0.5.0 (6 December 2026)

- **Publications**: two kinds (about the infrastructure, research enabled by it); one file per publication, checked
  in Pages CMS (*Checked* / *Not yet checked*); facility publication lists (CLARIAH Publication List v0.1, Media Suite
  pilot); searches in OpenAlex, OpenAIRE, Semantic Scholar and CORE as data, with provenance per publication; nightly
  harvest and a *Harvest now* button.
- Grant DOIs for projects (SSHOC-NL, Macroscope); publications page and facility pages show the grants and the
  publications.

## v0.4.0 (5 December 2026)

- **CLARIAH MCP server** (read-only) and the page *In your AI assistant*; test deployment on Cloudflare Workers.
- Menu *Data, Tools & Learn*; Roadmap theme icons, audience icons, project logos.

## v0.3.0 (5 December 2026)

- Master data moved to the separate **CLARIAH registry** repository; preview mode (noindex, preview bar).
- **Pages CMS** for editors; structured person names, no personal e-mail addresses.
- Events: audience label (public, by invitation, internal).

## v0.2.0 (4 December 2026)

- **Structured data model**: organisations, people, projects, work areas and core facilities as collections,
  schema.org JSON-LD, `/api/` and `llms.txt`.
- **CLARIAH Facility Profile** v0.1 specification, with the Media Suite as pilot.

## v0.1.0 (4 December 2026)

- New CLARIAH-NL website in Astro, migrated from the WordPress site clariah.nl: news, events, funding calls,
  publications, fellows, about pages.
