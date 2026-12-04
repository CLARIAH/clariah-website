# CLARIAH-NL website data model

Status: v1, December 2026.

All structured content of the website lives in typed collections in this repository. The pages are generated from them,
and so are machine-readable exports for search engines, chatbots and an MCP server. Editors work in plain Markdown/YAML
files. The build checks every field and every cross-reference.

## Principles

1. **One source, many outputs.** Each fact is entered once, such as who hosts a facility or which project an event
   belongs to. Pages, JSON exports, JSON-LD and `llms.txt` are all generated from it.
2. **schema.org vocabulary.** Field names follow schema.org where possible, and every entity is published as schema.org
   JSON-LD. That is what search engines and language models understand, and it is what the NDE Dataset Register uses.
3. **Persistent identifiers instead of names.** ROR for organisations, ORCID for people, DOI for publications.
   Where they exist: RAiD for projects, Wikidata for anything else.
4. **Typed references.** Collections refer to each other by id (`reference()` in Astro). A typo or a missing entity breaks
   the build instead of silently producing a dead link.
5. **Simple for editors.** One file per entity, readable field names, a `_template` file in every folder.
6. **Public information only.** No internal planning detail (KPIs, budgets, deliverables) from task plans. Project and
   work-area texts are indicative.

## Entities and relations

```
                 ┌─────────────┐  host   ┌──────────────┐
                 │ facilities  │────────▶│ organisations│◀──── funder ─────┐
                 └─────┬───────┘         └──────▲───────┘                  │
            facilities │  ▲                     │ organisation             │
                       │  │ facilities          │                          │
 ┌──────────┐ themes ┌─▼──┴──────┐ parent  ┌────┴────┐ projects   ┌────────┴───┐
 │ themes   │◀───────│ projects  │◀────────│ people  │───────────▶│  funding   │
 └──────────┘        └─────▲─────┘         └─────────┘            └────────────┘
                           │ projects
              ┌────────────┼────────────┐
          ┌───┴───┐   ┌────┴───┐   ┌────┴────┐
          │ news  │   │ events │   │ fellows │
          └───────┘   └────────┘   └─────────┘
 publications: generated list (OpenAlex + Zotero), linked to people via ORCID later
```

## Collections

Paths are relative to `src/content/`. Each entry's id is its file name, for example `organisations/kb.yaml` → `kb`.

### organisations (`organisations/*.yaml`) → schema.org `Organization` / `ResearchOrganization` / `FundingAgency`

| Field | Type | schema.org | Notes |
|---|---|---|---|
| `name` | string | `name` | |
| `short` | string? | `alternateName` | e.g. "KB", "IISG" |
| `ror` | url? | `identifier` (ROR) | https://ror.org/… |
| `url` | url | `url` | |
| `logo` | path? | `logo` | `/images/partners/…` |
| `kind` | enum | `@type` | `university`, `research-institute`, `heritage`, `infrastructure`, `funder`, `network`, `company` |
| `partner` | boolean | `memberOf` CLARIAH-NL | shown on the Partners page |
| `country` | string | `address.addressCountry` | default `NL` |

### people (`people/*.md`) → `Person`

| Field | Type | schema.org | Notes |
|---|---|---|---|
| `name` | string | `name` | including titles, as displayed |
| `role` | string | `jobTitle` (CLARIAH role) | plain language |
| `group` | enum | — | `supervisory-board`, `management-board`, `european-coordination`, `coordination-team`, `former` |
| `organisation` | ref → organisations | `affiliation` | |
| `position` | string? | `hasOccupation` | job at the home organisation |
| `represents` | string? | — | Supervisory Board seat |
| `email` | email? | `email` | only if already public |
| `orcid` | url? | `identifier` / `sameAs` | |
| `photo` | path? | `image` | |
| `projects` | ref[] → projects | `memberOf` | |
| `order`, `period` | | | display order, period for former members |
| body | Markdown | `description` | 1–3 plain sentences, no acronyms |

### projects (`projects/*.md`) → `ResearchProject`

Programmes (SSHOC-NL, Macroscope, PDI-SSH) and individual projects (for example the PDI-SSH projects) share one
collection. `parent` links a project to its programme.

| Field | Type | schema.org | Notes |
|---|---|---|---|
| `title` | string | `name` | |
| `acronym` | string? | `alternateName` | |
| `kind` | enum | — | `programme`, `project` |
| `parent` | ref → projects? | `parentOrganization` | |
| `summary` | string | `description` | one sentence |
| `funder` | ref → organisations | `funder` | |
| `scheme` | string? | `funding.name` | e.g. "NWO Large-scale Research Infrastructure", "PDI-SSH" |
| `start`, `end` | year | `foundingDate`, `dissolutionDate` | |
| `status` | enum | — | `active`, `completed` |
| `with` | ref[] → organisations | `member` | co-leading infrastructures, e.g. ODISSEI |
| `partners` | ref[] → organisations | `member` | |
| `themes` | ref[] → themes | `knowsAbout` | |
| `facilities` | ref[] → facilities | `owns` / `makesOffer` | facilities the project builds or funds |
| `contacts` | ref[] → people | `contactPoint` | |
| `website` | url? | `url` | external site, if any |
| `raid`, `grant_id` | string? | `identifier` | RAiD, NWO file number |
| body | Markdown | `description` | Framing for joint projects: **"CLARIAH in …"**, i.e. what CLARIAH contributes. Indicative only. |

### themes (`themes/*.md`) → `DefinedTerm`

Work areas that cut across projects, derived from the SSH-RI tasks (e.g. *Secure analysis*, *Media and heritage data*,
*Text and speech analysis*). They let visitors enter through a topic instead of a project.

| Field | Type | Notes |
|---|---|---|
| `title`, `summary` | string | |
| `order` | number | |
| `facilities` | ref[] → facilities | |
| body | Markdown | indicative description |

Projects point to themes (`projects.themes`). A theme page lists the projects that point to it.

### facilities (`facilities/*.md`) → `Service` / `SoftwareApplication` / `Dataset` / `WebSite`

| Field | Type | schema.org | Notes |
|---|---|---|---|
| `name` | string | `name` | |
| `type` | enum | `@type` | `service`, `software`, `dataset`, `catalogue` |
| `category` | enum | — | `thematic`, `generic`, `discovery` |
| `hosts` | ref[] → organisations | `provider` | |
| `domain` | string? | `audience` / `about` | e.g. "Media and audiovisual research" |
| `summary` | string | `description` | one sentence |
| `can_do` | string[] | `featureList` | what researchers can do |
| `url` | url | `url` | |
| `logo` | path? | `logo` | |
| `order` | number | | |

Projects refer to facilities (`projects.facilities`), and the facility page lists those projects.

### news (`news/*.md`) → `NewsArticle`

Existing fields, plus `projects: ref[] → projects` (shown as labels; filterable) and `tags: string[]`.

### events (`events/*.md`) → `Event`

Existing fields, plus `projects: ref[] → projects`, and `organiser_org: ref → organisations` for partner events.

### fellows (`fellows/*.md`) → `Person` + `ResearchProject`

Existing fields, plus `organisation: ref → organisations` and `orcid`.

### funding (`funding/*.md`) → `Grant`

Existing fields, plus `funder_org: ref → organisations` (where the funder is in the organisations collection).

### publications (`src/data/publications.json`, generated) → `ScholarlyArticle`

Generated by `scripts/harvest_publications.py` (OpenAlex) and merged in the browser with Zotero groups. Fields: `title`,
`authors`, `year`, `doi`, `url`, `venue`, `type`. A later version can link authors to `people` via ORCID.

## Machine-readable outputs (generated at build time)

| URL | Content |
|---|---|
| `/api/index.json` | list of all endpoints, with counts and build date |
| `/api/{organisations,people,projects,themes,facilities,events,news,funding,publications}.json` | each collection as schema.org JSON-LD (`@graph`), references resolved to `@id` URLs |
| `/llms.txt` | short Markdown overview of CLARIAH-NL with links to the main pages and the API ([llmstxt.org](https://llmstxt.org) convention) |
| `/llms-full.txt` | all entities as plain text, for a chatbot or retrieval index |
| JSON-LD in every page `<head>` | the entity shown on that page (and `Organization` for CLARIAH-NL on every page) |

Every entity gets a stable `@id`: `<site>/<section>/<id>/`. For organisations and people without a page on this site
(`#org-<id>`, `#person-<id>`), the ROR or ORCID URL goes in `sameAs`.

## Chatbot and MCP (later)

Both read the generated JSON. An MCP server can then offer tools such as `search_facilities(query)`,
`get_project(id)`, `list_events(from, to, project?)`, `find_person(name|role)`, `search_publications(query)` and
`open_funding_calls(kind?)`. Both need a small server or serverless function, since GitHub Pages only serves static files.
The data model does not need to change for this.

## Mappings for later exchange

- **CERIF / Pure / NARCIS**: organisations ↔ OrgUnit, people ↔ Person, projects ↔ Project, funding ↔ Funding,
  publications ↔ ResultPublication.
- **SSH Open Marketplace**: facilities ↔ tool-or-service.
- **DCAT-AP / NDE Dataset Register**: facilities of type `dataset` or `catalogue` ↔ `dcat:Dataset` / `dcat:Catalog`.
