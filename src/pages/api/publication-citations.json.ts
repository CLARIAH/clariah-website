import type { APIRoute } from 'astro';
import { publications } from '../../lib/publications';
import { site } from '../../data/site';

// Citations of the publications in /api/publications.json, from OpenAlex. Written by the harvester
// (src/data/publication-citations.json); weekly snapshots in src/data/publication-citations-history.csv.
const repo = 'https://github.com/roelandordelman/clariah-website/blob/main';

export const GET: APIRoute = async () => {
  const { items, summary, citations } = await publications();
  const body = {
    name: `${site.name} publications: citations`,
    description:
      'How often the publications on the CLARIAH-NL publication list are cited, according to OpenAlex. A work ' +
      'counts once in the total, also when it is on the list twice.',
    source: 'OpenAlex (https://openalex.org)',
    updated: citations.updated,
    total: summary.citations,
    publications_with_data: summary.with_citation_data,
    history: `${repo}/src/data/publication-citations-history.csv`,
    documentation: `${repo}/docs/publications/README.md`,
    items: items.filter((p) => p.citations).map((p) => ({
      '@id': p.doi ? `https://doi.org/${p.doi}` : p.url,
      title: p.title,
      year: p.year,
      openalex: `https://openalex.org/${p.citations!.openalex}`,
      cited_by: p.citations!.cited_by,
      cited_by_per_year: p.citations!.by_year,
    })),
  };
  return new Response(JSON.stringify(body, null, 1), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
