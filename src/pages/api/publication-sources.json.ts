import type { APIRoute } from 'astro';
import pubs from '../../data/publications.json';
import { site } from '../../data/site';

// Provenance of /api/publications.json: the facility lists and searches it was made from, as data.
// Spec: docs/publications/README.md.
const repo = 'https://github.com/roelandordelman/clariah-website/blob/main';

export const GET: APIRoute = () => {
  const body = {
    name: `${site.name} publications: sources`,
    description:
      'How the CLARIAH-NL publication list is made: publication lists kept by core facilities, CLARIAH searches in ' +
      'OpenAlex, OpenAIRE, Semantic Scholar and CORE, and CLARIAH decisions (verified / rejected).',
    documentation: `${repo}/docs/publications/README.md`,
    searches_config: `${repo}/src/data/publication-searches.yml`,
    decisions_register: `${repo}/src/data/publication-decisions.yml`,
    harvested: pubs.harvested,
    complete_through: pubs.complete_through,
    summary: pubs.summary,
    lists: pubs.lists.map(({ searches, ...l }) => ({ ...l, searches })),
    searches: pubs.searches,
  };
  return new Response(JSON.stringify(body, null, 1), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
