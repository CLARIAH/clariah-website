// schema.org JSON-LD builders. Used for <script type="application/ld+json"> in pages,
// for the /api/*.json exports and (indirectly) for llms-full.txt.
// See docs/data-model.md for the mapping.
import type { CollectionEntry } from 'astro:content';
import { data, resolve } from './data';
import { site as siteInfo } from '../data/site';

const SITE = (import.meta.env.SITE ?? 'https://clariah.nl').replace(/\/$/, '');
const BASE = (import.meta.env.BASE_URL ?? '/').replace(/\/?$/, '/');

/** Absolute URL for an internal path, e.g. abs('projects/sshoc-nl/'). */
export const abs = (path = '') => (/^https?:/.test(path) ? path : SITE + BASE + path.replace(/^\//, ''));
const ymd = (d?: Date) => (d ? d.toISOString().slice(0, 10) : undefined);
const clean = <T extends Record<string, unknown>>(o: T): T =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0))) as T;

export const CLARIAH_ID = abs('#organization');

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
export const orgId = (id: string) => abs(`about/partners/#${id}`);
export const personId = (id: string) => abs(`about/organisation/#${id}`);
export const projectId = (id: string) => abs(`projects/${id}/`);
export const themeId = (id: string) => abs(`projects/#${id}`);
export const facilityId = (id: string) => abs(`facilities/#${id}`);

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
    memberOf: d.partner ? { '@id': CLARIAH_ID } : undefined,
    address: { '@type': 'PostalAddress', addressCountry: d.country },
  });
}

export async function personLd(p: CollectionEntry<'people'>) {
  const d = p.data;
  const db = await data();
  const org = resolve(db.maps.organisations, d.organisation)[0];
  return clean({
    '@type': 'Person',
    '@id': personId(p.id),
    name: d.name,
    jobTitle: d.role,
    description: p.body?.trim() || undefined,
    affiliation: org ? { '@id': orgId(org.id), name: org.data.name } : d.affiliation,
    worksFor: d.group !== 'former' ? { '@id': CLARIAH_ID } : undefined,
    email: d.email,
    identifier: d.orcid,
    sameAs: d.orcid ? [d.orcid] : undefined,
    image: d.photo ? abs(d.photo) : undefined,
    memberOf: d.projects.map((r) => ({ '@id': projectId(r.id) })),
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
    url: projectId(p.id),
    sameAs: d.website ? [d.website] : undefined,
    identifier: [d.grant_id ? `NWO:${d.grant_id}` : undefined, d.raid].filter(Boolean),
    parentOrganization: d.parent ? { '@id': projectId(d.parent.id) } : undefined,
    funder: funder ? { '@id': orgId(funder.id), name: funder.data.name } : undefined,
    funding: d.scheme ? { '@type': 'Grant', name: d.scheme, identifier: d.grant_id } : undefined,
    foundingDate: d.start ? String(d.start) : undefined,
    dissolutionDate: d.end ? String(d.end) : undefined,
    member: [{ '@id': CLARIAH_ID }, ...d.with.map((r) => ({ '@id': orgId(r.id) })), ...d.partners.map((r) => ({ '@id': orgId(r.id) }))],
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
    inDefinedTermSet: abs('projects/#themes'),
  });
}

const facilityType: Record<string, string> = {
  service: 'Service',
  software: 'SoftwareApplication',
  dataset: 'Dataset',
  catalogue: 'DataCatalog',
};

export function facilityLd(f: CollectionEntry<'facilities'>) {
  const d = f.data;
  return clean({
    '@type': facilityType[d.type],
    '@id': facilityId(f.id),
    name: d.name,
    description: d.summary,
    url: d.url,
    provider: d.hosts.map((r) => ({ '@id': orgId(r.id) })),
    audience: d.domain ? { '@type': 'Audience', audienceType: d.domain } : undefined,
    featureList: d.can_do,
    category: d.category,
    isPartOf: { '@id': CLARIAH_ID },
  });
}

export function eventLd(e: CollectionEntry<'events'>) {
  const d = e.data;
  return clean({
    '@type': 'Event',
    '@id': abs(`events/${e.id}/`),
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
    image: d.image ? abs(d.image) : undefined,
    url: abs(`events/${e.id}/`),
    offers: d.registration_url ? { '@type': 'Offer', url: d.registration_url } : undefined,
    about: d.projects.map((r) => ({ '@id': projectId(r.id) })),
    keywords: d.categories,
  });
}

export function newsLd(n: CollectionEntry<'news'>) {
  const d = n.data;
  return clean({
    '@type': 'NewsArticle',
    '@id': abs(`news/${n.id}/`),
    headline: d.title,
    description: d.description,
    datePublished: ymd(d.date),
    author: d.author ? { '@type': 'Person', name: d.author } : { '@id': CLARIAH_ID },
    publisher: { '@id': CLARIAH_ID },
    image: d.image ? abs(d.image) : undefined,
    url: abs(`news/${n.id}/`),
    about: d.projects.map((r) => ({ '@id': projectId(r.id) })),
    keywords: d.tags,
  });
}

export function fundingLd(c: CollectionEntry<'funding'>) {
  const d = c.data;
  return clean({
    '@type': 'Grant',
    '@id': abs(`funding/#${c.id}`),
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

export type Publication = {
  title: string; authors: string; year?: number; doi?: string; url?: string; venue?: string; type?: string;
};

export function publicationLd(p: Publication) {
  return clean({
    '@type': 'ScholarlyArticle',
    '@id': p.doi ? `https://doi.org/${p.doi}` : p.url,
    name: p.title,
    author: p.authors ? p.authors.split(', ').map((name) => ({ '@type': 'Person', name })) : undefined,
    datePublished: p.year ? String(p.year) : undefined,
    identifier: p.doi ? `doi:${p.doi}` : undefined,
    isPartOf: p.venue ? { '@type': 'Periodical', name: p.venue } : undefined,
    url: p.url,
  });
}

/** Wrap one or more nodes in a JSON-LD document. */
export const graph = (nodes: unknown[]) => ({ '@context': 'https://schema.org', '@graph': nodes });
