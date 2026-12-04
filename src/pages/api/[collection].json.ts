// Static JSON exports of every collection as schema.org JSON-LD.
// Used by search engines, a future chatbot and an MCP server. See docs/data-model.md.
import type { APIRoute } from 'astro';
import { collections, build } from '../../lib/api';
import { graph } from '../../lib/jsonld';

export function getStaticPaths() {
  return collections.map((collection) => ({ params: { collection } }));
}

export const GET: APIRoute = async ({ params }) => {
  const nodes = await build(params.collection as (typeof collections)[number]);
  return new Response(JSON.stringify(graph(nodes), null, 1), {
    headers: { 'Content-Type': 'application/ld+json; charset=utf-8' },
  });
};
