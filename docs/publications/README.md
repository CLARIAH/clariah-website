# CLARIAH publications — how the list is made, and the CLARIAH Publication List v0.1 (draft)

The Publications page shows two kinds of publications:

- **About the infrastructure** (`about`): publications about CLARIAH and its facilities: design, development,
  evaluation, teaching.
- **Research enabled by CLARIAH** (`enabled`): research that used a CLARIAH facility or was funded by a
  CLARIAH grant.

For impact, the second kind matters most. It is also the hardest to find, because a facility is mentioned
somewhere in the full text, not in the title. That is why facilities keep their own lists.

## Three sources, one register

| Source | Who | Where |
|---|---|---|
| **Facility lists** | each core facility, for its own facility | a *CLARIAH Publication List* at a stable URL (this spec) |
| **CLARIAH searches** | CLARIAH coordination | `src/data/publication-searches.yml` (Pages CMS: *Publications → Searches*) |
| **CLARIAH decisions** | CLARIAH coordination | `src/data/publication-decisions.yml` (Pages CMS: *Publications → Checked publications*) |

Researchers can also add their publications to a CLARIAH Zotero group; those are merged in the browser.

`scripts/harvest_publications.py` collects the three sources, removes duplicates (by DOI, then by title) and writes
`src/data/publications.json`. Every publication records **where it was found** (`found_by`: search ids and
`list:<facility>`) and **whether it was checked** (`status`). The page, `/api/publications.json` (schema.org
JSON-LD) and `/api/publication-sources.json` (the lists and searches as data) are built from that file.

### Status

| Status | Meaning | On the site |
|---|---|---|
| `verified` | checked by a facility (in its list) or by CLARIAH (in the register) | yes, labelled *Checked* |
| `rejected` | checked, does not belong here; kept so searches do not bring it back | no |
| `unchecked` | found by a search with `show: auto`, or listed as unchecked by a facility | yes, labelled *Not yet checked* |
| candidate | found only by a search with `show: review` | no; `scripts/candidates.json` |

Precedence: a CLARIAH decision always wins; otherwise a facility's `verified` wins; a facility's `rejected` removes
the link to that facility (the publication can still be shown if a CLARIAH search found it).

### Checking backwards, fixed once checked

Checked entries never change when searches run again. CLARIAH and the facilities work through earlier years and
record how far they are with `complete_through` (a year: everything up to and including it has been checked).
Recent publications stay open: searches add them as *not yet checked* until someone looks at them. During the
catch-up period, unchecked publications of every year stay visible with their label.

### Searches as data

Each search names its source (`openalex`, `openaire`, `semanticscholar`, `core`), where to look (`title_abstract`,
`fulltext`, `award` = grant number in the funding data, `any`), the terms, the default category, an optional
facility, and `show: auto | review`. The harvester turns this into the database's own query and keeps the API URL,
so anyone can repeat the search (the *Run* links under *How this list is made*). An OpenAlex search can instead
give a raw `filter`.

Grant searches use both the funding metadata (`awards.funder_award_id` in OpenAlex, `projectID` in OpenAIRE) and the
grant number in the full text; they find different publications.

## CLARIAH Publication List v0.1

A facility publishes one JSON file at a stable URL and points to it with `publications` in its registry entry
(Pages CMS: *Core facilities → Publication list URL*) or with `clariah:publications` in its
[Facility Profile](../facility-profile/README.md). JSON Schema: [`publication-list.schema.json`](publication-list.schema.json).

```json
{
  "spec": "clariah-publication-list/0.1",
  "facility": "https://clariah.nl/facilities/#media-suite",
  "maintainer": "CLARIAH Media Suite (Netherlands Institute for Sound & Vision)",
  "updated": "2026-12-06",
  "complete_through": 2023,
  "searches": [
    { "id": "OpenAlex:T1-high", "source": "OpenAlex", "query": "\"Media Suite\" CLARIAH" }
  ],
  "items": [
    {
      "title": "Computational cross-media research: tracing divergences between normative Dutch television …",
      "authors": "…",
      "year": 2024,
      "doi": "10.xxxx/…",
      "status": "verified",
      "category": "enabled",
      "checked": "2026-04-25",
      "found_by": ["OpenAlex:T1-high"]
    }
  ]
}
```

| Field | Required | Meaning |
|---|---|---|
| `spec` | yes | `clariah-publication-list/0.1` |
| `facility` | yes | the facility's CLARIAH id (URL) |
| `maintainer` | yes | who keeps the list (an organisation or service, not a person) |
| `updated` | yes | date the list was last generated |
| `complete_through` | no | all publications up to and including this year have been checked |
| `searches` | no | the searches the facility runs (provenance) |
| `items[].title`, `year` | yes | |
| `items[].doi` or `url` | one of them | DOI without `https://doi.org/` |
| `items[].authors` | no | display string |
| `items[].status` | yes | `verified`, `rejected` or `unchecked` |
| `items[].category` | no | `about` or `enabled` (default `enabled`) |
| `items[].checked` | for `verified`/`rejected` | date of the decision |
| `items[].found_by` | no | ids from `searches` |

**Rules for facilities.** List rejected publications too: that is how CLARIAH knows not to show them. List
`unchecked` only for high-confidence finds. Keep the URL stable; CLARIAH keeps the last good copy when it cannot
be reached. Maintaining the list is part of the information agreement in the facility's SLA, next to the Facility
Profile.

**Pilot.** The Media Suite (`mediasuite-publication-search`: `export_clariah.py`, run by the review tool). Until
its list is published at a URL, harvest it locally:

```bash
python3 scripts/harvest_publications.py --local media-suite=../../mediasuite-publication-search/clariah-publications.json
```

## Making facilities citable

Searching for a facility's name in full texts will always be an approximation (495 OpenAlex hits for "Media Suite",
many about other media suites). Exact counting needs a persistent identifier that researchers cite. Options, from
quick to thorough:

1. **A citable publication about the facility** (a tool or data paper) as the recommended citation. Easy, and
   OpenAlex counts citations to it (`cites:` filter). The Media Suite has candidates on Zenodo.
2. **Software DOI**: GitHub–Zenodo integration gives a concept DOI for all versions; add a `CITATION.cff` so GitHub
   shows *Cite this repository*. Fits facilities with open source code.
3. **Service DOI (DataCite)**: DataCite has the resource type `Service`, used e.g. for national service catalogues.
   A facility (or CLARIAH on its behalf, via a DataCite member such as DANS or 4TU) registers one DOI per facility,
   with the host as publisher. Best fit for a facility as such.
4. **re3data DOI** for data repositories: Sound & Vision, Huygens ING and the DANS Data Stations already have one.
5. **RRID** (Research Resource Identifier, `RRID:SCR_…`): the life-sciences standard for tools and core facilities,
   cited in methods sections; little used in SSH so far.

Whatever is chosen: show *How to cite* on the facility page, put the identifier in the Facility Profile
(`citation`), and add a `cites` search for it. CLARIAH-PLUS, SSHOC-NL and the Macroscope already have Crossref grant
DOIs (10.61686/…), recorded as `grant_doi` on the project.
