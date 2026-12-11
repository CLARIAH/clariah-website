import type { APIRoute } from 'astro';
import { collections, build } from '../../lib/api';
import { abs } from '../../lib/jsonld';
import { site } from '../../data/site';
import { version } from '../../lib/version';

export const GET: APIRoute = async () => {
  const endpoints = await Promise.all(
    collections.map(async (c) => ({ name: c, url: abs(`api/${c}.json`), count: (await build(c)).length }))
  );
  const body = {
    name: `${site.name} data`,
    description:
      'Structured data about CLARIAH-NL as schema.org JSON-LD: organisations, people, projects, work areas (themes), core facilities, labs, events, news, stories, funding calls, key documents (roadmaps, requirements) and publications.',
    version,
    generated: new Date().toISOString(),
    license: 'CC BY 4.0',
    documentation: 'https://github.com/CLARIAH/clariah-website/blob/main/docs/data-model.md',
    llms: abs('llms.txt'),
    endpoints,
    publication_sources: abs('api/publication-sources.json'),
    publication_citations: abs('api/publication-citations.json'),
  };
  return new Response(JSON.stringify(body, null, 1), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
