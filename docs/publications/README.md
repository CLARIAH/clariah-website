# CLARIAH publications — how the list is made, and the CLARIAH Publication List v0.1 (draft)

The Publications page shows two kinds of publications:

- **About the infrastructure** (`about`): publications about CLARIAH and its facilities: design, development,
  evaluation, teaching.
- **Research enabled by CLARIAH** (`enabled`): research that used a CLARIAH facility or was funded by a
  CLARIAH grant.

For impact, the second kind matters most. It is also the hardest to find, because a facility is mentioned
somewhere in the full text, not in the title. That is why facilities keep their own lists.

Presentations, posters, teaching material, software and other outputs are listed separately (see *Types of
output*), so they do not inflate the number of publications.

## Where publications already live

A separate CLARIAH register, in which researchers enter their publications once more, is not needed. Publications
are already recorded: by universities in their research information systems (such as Pure), by publishers at
Crossref, and from there in open databases such as OpenAIRE and OpenAlex. Double entry also does not last: the
CLARIAH-PLUS Zotero group was kept up while a work package looked after it, and stopped when the project ended.

What CLARIAH needs to know is not *that* a publication exists but *that CLARIAH made it possible*. That link has to
be in the publication itself, so it can be found automatically. Each kind of output already has a home:

| Kind of output | Where it already lives | How CLARIAH finds it |
|---|---|---|
| Scholarly publications | Pure and other university systems; via Crossref and OpenAIRE in OpenAlex | searches on the grant number in the funding data, and on CLARIAH or the facility in the text |
| Research that used a facility | the facility knows its users | the facility's publication list |
| Outputs without a publisher: reports, presentations, posters, teaching material, software | **Zenodo**, in the CLARIAH community | the community is read directly; everything in it belongs to CLARIAH by definition |

So partners and researchers are asked for three things, not for a new register:

1. **Acknowledge properly**: the grant number in the funding information when submitting (so it reaches Crossref
   and OpenAIRE), and the facility's recommended citation. The searches then find it. A publication linked in Pure
   to the CLARIAH project with its NWO grant number may also carry that link to OpenAIRE; this differs per
   university.
2. **Put outputs without a publisher on Zenodo**, in the CLARIAH community, where they get a DOI and become
   findable and citable.
3. **Facilities keep their own list**, as the Media Suite does.

Existing Zotero groups are still read, and remain welcome for groups that like them, but they are not something
partners are asked to maintain.

## Facility lists, searches, and one file per publication

| What | Who | Where |
|---|---|---|
| **Facility lists** | each core facility, for its own facility | a *CLARIAH Publication List* at a stable URL (this spec) |
| **CLARIAH searches** | CLARIAH coordination | `src/data/publication-searches.yml` (Pages CMS: *Publications → Search settings*) |
| **Zenodo community** | anyone sharing an output without a publisher; a CLARIAH curator accepts it | <https://zenodo.org/communities/clariah>, listed in `src/data/publication-zenodo-communities.json` |
| **The publications** | CLARIAH coordination checks them | `src/content/publications/*.md`, one file each (Pages CMS: *Publications → All publications*) |

Researchers can also add their publications to a CLARIAH Zotero group; those are merged in the browser. The groups
are listed in `src/data/publication-zotero-groups.json` (read by the page and by the harvester). Items that are not
CLARIAH outputs, such as literature a group collected, are left out with `exclude: [{doi, reason}]`.

Records from the Zenodo community count as **verified** (`checked_by`: the community name; `found_by:
zenodo:<community>`): a curator accepted them. Zenodo's resource type is taken over when the existing type is empty
or generic (`other`, `article`, `publication`), since Zenodo publishes the record. New Zenodo records get the
**concept DOI** ("cite all versions", always resolves to the latest version), not the DOI of one version.

### Types of output

`type` (Pages CMS: *Type of output*) decides the tab a record is listed under. **Publications**: `article`,
`conference-paper`, `book`, `book-chapter`, `dissertation`, `preprint`, `report`, `review`, `publication`, and an
empty type (facility lists often give none). **Other outputs**: `presentation`, `poster`, `lesson` (teaching
material), `software`, `dataset`, `video`, `audio`, `image`, `blog`, `webpage`, `media`, `event`, `proposal`,
`other`. Types come from OpenAlex, OpenAIRE and Zenodo (mapped in `ZENODO_TYPES` in the harvester), and Zotero item
types are mapped on the page. The list with labels and schema.org types is `outputTypes` in `src/lib/jsonld.ts`; in
`/api/publications.json` the type sets `@type` (`ScholarlyArticle`, `Report`, `PresentationDigitalDocument`,
`LearningResource`, …). The page has two tabs (`?output=other` for the second); counts, chart and citations follow
the tab. Facility pages give both numbers.

`scripts/harvest_publications.py` runs every night (`.github/workflows/harvest-publications.yml`, 02:30 UTC) and from
the **Harvest now** button in Pages CMS. It reads the facility lists and runs the searches, removes duplicates (by
DOI, OpenAlex id, then title), creates a file for every new find and updates existing files (metadata gaps,
`found_by`, facilities). It then commits and starts the deploy. Every file records **where it was found**
(`found_by`: search ids and `list:<facility>`) and **whether it was checked** (`status`).

The website reads the files directly, so a check made in Pages CMS is on the site after the normal rebuild (a few
minutes), without harvesting again. `/api/publications.json` (schema.org JSON-LD) and
`/api/publication-sources.json` (lists and searches as data, written by the harvester to
`src/data/publication-sources.json`) are built from the same files.

### Status

| Status | Meaning | On the site |
|---|---|---|
| `verified` | checked by a facility (in its list) or by the CLARIAH team (in Pages CMS) | yes, labelled *Checked* |
| `rejected` | checked, does not belong here; the file stays so searches do not bring it back | no |
| `unchecked` | found by a search with `show: auto`, or listed as unchecked by a facility | yes, labelled *Not yet checked* |
| `candidate` | found only by searches with `show: review` | no; waits in Pages CMS |

**A person's decision is never overwritten.** The harvester writes the status it computes to both `status` and
the hidden `harvest_status`. When they differ, a person changed the status in Pages CMS, and the harvester leaves
status, kind and facilities alone (it only fills in `checked` and `checked_by: CLARIAH` when empty). While a file is
untouched, the harvester may update it: a facility's `verified` makes it verified; a facility's `rejected` (with no
CLARIAH search finding it) makes it rejected. "Shown at once" counts every search that ever found a publication,
so a search that fails on a given night demotes nothing. A failed search changes nothing; its last known numbers stay
on the page, marked *last run failed*.

### Checking backwards, fixed once checked

Checked entries never change when searches run again. CLARIAH and the facilities work through earlier years and
record how far they are with `complete_through` (Pages CMS: *Search settings*; a year: everything up to and including it has been checked).
Recent publications stay open: searches add them as *not yet checked* until someone looks at them. During the
catch-up period, unchecked publications of every year stay visible with their label.

### Searches as data

Each search names its source (`openalex`, `openaire`, `semanticscholar`, `core`), where to look (`title_abstract`,
`fulltext`, `award` = grant number in the funding data, `any`), the terms, the default category, an optional
facility, and `show: auto | review`. Only an `auto` search links its facility to what it finds: a `review` search
(such as the facility named somewhere in the full text) proposes candidates, and a mention is not evidence of use,
also when the publication ends up on the site for another reason. A facility label from such a find is set by a
person in Pages CMS. The harvester turns this into the database's own query and keeps the API URL,
so anyone can repeat the search (the *Run* links under *How this list is made*). An OpenAlex search can instead
give a raw `filter`.

Grant searches use both the funding metadata (`awards.funder_award_id` in OpenAlex, `projectID` in OpenAIRE) and the
grant number in the full text; they find different publications.

### Citations

At the start of every run, before the searches use up the OpenAlex budget, the harvester looks up how often each
publication shown (`verified`, `unchecked`) is cited: by OpenAlex id, or by DOI when there is no id, 50 per request
(about $0.0001 each, well within the free budget). It does the same for the items with a DOI in the Zotero groups
(the `DOI` field, or `DOI: …` in *Extra*).

| Output | Contents |
|---|---|
| `src/data/publication-citations.json` | per publication file: OpenAlex id, `cited_by`, `by_year`; per Zotero DOI the same under `zotero` |
| `src/data/publication-citations-history.csv` | a snapshot once a week: `date, publication, openalex, cited_by` (Zotero items as `doi:<doi>`) |
| `/api/publication-citations.json` | the current numbers per publication, with the total |
| `/publications/` | *Cited N×* per publication (links to the citing works in OpenAlex), the total for the current filters, and a chart of citations per year: citations *received* in that year (year of the citing work, not of publication); clicking a year lists the publications cited that year, most cited first (`?cited=<year>`) |
| facility pages | the total for the facility's publications |
| `/api/publications.json` | `sameAs` = the OpenAlex work (schema.org has no property for a citation count) |

A work counts once in a total, also when it is on the list twice (two DOIs that OpenAlex treats as one work).
When the lookup fails, the previous numbers stay and no snapshot is added. OpenAlex counts are usually lower than
Google Scholar's and differ from Scopus and Web of Science; `counts_by_year` covers about the last ten years.

Publications without a DOI or OpenAlex id get no count. In December 2026 that was most of the Zotero group (64 of
411 items had a DOI), mainly because more than half of it are presentations, blog posts and other outputs that
rarely have one; 22 of its 37 journal articles had a DOI. Check what a new source contains: the Zotero group also
held literature the group had collected, and one 2002 book with over 1,000 citations nearly doubled the total until
it was excluded. ODISSEI's
[citations tracker](https://github.com/odissei-data/odissei-citations-tracker) suggests missing DOIs from OpenAlex
(title, first author, year), lets a person confirm them, and only then writes them to Zotero; a similar step can be
added here.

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
be reached. Like the Facility Profile, maintaining the list can become part of the agreements with the facilities.

**Pilot.** The Media Suite (`mediasuite-publication-search`: `export_clariah.py`, run by the review tool). Until
its list is published at a URL, the last copy in `src/data/publication-lists/media-suite.json` is used; refresh it
locally:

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
