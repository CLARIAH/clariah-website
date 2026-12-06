import type { APIRoute } from 'astro';
import { publications } from '../../lib/publications';
import { site } from '../../data/site';

// Provenance of /api/publications.json: the facility lists and searches it was made from, as data.
// Spec: docs/publications/README.md.
const repo = 'https://github.com/roelandordelman/clariah-website/blob/main';

export const GET: APIRoute = async () => {
  const { summary, sources: pubs } = await publications();
  const body = {
    name: `${site.name} publications: sources`,
    description:
      'How the CLARIAH-NL publication list is made: publication lists kept by core facilities, CLARIAH searches in ' +
      'OpenAlex, OpenAIRE, Semantic Scholar and CORE, and CLARIAH decisions (verified / rejected).',
    documentation: `${repo}/docs/publications/README.md`,
    searches_config: `${repo}/src/data/publication-searches.yml`,
    publications_folder: 'https://github.com/roelandordelman/clariah-website/tree/main/src/content/publications',
    harvested: pubs.harvested,
    complete_through: pubs.complete_through,
    summary,
    lists: pubs.lists,
    searches: pubs.searches,
  };
  return new Response(JSON.stringify(body, null, 1), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
