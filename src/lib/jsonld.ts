// schema.org JSON-LD builders. Used for <script type="application/ld+json"> in pages,
// for the /api/*.json exports and (indirectly) for llms-full.txt.
// See docs/data-model.md for the mapping.
import type { CollectionEntry } from 'astro:content';
import { data, resolve, plainName } from './data';
import { site as siteInfo } from '../data/site';
import { getProfile } from './profiles';

const SITE = (import.meta.env.SITE ?? 'https://clariah.nl').replace(/\/$/, '');
const BASE = (import.meta.env.BASE_URL ?? '/').replace(/\/?$/, '/');

/** Absolute URL for an internal path, e.g. abs('projects/sshoc-nl/'). Where the page lives now. */
export const abs = (path = '') => (/^(https?:|mailto:|#)/.test(path) ? path : SITE + BASE + path.replace(/^\//, ''));

/**
 * Stable identifier base for @id. Independent of where the site is hosted (GitHub Pages now,
 * clariah.nl later), so identifiers used by a chatbot, MCP server or other graphs never change.
 * Later this can become a w3id.org namespace (e.g. https://w3id.org/clariah/) that redirects here,
 * in line with the persistent-identifier plan of the Media Suite knowledge base.
 */
export const ID_BASE = 'https://clariah.nl/';
const pid = (path = '') => ID_BASE + path.replace(/^\//, '');

/** Vocabulary shared with the Media Suite knowledge base (vocab/clariah-vocab.ttl). */
export const CLARIAH_VOCAB = 'https://roelandordelman.github.io/mediasuite-knowledge-base/vocab#';
export const TADIRAH = 'https://vocabs.dariah.eu/tadirah/';
const ymd = (d?: Date) => (d ? d.toISOString().slice(0, 10) : undefined);
const clean = <T extends Record<string, unknown>>(o: T): T =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0))) as T;

export const CLARIAH_ID = pid('#organization');

export function clariahLd() {
  return clean({
    '@type': 'ResearchOrganization',
    '@id': CLARIAH_ID,
    name: siteInfo.name,
    alternateName: siteInfo.fullName,
    description: siteInfo.description,
    url: abs(''),
    logo: abs('images/brand/clariah-logo.png'),
    email: siteInfo.contactEmail,
    sameAs: [siteInfo.linkedin, siteInfo.zenodo, siteInfo.github],
  });
}

// ---------- ids ----------
export const orgId = (id: string) => pid(`about/partners/#${id}`);
export const personId = (id: string) => pid(`about/organisation/#${id}`);
export const projectId = (id: string) => pid(`projects/${id}/`);
export const themeId = (id: string) => pid(`projects/#${id}`);
export const facilityId = (id: string) => pid(`facilities/#${id}`);
export const labId = (id: string) => pid(`labs/#${id}`);
const ymdOpt = (d?: Date) => (d ? d.toISOString().slice(0, 10) : undefined);
const role = (roleName: string, id: string) => ({ '@type': 'OrganizationRole', roleName, member: { '@id': id } });

// ---------- builders ----------
const orgType: Record<string, string> = {
  university: 'CollegeOrUniversity',
  'research-institute': 'ResearchOrganization',
  heritage: 'Organization',
  infrastructure: 'ResearchOrganization',
  funder: 'FundingAgency',
  network: 'Organization',
  company: 'Corporation',
};

export function orgLd(o: CollectionEntry<'organisations'>) {
  const d = o.data;
  return clean({
    '@type': orgType[d.kind] ?? 'Organization',
    '@id': orgId(o.id),
    name: d.name,
    alternateName: d.short,
    url: d.url,
    logo: d.logo ? abs(d.logo) : undefined,
    identifier: d.ror,
    sameAs: d.ror ? [d.ror] : undefined,
    memberOf: [
      ...(d.partner ? [{ '@id': CLARIAH_ID }] : []),
      // CLARIN centres: a role in CLARIN ERIC (schema.org Role pattern), linking to the CLARIN Centre Registry.
      ...d.clarin_centres.map((c) => ({
        '@type': 'OrganizationRole',
        memberOf: { '@id': orgId('clarin') },
        roleName: clarinCentreTypes[c.type].label + (c.distributed ? ' (partner in a shared centre)' : '') + (c.name ? `: ${c.name}` : ''),
        url: c.registry,
      })),
    ],
    address: { '@type': 'PostalAddress', addressCountry: d.country },
  });
}

/** CLARIN centre types (CLARIN Centre Registry). */
export const clarinCentreTypes = {
  B: { label: 'CLARIN B-centre', text: 'service centres with a certified repository, offering data and services to researchers' },
  C: { label: 'CLARIN C-centre', text: 'centres that make the metadata of their resources available to CLARIN' },
  K: { label: 'CLARIN K-centre', text: 'knowledge centres that share expertise on a language, a type of data or a method' },
} as const;

const groupName: Record<string, string> = {
  'supervisory-board': 'Supervisory Board',
  'management-board': 'Management Board',
  'european-coordination': 'European Coordination',
  'coordination-team': 'Coordination Team',
};

export async function personLd(p: CollectionEntry<'people'>) {
  const d = p.data;
  const db = await data();
  const org = resolve(db.maps.organisations, d.organisation)[0];
  return clean({
    '@type': 'Person',
    '@id': personId(p.id),
    name: plainName(d),
    honorificPrefix: d.honorific_prefix,
    givenName: d.given_name,
    familyName: d.family_name,
    jobTitle: d.role,
    description: p.body?.trim() || undefined,
    affiliation: org ? { '@id': orgId(org.id), name: org.data.name } : d.affiliation,
    worksFor: d.group !== 'former' ? { '@id': CLARIAH_ID } : undefined,
    identifier: d.orcid,
    sameAs: d.orcid ? [d.orcid] : undefined,
    image: d.photo ? abs(d.photo) : undefined,
    memberOf: [
      ...(groupName[d.group] ? [{ '@type': 'Organization', '@id': pid(`about/organisation/#${d.group}`), name: groupName[d.group] }] : []),
      ...d.projects.map((r) => ({ '@id': projectId(r.id) })),
    ],
  });
}

export async function projectLd(p: CollectionEntry<'projects'>) {
  const d = p.data;
  const db = await data();
  const funder = resolve(db.maps.organisations, d.funder)[0];
  return clean({
    '@type': 'ResearchProject',
    '@id': projectId(p.id),
    name: d.title,
    alternateName: d.acronym,
    description: d.summary,
    url: abs(`projects/${p.id}/`),
    subjectOf: pageText(abs(`projects/${p.id}/`), p.body),
    sameAs: d.website ? [d.website] : undefined,
    dateModified: ymdOpt(d.last_reviewed),
    identifier: [d.grant_id ? `NWO:${d.grant_id}` : undefined, d.raid].filter(Boolean),
    parentOrganization: d.parent ? { '@id': projectId(d.parent.id) } : undefined,
    funder: funder ? { '@id': orgId(funder.id), name: funder.data.name } : undefined,
    funding: d.scheme || d.grant_id || d.grant_doi
      ? {
          '@type': 'Grant',
          '@id': d.grant_doi ? `https://doi.org/${d.grant_doi}` : undefined,
          name: d.scheme,
          identifier: d.grant_id,
          funder: funder ? { '@id': orgId(funder.id) } : undefined,
        }
      : undefined,
    foundingDate: d.start ? String(d.start) : undefined,
    dissolutionDate: d.end ? String(d.end) : undefined,
    member: [
      { '@id': CLARIAH_ID },
      ...(d.lead ? [role('Consortium lead', orgId(d.lead.id))] : []),
      ...(d.clariah_lead ? [role('Co-PI on behalf of CLARIAH', personId(d.clariah_lead.id))] : []),
      ...d.with.map((r) => ({ '@id': orgId(r.id) })),
      ...d.partners.map((r) => ({ '@id': orgId(r.id) })),
    ],
    knowsAbout: d.themes.map((r) => ({ '@id': themeId(r.id) })),
    owns: d.facilities.map((r) => ({ '@id': facilityId(r.id) })),
    contactPoint: d.contacts.map((r) => ({ '@id': personId(r.id) })),
  });
}

export function themeLd(t: CollectionEntry<'themes'>) {
  return clean({
    '@type': 'DefinedTerm',
    '@id': themeId(t.id),
    name: t.data.title,
    description: t.data.summary,
    inDefinedTermSet: pid('projects/#themes'),
    url: abs(`projects/#${t.id}`),
    subjectOf: pageText(abs(`projects/#${t.id}`), t.body),
  });
}

// schema.org type + the matching class in the shared CLARIAH vocabulary (Media Suite knowledge base).
const facilityType: Record<string, [string, string | undefined]> = {
  'research-environment': ['SoftwareApplication', CLARIAH_VOCAB + 'ResearchEnvironment'],
  'infrastructure-service': ['WebAPI', CLARIAH_VOCAB + 'InfrastructureService'],
  repository: ['DataCatalog', undefined],
  catalogue: ['DataCatalog', undefined],
  dataset: ['Dataset', undefined],
};
const accessRight: Record<string, [string, string]> = {
  open: ['http://publications.europa.eu/resource/authority/access-right/PUBLIC', 'Open to everyone'],
  login: ['http://publications.europa.eu/resource/authority/access-right/PUBLIC', 'Free, after logging in (e.g. with an institutional account)'],
  restricted: ['http://publications.europa.eu/resource/authority/access-right/RESTRICTED', 'Access on request, under conditions set by the data provider'],
};

export function facilityLd(f: CollectionEntry<'facilities'>) {
  const d = f.data;
  const [type, vocabClass] = facilityType[d.kind];
  const prof = getProfile(f.id); // the facility's own profile is authoritative where it exists
  return clean({
    '@type': type,
    '@id': facilityId(f.id),
    additionalType: vocabClass,
    name: d.name,
    description: prof?.description ?? d.summary,
    url: prof?.url ?? d.url,
    sameAs: [...new Set([...d.same_as, ...(prof ? [prof['@id']] : [])])],
    isBasedOn: [...new Set([...d.software, ...(prof?.isBasedOn ?? [])])],
    dateModified: ymdOpt(d.last_reviewed),
    keywords: d.activities.map((a) => ({
      '@type': 'DefinedTerm',
      '@id': TADIRAH + a,
      name: a.charAt(0).toUpperCase() + a.slice(1),
      inDefinedTermSet: TADIRAH,
    })),
    conditionsOfAccess: d.access ? accessRight[d.access][1] : undefined,
    usageInfo: d.access ? accessRight[d.access][0] : undefined,
    provider: d.hosts.map((r) => ({ '@id': orgId(r.id) })),
    audience: d.domain ? { '@type': 'Audience', audienceType: d.domain } : undefined,
    featureList: prof?.featureList ?? d.can_do,
    category: d.category,
    isPartOf: { '@id': CLARIAH_ID },
    mainEntityOfPage: abs(`facilities/${f.id}/`),
    subjectOf: prof ? { '@type': 'Dataset', name: 'CLARIAH Facility Profile', url: abs(`facilities/${f.id}/profile.json`), dateModified: prof.dateModified } : undefined,
  });
}

/** Markdown body as plain-ish text for machine consumers (images and HTML removed). */
const bodyText = (md?: string) =>
  md?.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/<[^>]+>/g, '').replace(/\n{3,}/g, '\n\n').trim() || undefined;
/** Full page text, for types without a text property (Event, Project, DefinedTerm). */
const pageText = (url: string, md?: string) => (bodyText(md) ? { '@type': 'WebPage', url, text: bodyText(md) } : undefined);

export function eventLd(e: CollectionEntry<'events'>) {
  const d = e.data;
  return clean({
    '@type': 'Event',
    '@id': pid(`events/${e.id}/`),
    name: d.title,
    description: d.description,
    startDate: ymd(d.date),
    endDate: ymd(d.end_date ?? d.date),
    eventAttendanceMode: d.online
      ? 'https://schema.org/OnlineEventAttendanceMode'
      : 'https://schema.org/OfflineEventAttendanceMode',
    location: d.location ? { '@type': 'Place', name: d.location } : d.online ? { '@type': 'VirtualLocation' } : undefined,
    organizer: d.organiser === 'clariah'
      ? { '@id': CLARIAH_ID }
      : d.organiser_org
        ? { '@id': orgId(d.organiser_org.id) }
        : d.organiser_name ? { '@type': 'Organization', name: d.organiser_name } : undefined,
    image: [d.image, ...d.photos.map((p) => p.image)].filter((x): x is string => !!x).map((x) => abs(x)),
    url: abs(`events/${e.id}/`),
    offers: d.registration_url ? { '@type': 'Offer', url: d.registration_url } : undefined,
    about: d.projects.map((r) => ({ '@id': projectId(r.id) })),
    keywords: d.categories,
    audience: { '@type': 'Audience', audienceType: [{ public: 'Open to all', invitation: 'By invitation', internal: 'Internal' }[d.audience], d.audience_note].filter(Boolean).join(': ') },
    subjectOf: pageText(abs(`events/${e.id}/`), e.body),
    subEvent: d.programme.filter((p) => p.kind !== 'break').map((p) => {
      const [start, end] = (p.time.match(/\d{1,2}:\d{2}/g) ?? []).map((t) => `${ymd(d.date)}T${t.padStart(5, '0')}`);
      return clean({
        '@type': 'Event',
        name: p.label ? `${p.label}: ${p.title}` : p.title,
        description: p.text?.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'),
        startDate: start,
        endDate: end,
        location: p.location ? { '@type': 'Place', name: p.location } : undefined,
        performer: p.speakers.map((s) => ({ '@type': 'Person', name: s.name, affiliation: s.affiliation ? { '@type': 'Organization', name: s.affiliation } : undefined })),
        about: p.speakers.filter((s) => s.talk).map((s) => s.talk),
      });
    }),
  });
}

const labKind: Record<string, string> = {
  lab: 'Digital humanities lab', centre: 'Digital humanities centre', dcc: 'Data competence centre', 'rse-team': 'Research software team',
};

/** A lab or local node: part of its host institution, connected to CLARIAH (Roadmap theme B2). */
export function labLd(l: CollectionEntry<'labs'>) {
  const d = l.data;
  return clean({
    '@type': 'ResearchOrganization',
    '@id': labId(l.id),
    additionalType: labKind[d.kind],
    name: d.name,
    alternateName: d.short,
    description: d.summary,
    url: d.url,
    parentOrganization: d.hosts.map((r) => ({ '@id': orgId(r.id) })),
    memberOf: { '@id': CLARIAH_ID },
    location: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: d.city, addressCountry: 'NL' }, geo: { '@type': 'GeoCoordinates', latitude: d.lat, longitude: d.lon } },
    knowsAbout: d.can_do,
    makesOffer: d.offers.map((o) => ({ '@type': 'Offer', name: o })),
    mentions: d.facilities.map((r) => ({ '@id': facilityId(r.id) })),
    dateModified: ymdOpt(d.last_reviewed),
    mainEntityOfPage: abs(`labs/#${l.id}`),
  });
}

export const storyPerspective: Record<string, string> = {
  using: 'Working with the infrastructure',
  building: 'Building the infrastructure',
};

export function storyLd(n: CollectionEntry<'stories'>) {
  const d = n.data;
  return clean({
    '@type': 'Article',
    '@id': pid(`stories/${n.id}/`),
    headline: d.title,
    description: d.description,
    genre: `${d.format} · ${storyPerspective[d.perspective]}`,
    datePublished: ymd(d.date),
    author: d.author ? { '@type': 'Person', name: d.author } : { '@id': CLARIAH_ID },
    publisher: { '@id': CLARIAH_ID },
    about: [{ '@type': 'Person', name: d.person, jobTitle: d.person_role }, ...d.projects.map((r) => ({ '@id': projectId(r.id) }))],
    mentions: d.facilities.map((r) => ({ '@id': facilityId(r.id) })),
    image: d.image ? abs(d.image) : undefined,
    video: d.video ? { '@type': 'VideoObject', name: d.title, embedUrl: d.video, description: d.description, uploadDate: ymd(d.date), thumbnailUrl: d.image ? abs(d.image) : undefined } : undefined,
    url: abs(`stories/${n.id}/`),
    articleBody: bodyText(n.body),
  });
}

export function newsLd(n: CollectionEntry<'news'>) {
  const d = n.data;
  return clean({
    '@type': 'NewsArticle',
    '@id': pid(`news/${n.id}/`),
    headline: d.title,
    description: d.description,
    datePublished: ymd(d.date),
    author: d.author ? { '@type': 'Person', name: d.author } : { '@id': CLARIAH_ID },
    publisher: { '@id': CLARIAH_ID },
    image: d.image ? abs(d.image) : undefined,
    url: abs(`news/${n.id}/`),
    articleBody: bodyText(n.body),
    about: d.projects.map((r) => ({ '@id': projectId(r.id) })),
    keywords: d.tags,
  });
}

export function fundingLd(c: CollectionEntry<'funding'>) {
  const d = c.data;
  return clean({
    '@type': 'Grant',
    '@id': pid(`funding/#${c.id}`),
    name: d.title,
    description: d.relevance,
    url: abs(d.url),
    funder: d.funder_org ? { '@id': orgId(d.funder_org.id), name: d.funder } : { '@type': 'Organization', name: d.funder },
    category: d.kind,
    // schema.org has no deadline property for Grant; we use the common extension fields below.
    applicationDeadline: ymd(d.deadline),
    validFrom: ymd(d.opens),
    disambiguatingDescription: d.deadline_note ?? d.expected,
  });
}

/** Labels for reference documents (collection `documents`, page /about/documents/). */
export const documentKinds = {
  strategy: { label: 'Strategy', text: 'Where CLARIAH is heading and what it builds together.' },
  requirements: { label: 'Requirements', text: 'What CLARIAH expects from software, services and the infrastructure that runs them.' },
} as const;
export const documentStatus = {
  coming: { label: 'Coming', schema: 'Incomplete' },
  current: { label: 'Current', schema: 'Published' },
  superseded: { label: 'Earlier document', schema: 'Obsolete' },
} as const;

export function documentLd(doc: CollectionEntry<'documents'>) {
  const d = doc.data;
  return clean({
    '@type': 'DigitalDocument',
    '@id': pid(`about/documents/#${doc.id}`),
    name: d.title,
    description: d.summary,
    genre: documentKinds[d.kind].label,
    audience: d.audience ? { '@type': 'Audience', audienceType: d.audience } : undefined,
    version: d.version,
    datePublished: ymd(d.date),
    creativeWorkStatus: documentStatus[d.status].schema,
    abstract: d.note,
    url: d.url ? abs(d.url) : abs(`about/documents/#${doc.id}`),
    sameAs: d.doi ? `https://doi.org/${d.doi}` : undefined,
    encoding: d.pdf ? { '@type': 'MediaObject', contentUrl: abs(d.pdf), encodingFormat: 'application/pdf' } : undefined,
    publisher: { '@id': CLARIAH_ID },
  });
}

export type Publication = {
  id?: string; // file name in src/content/publications
  title: string; authors: string; year?: number | null; doi?: string; url?: string; venue?: string; type?: string;
  status?: string; category?: string; facilities?: string[]; checked?: string; checked_by?: string; openalex?: string;
};

/** Types of output (field `type`): label, whether it counts as a publication, and the schema.org type.
 *  Harvested types come from OpenAlex, OpenAIRE and Zenodo; Zotero item types are mapped on the publications page.
 *  Anything not listed counts as an "other output". docs/publications/README.md, "Types of output". */
export const outputTypes: Record<string, { label: string; publication: boolean; schema: string }> = {
  article: { label: 'Article', publication: true, schema: 'ScholarlyArticle' },
  'conference-paper': { label: 'Conference paper', publication: true, schema: 'ScholarlyArticle' },
  book: { label: 'Book', publication: true, schema: 'Book' },
  'book-chapter': { label: 'Book chapter', publication: true, schema: 'Chapter' },
  dissertation: { label: 'Dissertation', publication: true, schema: 'Thesis' },
  preprint: { label: 'Preprint', publication: true, schema: 'ScholarlyArticle' },
  report: { label: 'Report', publication: true, schema: 'Report' },
  review: { label: 'Review', publication: true, schema: 'ScholarlyArticle' },
  publication: { label: 'Publication', publication: true, schema: 'ScholarlyArticle' },
  presentation: { label: 'Presentation', publication: false, schema: 'PresentationDigitalDocument' },
  poster: { label: 'Poster', publication: false, schema: 'CreativeWork' },
  lesson: { label: 'Teaching material', publication: false, schema: 'LearningResource' },
  software: { label: 'Software', publication: false, schema: 'SoftwareSourceCode' },
  dataset: { label: 'Dataset', publication: false, schema: 'Dataset' },
  video: { label: 'Video', publication: false, schema: 'VideoObject' },
  audio: { label: 'Podcast or audio', publication: false, schema: 'AudioObject' },
  image: { label: 'Image', publication: false, schema: 'ImageObject' },
  blog: { label: 'Blog post', publication: false, schema: 'BlogPosting' },
  webpage: { label: 'Web page', publication: false, schema: 'WebPage' },
  media: { label: 'In the media', publication: false, schema: 'NewsArticle' },
  event: { label: 'Event', publication: false, schema: 'CreativeWork' },
  proposal: { label: 'Proposal', publication: false, schema: 'CreativeWork' },
  other: { label: 'Other', publication: false, schema: 'CreativeWork' },
};
/** Facility lists often give no type: those count as publications. */
export const isPublication = (type?: string) => !type || (outputTypes[type]?.publication ?? false);

export const publicationCategories: Record<string, string> = {
  about: 'About the infrastructure',
  enabled: 'Research enabled by CLARIAH',
};

/** "Checked" is expressed as a schema.org Review of the publication's relevance to CLARIAH. */
export function publicationLd(p: Publication) {
  return clean({
    '@type': outputTypes[p.type ?? '']?.schema ?? 'ScholarlyArticle',
    // DOI, else the URL, else a stable id on the publications page (some outputs have neither).
    '@id': p.doi ? `https://doi.org/${p.doi}` : p.url ?? (p.id ? `${ID_BASE}publications/#${p.id}` : undefined),
    name: p.title,
    author: p.authors
      ? p.authors.replace(/\s+et al\.?$/, '').split(', ').filter(Boolean).map((name) => ({ '@type': 'Person', name }))
      : undefined,
    datePublished: p.year ? String(p.year) : undefined,
    identifier: p.doi ? `doi:${p.doi}` : undefined,
    sameAs: p.openalex || undefined,
    isPartOf: p.venue ? { '@type': 'Periodical', name: p.venue } : undefined,
    url: p.url,
    genre: p.category ? publicationCategories[p.category] : undefined,
    mentions: p.facilities?.length ? p.facilities.map((id) => ({ '@id': facilityId(id) })) : undefined,
    review: p.status === 'verified'
      ? {
          '@type': 'Review',
          reviewAspect: 'Relevance to CLARIAH',
          reviewBody: 'Checked: this publication is about or enabled by the CLARIAH infrastructure.',
          author: p.checked_by ? { '@type': 'Organization', name: p.checked_by === 'CLARIAH' ? 'CLARIAH-NL' : p.checked_by } : undefined,
          datePublished: p.checked || undefined,
        }
      : undefined,
    creativeWorkStatus: p.status === 'unchecked' ? 'Found automatically, not yet checked' : undefined,
  });
}

/** Wrap one or more nodes in a JSON-LD document. */
export const graph = (nodes: unknown[]) => ({ '@context': 'https://schema.org', '@graph': nodes });
