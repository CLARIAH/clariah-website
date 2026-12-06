// Publications: one file per publication (src/content/publications), checked in Pages CMS.
// Provenance of the searches and facility lists: src/data/publication-sources.json (written by the harvester).
// See docs/publications/README.md.
import { getCollection } from 'astro:content';
import sources from '../data/publication-sources.json';
import type { Publication } from './jsonld';

export const SHOWN = new Set(['verified', 'unchecked']);

export async function publications() {
  const all = await getCollection('publications');
  const items: (Publication & { id: string; found_by: string[] })[] = all
    .filter((e) => SHOWN.has(e.data.status))
    .map((e) => ({ id: e.id, ...e.data }))
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || a.title.localeCompare(b.title));
  const count = (st: string) => all.filter((e) => e.data.status === st).length;
  const summary = {
    total: all.length,
    verified: count('verified'),
    unchecked: count('unchecked'),
    candidate: count('candidate'),
    rejected: count('rejected'),
  };
  return { items, summary, sources };
}
