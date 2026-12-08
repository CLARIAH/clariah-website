// Publications: one file per publication (src/content/publications), checked in Pages CMS.
// Provenance of the searches and facility lists: src/data/publication-sources.json (written by the harvester).
// Citations (OpenAlex): src/data/publication-citations.json, also written by the harvester.
// See docs/publications/README.md.
import { getCollection } from 'astro:content';
import sources from '../data/publication-sources.json';
import citationData from '../data/publication-citations.json';
import type { Publication } from './jsonld';

export const SHOWN = new Set(['verified', 'unchecked']);

export type Citations = { openalex: string; cited_by: number; by_year: Record<string, number> };
const citationItems = citationData.items as Record<string, Citations>;
/** Citations of the items in the Zotero groups (merged in on the publications page), keyed by DOI. */
export const zoteroCitations = (citationData.zotero ?? {}) as Record<string, Citations>;
export const citationsMeta = { updated: citationData.updated, source: citationData.source, ok: citationData.ok };

/** Total citations of a set of publications. A work that appears twice (e.g. two DOIs that OpenAlex treats as
 *  one work) counts once. */
export function citationTotal(items: { citations?: Citations }[]) {
  const seen = new Map<string, number>();
  for (const p of items) if (p.citations) seen.set(p.citations.openalex, p.citations.cited_by);
  return [...seen.values()].reduce((a, b) => a + b, 0);
}

export async function publications() {
  const all = await getCollection('publications');
  const items: (Publication & { id: string; found_by: string[]; citations?: Citations })[] = all
    .filter((e) => SHOWN.has(e.data.status))
    .map((e) => ({ id: e.id, ...e.data, citations: citationItems[e.id] }))
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || a.title.localeCompare(b.title));
  const count = (st: string) => all.filter((e) => e.data.status === st).length;
  const summary = {
    total: all.length,
    verified: count('verified'),
    unchecked: count('unchecked'),
    candidate: count('candidate'),
    rejected: count('rejected'),
    // Harvested publications and the Zotero items together; a work counts once.
    citations: citationTotal([...items, ...Object.values(zoteroCitations).map((c) => ({ citations: c }))]),
    with_citation_data: new Set([...items.flatMap((p) => (p.citations ? [p.citations.openalex] : [])),
      ...Object.values(zoteroCitations).map((c) => c.openalex)]).size,
  };
  return { items, summary, sources, citations: citationsMeta };
}
