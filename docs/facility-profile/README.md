# CLARIAH Facility Profile — specification v0.1 (draft)

Status: draft for the Media Suite pilot, December 2026.
Schema version URI: `https://w3id.org/clariah/facility-profile/0.1` (to be registered).

## Why

CLARIAH's core facilities are described in three places that each have one job:

| Layer | What it describes | Authoritative source | Registry |
|---|---|---|---|
| **Software** | source code and its interfaces | the developers (`codemeta.json` in the repo) | [tools.clariah.nl](https://tools.clariah.nl) harvests it every night |
| **Data** | collections and datasets | the collection holder | NDE Dataset Register (DCAT) |
| **Facility** | the *service* researchers use: what it is for, what you can do, who hosts it, access conditions, collections, support, assistant/MCP | **the facility itself** | — *(this profile fills the gap)* |

A **Facility Profile** is a small JSON-LD document that a facility publishes about itself. Portals, such as the
CLARIAH website, harvest it instead of retyping it. The principle is the same as in tools.clariah.nl: *the provider keeps
authorship of its own description; aggregators never correct it, they only add context.*

```
 facility (e.g. Media Suite)                     CLARIAH website (portfolio)
 knowledge base / own docs  ──generate──▶  /.well-known/clariah-facility.json  ──harvest──▶  /facilities/ + /api/
        │                                         │   isBasedOn ─▶ tools.clariah.nl (software)
        └─ chatbot / MCP server  ◀── advertised ──┘   collections ─▶ NDE / publisher (data)
```

## Where to publish

1. Preferred: `https://<facility-domain>/.well-known/clariah-facility.json`
2. Otherwise any stable URL. Register that URL in the CLARIAH website (`profile:` field of the facility).

Serve it as `application/ld+json` (`application/json` is accepted) with CORS `Access-Control-Allow-Origin: *`.

## Format

JSON-LD with the schema.org context plus a few CLARIAH terms. The root node is the facility.

```json
{
  "@context": ["https://schema.org/", {
    "clariah": "https://roelandordelman.github.io/mediasuite-knowledge-base/vocab#",
    "tadirah": "https://vocabs.dariah.eu/tadirah/",
    "dcat": "http://www.w3.org/ns/dcat#",
    "dcterms": "http://purl.org/dc/terms/"
  }],
  "@id": "https://mediasuite.clariah.nl/vocab#MediaSuite",
  "@type": "SoftwareApplication",
  "additionalType": "clariah:ResearchEnvironment",
  "schemaVersion": "https://w3id.org/clariah/facility-profile/0.1",
  "name": "CLARIAH Media Suite",
  "...": "see the fields below"
}
```

The `clariah:` namespace is the vocabulary of the Media Suite knowledge base (`clariah-vocab.ttl`). It moves to
`https://w3id.org/clariah/vocab#` once registered; consumers should accept both.

### Fields

**M** = must, **S** = should, **O** = optional.

| Field | | Value | Notes |
|---|---|---|---|
| `@id` | M | URI | stable identifier of the facility (e.g. its knowledge base URI) |
| `@type` | M | `SoftwareApplication` · `WebAPI` · `DataCatalog` · `Dataset` | schema.org type |
| `additionalType` | M | `clariah:ResearchEnvironment` · `clariah:InfrastructureService` · `clariah:Repository` · `clariah:Catalogue` · `clariah:Dataset` | facility kind |
| `schemaVersion` | M | `https://w3id.org/clariah/facility-profile/0.1` | |
| `name` | M | text | |
| `alternateName` | O | text | |
| `description` | M | text | 1–3 sentences, plain language |
| `url` | M | URL | where researchers start |
| `provider` | M | `Organization` with `name`, `url`, `identifier` (ROR URL, if it exists) | host |
| `keywords` | M | ≥1 `DefinedTerm` with a TaDiRaH `@id` | include the **top concepts** (capturing, creating, enriching, analyzing, interpreting, storing, disseminating). Narrower TaDiRaH concepts are allowed |
| `clariah:accessLevel` | M | `open` · `login` · `restricted` | strictest level a typical researcher meets for the core functionality |
| `conditionsOfAccess` | S | text | who can use what, and how to log in |
| `dateModified` | M | date | when this profile was last reviewed |
| `audience` | S | `Audience` with `audienceType` | e.g. "Media and audiovisual research" |
| `featureList` | S | text[] | "what you can do", 3–6 items, researcher language |
| `softwareHelp` | S | `CreativeWork` with `url` | documentation |
| `contactPoint` | S | `ContactPoint` with `email` and/or `url`, `contactType: "support"` | |
| `clariah:serviceStatus` | S | `production` · `beta` · `experimental` · `planned` · `retired` | also allowed on components in `hasPart` |
| `isBasedOn` | S | URL[] | tools.clariah.nl entries of the software the facility runs on |
| `clariah:providesAccessTo` | S | `Dataset`[] with `name`, `url`, `publisher`, `dcterms:accessRights` (EU access-right URI), `license`, `sameAs` (NDE / publisher URI) | collections available through the facility; keep it to the main collections |
| `hasPart` | O | `SoftwareApplication`[] with `additionalType` (`clariah:ComponentTool`, `clariah:InfrastructureService`, `clariah:AssistantService`), `name`, `description`, `url`, `keywords` | components |
| `clariah:workflows` | O | `HowTo`[] with `name`, `description`, `url`, `clariah:workflowStatus` | research workflows the facility supports |
| `clariah:mcpServer` | O | object[] with `name`, `transport` (`stdio` · `streamable-http`), `endpoint` (for http), `codeRepository`, `tools` (names) | MCP servers that answer questions about or operate on this facility |
| `potentialAction` | O | `AskAction` with `name`, `target` (URL) | a conversational assistant for this facility |
| `funding` | O | `Grant`[] with `name`, `funder` | |
| `clariah:publications` | S | URL | the facility's own checked publication list ([CLARIAH Publication List](../publications/README.md)) |
| `citation` | S | URL or `CreativeWork` with `@id` (DOI) | how researchers should cite the facility (see *Making facilities citable* in [publications](../publications/README.md)) |
| `logo` | O | URL | |
| `sdDatePublished` | O | datetime | when the file was generated |

### Conformance levels

Conformance levels can serve as the portfolio requirements per category (Roadmap 2027–2032, E1/E2):

| Level | Requires |
|---|---|
| **Basic** | all **M** fields |
| **Linked** | Basic + `featureList`, `softwareHelp`, `contactPoint`, `isBasedOn` (≥1 tools.clariah.nl entry), `clariah:providesAccessTo` (if the facility gives access to collections) |
| **Conversational** | Linked + `hasPart` or `clariah:workflows`, + `clariah:mcpServer` or `potentialAction` (assistant) |

## Rules for consumers (portals, registries, chatbots)

1. **Do not correct a profile; report.** If a portal's own data disagrees with the profile, the portal shows the
   profile and reports the difference to the facility, in the same way tools.clariah.nl treats codemeta.
2. **Add context, not facts about the facility.** A portal may add what only it knows: portfolio category, funding
   projects, editorial highlights.
3. **Cache and date.** Harvest on a schedule, keep the last valid copy if the profile is unreachable, and show `dateModified`.
4. **Validate.** Use `facility-profile.schema.json` (JSON Schema, checks the JSON shape of the profile).
5. **Apply the staleness policy** (below), so a profile that is abandoned or offline does not keep presenting
   outdated information as the facility's own.

### Staleness policy

| Situation | What a consumer does |
|---|---|
| Profile harvested, `dateModified` older than **6 months** | Show it, with a visible notice that the facility has not reviewed it recently; notify the facility (`contactPoint`). |
| Source unreachable or invalid, last successful harvest **≤ 90 days** ago | Show the cached copy with its harvest date and a notice; notify the facility. |
| No successful harvest for **more than 90 days** | Stop showing the profile; fall back to the consumer's own description and say so. |
| Source reachable and valid again | Resume immediately. |

The CLARIAH website implements this in `scripts/harvest_profiles.py` (records `_harvest.status`, `harvested`,
`failing_since`; state kept between nightly runs) and `src/lib/profiles.ts` (thresholds `REVIEW_MAX_DAYS`,
`FAILING_MAX_DAYS`). Notification is currently a warning in the nightly build summary; e-mail or a GitHub issue to
the facility can follow.

## Files

- `facility-profile.schema.json`: JSON Schema for validation
- `examples/media-suite.json`: the pilot profile, generated from the Media Suite knowledge base

## Open questions

- Home of this spec: CLARIAH GitHub organisation, possibly together with `tool-discovery`, whose source registry
  already lists service endpoints. Could the same harvester collect profiles?
- Registration of the `w3id.org/clariah/` namespace, for the vocabulary and the schema version URI.
- Whether `clariah:accessLevel` should be replaced by an existing vocabulary term (e.g. an EU access-right URI per
  feature tier).
