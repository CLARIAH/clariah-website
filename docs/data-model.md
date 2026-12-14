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
              ┌────────────┼────────────┬────────────┐
          ┌───┴───┐   ┌────┴───┐   ┌────┴────┐  ┌────┴────┐
          │ news  │   │ events │   │ fellows │  │ stories │──── facilities
          └───────┘   └────────┘   └─────────┘  └─────────┘
 labs: local nodes (DH labs and centres) → hosts (organisations), facilities they work with
 publications: one file per publication (harvested, checked in Pages CMS) → facilities (mentions);
               linked to people via ORCID later
```

## Collections

Each entry's id is its file name, for example `organisations/kb.md` → `kb`. A reference may also be written as the file path
(`data/organisations/kb.md`, as the Pages CMS editor stores it); it is reduced to the id. Empty values (`''`) count as
not filled in.

**Where the data lives.** Master data about CLARIAH — `organisations`, `people`, `projects`, `themes`, `facilities`,
`labs` —
is kept in the separate **CLARIAH registry** repository (`data/<collection>/`, with JSON Schemas and a validation
check), so it outlives any particular website and can be read by other consumers (MCP server, assistant). Website
content — `news`, `events`, `stories`, `fellows`, `funding`, `documents`, `publications` — stays in `src/content/` of the website. The registry schemas are
generated from `src/content.config.ts` (`npm run registry:schemas`), so each field has one definition.

### organisations (`organisations/*.md`, front matter only) → schema.org `Organization` / `ResearchOrganization` / `FundingAgency`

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
| `clarin_centres` | `{type: B\|C\|K, name?, registry, distributed?}[]` | `memberOf` `OrganizationRole` (`roleName` "CLARIN B-centre…", `memberOf` CLARIN ERIC, `url` = Centre Registry page) | CLARIN centres at the organisation, as in the [CLARIN Centre Registry](https://centres.clarin.eu); `name` only when it differs from the organisation; `distributed: true` for a shared centre run with partners abroad, in which the organisation takes part (roleName "… (partner in a shared centre)"). Shown on `/facilities/#clarin-centres` (Finding data and tools) |

### people (`people/*.md`) → `Person`

| Field | Type | schema.org | Notes |
|---|---|---|---|
| `honorific_prefix` | string? | `honorificPrefix` | e.g. "Prof. dr." |
| `given_name` | string | `givenName` | |
| `family_name` | string | `familyName` | including particles ("van der Deure"); `name` = given + family |
| `role` | string | `jobTitle` (CLARIAH role) | plain language |
| `group` | enum | — | `supervisory-board`, `management-board`, `european-coordination`, `coordination-team`, `former` |
| `organisation` | ref → organisations | `affiliation` | |
| `position` | string? | `hasOccupation` | job at the home organisation |
| `represents` | string? | — | Supervisory Board seat |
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
| `lead` | ref → organisations? | `member` (OrganizationRole "Consortium lead") | |
| `clariah_lead` | ref → people? | `member` (OrganizationRole "Co-PI on behalf of CLARIAH") | SSHOC-NL: Richard Zijdeman; Macroscope: Susan Aasman |
| `with` | ref[] → organisations | `member` | co-leading infrastructures, e.g. ODISSEI |
| `partners` | ref[] → organisations | `member` | |
| `themes` | ref[] → themes | `knowsAbout` | |
| `facilities` | ref[] → facilities | `owns` / `makesOffer` | facilities the project builds or funds |
| `contacts` | ref[] → people | `contactPoint` | |
| `website` | url? | `url` | external site, if any |
| `raid`, `grant_id` | string? | `identifier` | RAiD, NWO file number (award number) |
| `grant_doi` | string? | `funding` Grant `@id` (`https://doi.org/…`) | Crossref grant DOI: the persistent id of the grant itself; resolves to the funder's project page |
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
| `kind` | enum | `@type` + `additionalType` | `research-environment` (SoftwareApplication + `clariah:ResearchEnvironment`), `infrastructure-service` (WebAPI + `clariah:InfrastructureService`), `repository` / `catalogue` (DataCatalog), `dataset` (Dataset) |
| `activities` | enum[] | `keywords` (DefinedTerm, TaDiRaH URI) | TaDiRaH top concepts: capturing, creating, enriching, analyzing, interpreting, storing, disseminating. Drives the "What do you want to do?" filter |
| `access` | enum? | `conditionsOfAccess`, `usageInfo` (EU access-right URI) | `open`, `login`, `restricted` (DCAT-AP access-right vocabulary) |
| `same_as` | url[] | `sameAs` | the *same* facility elsewhere, e.g. its knowledge base URI (`ms:MediaSuite`) |
| `profile` | url? | `subjectOf` (mirror) | the facility's own CLARIAH Facility Profile (`docs/facility-profile/`); authoritative for description, features, access, components, collections, workflows |
| `software` | url[] | `isBasedOn` | the software the facility runs on, as registered in tools.clariah.nl (codemeta, harvested from source repositories). A facility is a service, not the source code, so this is not `sameAs` |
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
`programme`: list of `{section?, section_note?, time, kind (plenary · parallel · demo · break · other), label?, title,
location?, moderator?, speakers: {name, affiliation?, talk?}[], text?, outline: string[]}` → `subEvent` (`Event` with
`startDate`/`endDate` from the time, `performer` = speakers; breaks are left out). Shown as a schedule
(`src/components/Programme.astro`); consecutive items with the same time are parallel sessions.

### fellows (`fellows/*.md`) → `Person` + `ResearchProject`

Existing fields, plus `organisation: ref → organisations` and `orcid`.

### labs (`labs/*.md`, registry) → `ResearchOrganization`

Labs, DH centres, data competence centres and research software teams where researchers find support close by
(Roadmap theme B2, "a connected network of local nodes"). Not core facilities: no SLA, part of a faculty or institute.

| Field | Type | schema.org | Notes |
|---|---|---|---|
| `name`, `short` | string | `name`, `alternateName` | |
| `kind` | `lab` · `centre` · `dcc` · `rse-team` | `additionalType` | |
| `hosts` | ref[] → organisations | `parentOrganization` | |
| `city`, `lat`, `lon` | string, number | `location` (`PostalAddress`, `GeoCoordinates`) | map on `/labs/` |
| `summary`, `can_do` | string, string[] | `description`, `knowsAbout` | |
| `offers` | `advice` · `software` · `training` · `data` · `digitisation` · `compute` · `community` | `makesOffer` | |
| `facilities` | ref[] → facilities | `mentions` | shown as "Help nearby" on the facility page |
| `url`, `contact_url` | URL | `url` | contact page, never a personal e-mail |
| lifecycle | | | as for facilities |

### stories (`stories/*.md`) → `Article`

Interviews and portraits from the community. `perspective`: `using` (works with the infrastructure) or `building`
(builds or coordinates it) → `genre`; `format`: interview · portrait · video; `person`, `person_role` → `about`
(`Person`); `video` (YouTube/Vimeo) → `video` (`VideoObject`), loaded only on click; `facilities` → `mentions`;
`projects` → `about`.

### events: photos afterwards

`photos`: list of `{ image, alt, caption }`, shown under the event and added to its `image` in JSON-LD. Only photos of
people who agreed to publication.

### funding (`funding/*.md`) → `Grant`

Existing fields, plus `funder_org: ref → organisations` (where the funder is in the organisations collection).

### documents (`documents/*.md`) → `DigitalDocument`

Key documents (roadmaps, requirements) on `/about/documents/`. The files stay where they are maintained (GitHub, Zenodo);
an entry describes and links them.

| Field | Type | schema.org | Notes |
|---|---|---|---|
| `title` | string | `name` | |
| `kind` | `strategy` · `requirements` | `genre` | section on the page |
| `audience` | string? | `audience.audienceType` | e.g. "Software developers" |
| `summary` | string | `description` | |
| `version` | string? | `version` | e.g. "1.0.1 (concept)" |
| `date` | date? | `datePublished` | shown as month and year |
| `status` | `coming` · `current` · `superseded` | `creativeWorkStatus` (`Incomplete` · `Published` · `Obsolete`) | |
| `note` | string? | `abstract` | e.g. which document succeeds it |
| `url` | string? | `url` | where to read it online; root-relative for a page on this site |
| `pdf` | string? | `encoding` `MediaObject` (`application/pdf`) | |
| `doi` | string? | `sameAs` (`https://doi.org/…`) | for a fixed version, preferably on Zenodo |
| `order` | number | — | |

### publications (`src/content/publications/*.md`, one file each) → `ScholarlyArticle`

Written by `scripts/harvest_publications.py`, checked in Pages CMS; see `docs/publications/README.md`. Merged in the
browser with Zotero groups. Fields: `title`, `authors`, `year`, `doi`, `url`, `venue`, `type`, `openalex`,
`status` (`unchecked` · `candidate` · `verified` · `rejected`; only the first and third are shown), `category`
(`about` · `enabled` → `genre`), `facilities` (→ `mentions`), `checked`, `checked_by` (→ `review`: a schema.org
`Review` of its relevance to CLARIAH), `note`, `found_by` (search ids, `list:<facility>`), `first_found`,
`harvest_status` (hidden). A later version can link authors to `people` via ORCID.

`type` (Pages CMS *Type of output*) decides whether a record is a publication or an other output (presentation,
teaching material, software, …) and sets its schema.org `@type`; the list is `outputTypes` in `src/lib/jsonld.ts`.
Sources besides facility lists, searches and Zotero: the CLARIAH community on Zenodo
(`src/data/publication-zenodo-communities.json`; records count as verified).

Citations are not stored in the publication files (they change every night): `src/data/publication-citations.json`
(per file: OpenAlex id, `cited_by`, `by_year`; Zotero items by DOI) and a weekly snapshot in
`src/data/publication-citations-history.csv`, both written by the harvester; published as
`/api/publication-citations.json`. In JSON-LD, the OpenAlex work is `sameAs`.

### Lifecycle and provenance (projects, themes, facilities)

These fields follow the content framework of the Media Suite knowledge base:

| Field | Values | Published as | Notes |
|---|---|---|---|
| `status` | `draft`, `active`, `deprecated`, `retired` | only `active` and `deprecated` are shown | |
| `last_reviewed` | date | `dateModified` | lets a chatbot weigh freshness and flag stale answers |
| `sources` | string[] | not published | internal provenance, such as "SSHOC-NL application (2021)" |

## Identifiers

- `@id` always uses the stable base **`https://clariah.nl/`**, wherever the site is hosted (now GitHub Pages).
  `url` and `mainEntityOfPage` point to where the page currently lives. Identifiers therefore do not change when the
  site moves, which matters once a chatbot, MCP server or knowledge graph stores them. A later step can register
  a `w3id.org/clariah/` namespace that redirects to these pages. This matches the persistent-identifier plan of the
  Media Suite knowledge base, and the two should share one namespace.
- External identifiers go in `sameAs` / `identifier`: ROR, ORCID, DOI, NWO grant numbers, knowledge base URIs.

## Alignment with the Media Suite knowledge base

The [mediasuite-knowledge-base](https://github.com/roelandordelman/mediasuite-knowledge-base) models the Media Suite
for the *Ask Media Suite* chatbot (RAG plus a SPARQL knowledge graph). This model is designed as the **CLARIAH-level
layer above it**, so that the two can merge (its roadmap, Phase 7, "Expansion to CLARIAH"):

| Media Suite knowledge base | This website | Relation |
|---|---|---|
| `clariah:ResearchEnvironment` (e.g. `ms:MediaSuite`) | facility with `kind: research-environment` | same class (`additionalType`) and `sameAs` to the knowledge base URI |
| `clariah:InfrastructureService` (e.g. ASR) | facility with `kind: infrastructure-service` | same class |
| `clariah:ComponentTool` (Search Tool, Annotation Tool…) | not modelled | too fine-grained for the website; stays in the environment's own knowledge base, linked via `sameAs` on the environment |
| `clariah:Workflow` (`schema:HowTo`) | not yet | candidate collection `workflows` for cross-facility workflows such as Media Suite → SANE → Zenodo |
| `dcat:Dataset` collections with EU access rights | `access` on facilities | same access-right vocabulary |
| `tadirah:` activities via `clariah:researchActivity` | `activities` (TaDiRaH top concepts) | same vocabulary, at a coarser level |
| Tier 1 authored content, lifecycle `draft → active → deprecated → retired`, `last_reviewed` | `status`, `last_reviewed`, `sources` | same lifecycle |
| chunk field `entity_uri` | stable `@id` of every entity | chunks harvested from this site can point to these ids |

**Consequence for a CLARIAH chatbot:** instead of a separate bot for the website, the existing knowledge base pipeline
can ingest this site as a Tier 1/Tier 2 source, from `/api/*.json` (entities, for the knowledge graph) and
`/llms-full.txt` or the pages (text, for the vector index). One assistant then answers questions about both CLARIAH as a
whole and the Media Suite in detail.

## Machine-readable outputs (generated at build time)

| URL | Content |
|---|---|
| `/api/index.json` | list of all endpoints, with counts and build date |
| `/api/{organisations,people,projects,themes,facilities,events,news,funding,publications}.json` | each collection as schema.org JSON-LD (`@graph`), references resolved to `@id` URLs |
| `/llms.txt` | short Markdown overview of CLARIAH-NL with links to the main pages and the API ([llmstxt.org](https://llmstxt.org) convention) |
| `/llms-full.txt` | all entities as plain text, for a chatbot or retrieval index |
| JSON-LD in every page `<head>` | the entity shown on that page (and `Organization` for CLARIAH-NL on every page) |

Every entity gets a stable `@id` (see *Identifiers*). Organisations and people are identified by an anchor on the
page that lists them; the ROR or ORCID URL goes in `sameAs`.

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
