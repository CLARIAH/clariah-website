// Content collections. See docs/data-model.md for the full data model,
// the schema.org mapping and how the collections refer to each other.
import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Image paths are relative to /public and start with a slash, e.g. "/images/news/photo.jpg".
const md = (dir: string) => glob({ pattern: '**/[^_]*.md', base: `./src/content/${dir}` });

// Master data about CLARIAH-NL (organisations, people, projects, work areas, core facilities) lives in the
// separate CLARIAH registry repository, checked out at ./registry (locally a symlink to ../clariah-registry;
// in CI a checkout, see .github/workflows/deploy.yml). The website is one of its consumers.
// The JSON Schemas in the registry are generated from the schemas below: npm run registry:schemas
const registry = (dir: string) => glob({ pattern: '**/[^_]*.md', base: `./registry/data/${dir}` });

// A cross-reference to another record. Stored as its id ("kb"); the Pages CMS editor stores the file path
// ("data/organisations/kb.md"), which is reduced to the id here (and in registry/scripts/validate.py).
const toId = (v: unknown) => (typeof v === 'string' ? v.replace(/^.*\//, '').replace(/\.(md|ya?ml)$/, '') : v);
// Editors (and Pages CMS) may leave optional fields as '' or null: treat those as "not filled in".
const stripEmpty = (v: unknown) =>
  v && typeof v === 'object' && !Array.isArray(v)
    ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== '' && x !== null))
    : v;
const fields = <T extends z.ZodRawShape>(shape: T) => z.preprocess(stripEmpty, z.object(shape));

const ref = <C extends Parameters<typeof reference>[0]>(c: C) => z.preprocess(toId, reference(c));

// Lifecycle and provenance fields shared by authored entities (projects, themes, facilities).
// Same lifecycle as the Media Suite knowledge base: only `active` (and `deprecated`) entries are published.
const lifecycle = {
  status: z.enum(['draft', 'active', 'deprecated', 'retired']).default('active'),
  last_reviewed: z.coerce.date().optional(), // → schema:dateModified; lets a chatbot judge freshness
  sources: z.array(z.string()).default([]),   // internal provenance for editors; not published
};

// TaDiRaH top-level research activities (https://vocabs.dariah.eu/tadirah/).
export const activities = ['capturing', 'creating', 'enriching', 'analyzing', 'interpreting', 'storing', 'disseminating'] as const;

const organisations = defineCollection({
  loader: registry('organisations'),
  schema: fields({
    name: z.string(),
    short: z.string().optional(),
    ror: z.string().url().optional(),
    url: z.string().url(),
    logo: z.string().optional(),
    kind: z.enum(['university', 'research-institute', 'heritage', 'infrastructure', 'funder', 'network', 'company']),
    partner: z.boolean().default(false), // CLARIAH-NL partner
    country: z.string().default('NL'),
    // CLARIN centres at this organisation, as in the CLARIN Centre Registry (https://centres.clarin.eu):
    // B = service centre, C = metadata centre, K = knowledge centre. `name` only when it differs from the organisation.
    clarin_centres: z.array(z.object({
      type: z.enum(['B', 'C', 'K']),
      name: z.string().optional(),
      registry: z.string().url(), // the centre's page in the CLARIN Centre Registry
      distributed: z.boolean().default(false), // shared centre run with partners abroad; this organisation takes part
    })).default([]),
    order: z.number().default(99),
  }),
});

const people = defineCollection({
  loader: registry('people'),
  schema: fields({
    honorific_prefix: z.string().optional(), // schema:honorificPrefix, e.g. "Prof. dr."
    given_name: z.string(),                  // schema:givenName
    family_name: z.string(),                 // schema:familyName, including particles ("van der Deure")
    role: z.string(), // CLARIAH function, plain language
    group: z.enum(['supervisory-board', 'management-board', 'european-coordination', 'coordination-team', 'former']),
    organisation: ref('organisations').optional(),
    affiliation: z.string().optional(), // free text (department, or several organisations)
    represents: z.string().optional(),
    orcid: z.string().url().optional(),
    photo: z.string().optional(),
    projects: z.array(ref('projects')).default([]),
    order: z.number().default(99),
    period: z.string().optional(),
  }),
});

const themes = defineCollection({
  loader: registry('themes'),
  schema: fields({
    title: z.string(),
    summary: z.string(),
    order: z.number().default(99),
    facilities: z.array(ref('facilities')).default([]),
    ...lifecycle,
  }),
});

const facilities = defineCollection({
  loader: registry('facilities'),
  schema: fields({
    name: z.string(),
    // Entity types aligned with the Media Suite knowledge base vocabulary (clariah-vocab.ttl).
    kind: z.enum(['research-environment', 'infrastructure-service', 'repository', 'catalogue', 'dataset']),
    category: z.enum(['thematic', 'generic', 'discovery']),
    activities: z.array(z.enum(activities)).default([]), // TaDiRaH top concepts
    access: z.enum(['open', 'login', 'restricted']).optional(), // ↔ DCAT-AP access-right PUBLIC / RESTRICTED / NON_PUBLIC
    same_as: z.array(z.string().url()).default([]), // the SAME entity elsewhere, e.g. the facility's own knowledge base URI
    profile: z.string().url().optional(), // CLARIAH Facility Profile URL (docs/facility-profile); harvested by scripts/harvest_profiles.py
    publications: z.string().url().optional(), // CLARIAH Publication List URL (docs/publications); harvested by scripts/harvest_publications.py
    software: z.array(z.string().url()).default([]), // software it runs on: tools.clariah.nl entries (codemeta) → schema:isBasedOn
    hosts: z.array(ref('organisations')).default([]),
    host_note: z.string().optional(), // shown instead of host names when set
    domain: z.string().optional(),
    summary: z.string(),
    can_do: z.array(z.string()).default([]),
    url: z.string().url(),
    logo: z.string().optional(),
    order: z.number().default(99),
    ...lifecycle,
  }),
});

// Labs, DH centres and other local nodes: where researchers find support close by (Roadmap theme B2,
// "a connected network of local nodes"). Not core facilities: no SLA; part of a faculty or institute.
const labs = defineCollection({
  loader: registry('labs'),
  schema: fields({
    name: z.string(),
    short: z.string().optional(),
    kind: z.enum(['lab', 'centre', 'dcc', 'rse-team']), // DH lab · DH centre · data competence centre · research software team
    hosts: z.array(ref('organisations')).default([]),
    city: z.string(),
    lat: z.number(),
    lon: z.number(),
    summary: z.string(), // 1–2 sentences, plain language
    offers: z.array(z.enum(['advice', 'software', 'training', 'data', 'digitisation', 'compute', 'community'])).default([]),
    can_do: z.array(z.string()).default([]),
    facilities: z.array(ref('facilities')).default([]), // CLARIAH core facilities the lab works with or supports
    url: z.string().url(),
    contact_url: z.string().url().optional(), // a contact page or role-based address page, never a personal e-mail
    order: z.number().default(99),
    ...lifecycle,
  }),
});

const projects = defineCollection({
  loader: registry('projects'),
  schema: fields({
    title: z.string(),
    acronym: z.string().optional(),
    kind: z.enum(['programme', 'project']),
    parent: ref('projects').optional(),
    summary: z.string(),
    funder: ref('organisations').optional(),
    scheme: z.string().optional(),
    grant_id: z.string().optional(),
    grant_doi: z.string().regex(/^10\.\d{4,9}\/\S+$/, 'DOI without https://doi.org/').optional(),
    raid: z.string().optional(),
    start: z.number().optional(),
    end: z.number().optional(),
    lead: ref('organisations').optional(),          // consortium lead
    clariah_lead: ref('people').optional(),         // co-PI on behalf of CLARIAH
    with: z.array(ref('organisations')).default([]),
    partners: z.array(ref('organisations')).default([]),
    themes: z.array(ref('themes')).default([]),
    facilities: z.array(ref('facilities')).default([]),
    contacts: z.array(ref('people')).default([]),
    website: z.string().url().optional(),
    logo: z.string().optional(),
    order: z.number().default(99),
    ...lifecycle,
  }),
});

const news = defineCollection({
  loader: md('news'),
  schema: fields({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string().optional(),
    author: z.string().optional(),
    image: z.string().optional(),
    image_alt: z.string().optional(),
    projects: z.array(ref('projects')).default([]),
    tags: z.array(z.string()).default([]),
    linkedin_text: z.string().optional(),
  }),
});

const events = defineCollection({
  loader: md('events'),
  schema: fields({
    title: z.string(),
    date: z.coerce.date(),
    end_date: z.coerce.date().optional(),
    time: z.string().optional(),
    location: z.string().optional(),
    online: z.boolean().default(false),
    organiser: z.enum(['clariah', 'partner']).default('clariah'),
    // Who can attend: public (default), invitation (invited participants only), internal (CLARIAH/project members).
    audience: z.enum(['public', 'invitation', 'internal']).default('public'),
    audience_note: z.string().optional(), // e.g. "PDI-SSH project teams"; shown next to the label
    organiser_name: z.string().optional(),
    organiser_org: ref('organisations').optional(),
    categories: z.array(z.string()).default([]),
    projects: z.array(ref('projects')).default([]),
    description: z.string().optional(),
    image: z.string().optional(),
    image_alt: z.string().optional(),
    registration_url: z.string().url().optional(),
    website: z.string().url().optional(),
    // Photos after the event (optional). Only photos of people who agreed to be photographed for publication.
    photos: z.array(fields({ image: z.string(), alt: z.string().default(''), caption: z.string().optional() })).default([]),
    // Programme (optional), shown as a schedule. Items with the same time in a row are parallel sessions; `section`
    // starts a new part of the day. → schema:subEvent.
    programme: z.array(fields({
      section: z.string().optional(),      // e.g. "Afternoon: open programme"
      section_note: z.string().optional(), // e.g. "Open to all; registration is free"
      time: z.string(),                    // "13:30–14:15" or "All day"
      kind: z.enum(['plenary', 'parallel', 'demo', 'break', 'other']).default('plenary'),
      label: z.string().optional(),        // overrides the kind label, e.g. "Keynote", "Demo session 1"
      title: z.string(),
      location: z.string().optional(),     // room
      moderator: z.string().optional(),
      speakers: z.array(fields({ name: z.string(), affiliation: z.string().optional(), talk: z.string().optional() })).default([]),
      text: z.string().optional(),         // abstract; [links](https://…) and blank lines allowed
      outline: z.array(z.string()).default([]),
    })).default([]),
  }),
});

// Stories from the whole community: interviews and portraits of people who work with the infrastructure and of
// people who build or coordinate it. Text, with optional video.
const stories = defineCollection({
  loader: md('stories'),
  schema: fields({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string(), // teaser, 1–2 sentences
    perspective: z.enum(['using', 'building']), // works WITH the infrastructure · builds or coordinates it
    format: z.enum(['interview', 'portrait', 'video']).default('interview'),
    person: z.string(), // who the story is about, e.g. "Jane Doe"
    person_role: z.string().optional(), // e.g. "PhD candidate in media history, Utrecht University"
    image: z.string().optional(),
    image_alt: z.string().optional(),
    video: z.string().url().optional(), // YouTube or Vimeo link; loaded only when the reader clicks play
    facilities: z.array(ref('facilities')).default([]),
    projects: z.array(ref('projects')).default([]),
    author: z.string().optional(),
  }),
});

const fellows = defineCollection({
  loader: md('fellows'),
  schema: fields({
    name: z.string(),
    project: z.string(),
    type: z.enum(['research', 'teaching']),
    year: z.number(),
    affiliation: z.string().optional(),
    organisation: ref('organisations').optional(),
    orcid: z.string().url().optional(),
    photo: z.string().optional(),
    link: z.string().url().optional(),
  }),
});

const funding = defineCollection({
  loader: md('funding'),
  schema: fields({
    title: z.string(),
    funder: z.string(),
    funder_org: ref('organisations').optional(),
    kind: z.enum(['infrastructure', 'research', 'education', 'network']),
    opens: z.coerce.date().optional(),
    deadline: z.coerce.date().optional(),
    deadline_note: z.string().optional(),
    expected: z.string().optional(),
    budget: z.string().optional(),
    url: z.string(),
    relevance: z.string(),
    clariah_support: z.boolean().default(true),
  }),
});

// Reference documents (roadmaps, requirements): page /about/documents/. The files themselves stay where they are
// maintained (Zenodo, GitHub); an entry only describes and links them.
const documents = defineCollection({
  loader: md('documents'),
  schema: fields({
    title: z.string(),
    kind: z.enum(['strategy', 'requirements']),
    audience: z.string().optional(),
    summary: z.string(),
    version: z.string().optional(),
    date: z.coerce.date().optional(),
    status: z.enum(['coming', 'current', 'superseded']).default('current'),
    note: z.string().optional(),
    url: z.string().optional(), // where to read it online; root-relative for a page on this site
    pdf: z.string().optional(),
    doi: z.string().optional(),
    order: z.number().default(99),
  }),
});

// One file per publication, written by scripts/harvest_publications.py and checked in Pages CMS.
// See docs/publications/README.md. Only `verified` and `unchecked` are shown.
const ymdString = z.preprocess((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v), z.string());
const publications = defineCollection({
  loader: md('publications'),
  schema: fields({
    title: z.string(),
    authors: z.string().default(''),
    year: z.number().int().optional(),
    doi: z.string().optional(),
    url: z.string().optional(),
    venue: z.string().optional(),
    type: z.string().optional(),
    openalex: z.string().optional(),
    status: z.enum(['unchecked', 'candidate', 'verified', 'rejected']),
    category: z.enum(['about', 'enabled']).default('enabled'),
    facilities: z.array(z.preprocess(toId, z.string())).default([]),
    checked: ymdString.optional(),
    checked_by: z.string().optional(),
    note: z.string().optional(),
    found_by: z.array(z.string()).default([]),
    first_found: ymdString.optional(),
    harvest_status: z.string().optional(),
  }),
});

export const collections = { organisations, people, themes, facilities, labs, projects, news, events, stories, fellows, funding, documents, publications };
