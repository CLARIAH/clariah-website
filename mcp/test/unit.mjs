// Offline unit tests for the MCP server and HTTP handler (reads from ../dist/ when built).
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDataSource, handleMessage } from '../src/server.js';
import { createFetchHandler } from '../src/http.js';

const distDir = resolve(dirname(fileURLToPath(import.meta.url)), '../../dist');
const hasDist = existsSync(resolve(distDir, 'api/index.json'));

let fetchCount = 0;
const fixtureGraphs = {
  'api/organisations.json': { '@graph': [{ '@type': 'ResearchOrganization', '@id': 'https://clariah.nl/#organization', name: 'CLARIAH-NL', description: 'National infrastructure' }] },
  'api/people.json': { '@graph': [] },
  'api/projects.json': { '@graph': [{ '@type': 'ResearchProject', '@id': 'https://clariah.nl/projects/sign/', name: 'SIGN', url: 'https://clariah.nl/projects/sign/' }] },
  'api/themes.json': { '@graph': [] },
  'api/facilities.json': { '@graph': [{ '@type': 'SoftwareApplication', '@id': 'https://clariah.nl/facilities/#media-suite', name: 'CLARIAH Media Suite', description: 'Audiovisual research', url: 'https://mediasuite.clariah.nl/' }] },
  'api/labs.json': { '@graph': [{ '@type': 'ResearchOrganization', '@id': 'https://clariah.nl/labs/#cdh-utrecht', name: 'Centre for Digital Humanities', alternateName: 'CDH', description: 'Local DH support', url: 'https://cdh.uu.nl/', location: { address: { addressLocality: 'Utrecht' } }, knowsAbout: ['Training'], makesOffer: [{ name: 'advice' }] }] },
  'api/events.json': { '@graph': [
    { '@type': 'Event', '@id': 'https://clariah.nl/events/design-day/', name: 'Interface Design Workshop', startDate: '2027-05-01', description: 'A workshop about interface design', url: 'https://clariah.nl/events/design-day/' },
    { '@type': 'Event', '@id': 'https://clariah.nl/events/sign-day/', name: 'SIGN Symposium', startDate: '2027-06-01', about: [{ '@id': 'https://clariah.nl/projects/sign/' }], url: 'https://clariah.nl/events/sign-day/' },
  ] },
  'api/news.json': { '@graph': [] },
  'api/stories.json': { '@graph': [{ '@type': 'Article', '@id': 'https://clariah.nl/stories/test/', headline: 'Researcher Portrait', description: 'Using Media Suite', genre: 'interview', datePublished: '2026-12-01', url: 'https://clariah.nl/stories/test/', about: [{ '@type': 'Person', name: 'Jane Doe' }] }] },
  'api/funding.json': { '@graph': [] },
  'api/documents.json': { '@graph': [] },
  'api/publications.json': { '@graph': [] },
};

const mockFetch = (useDist) => async (u) => {
  fetchCount++;
  const rel = u.replace(/^https?:\/\/[^/]+\/(?:clariah-website\/)?/, '');
  if (useDist) {
    const file = resolve(distDir, rel);
    if (!existsSync(file)) return new Response('Not found', { status: 404 });
    return new Response(readFileSync(file, 'utf8'), { status: 200 });
  }
  if (rel === 'llms.txt') return new Response('# CLARIAH-NL', { status: 200 });
  const body = fixtureGraphs[rel];
  return body ? new Response(JSON.stringify(body), { status: 200 }) : new Response('Not found', { status: 404 });
};

// 1. Fixture tests (always run)
const ds = createDataSource('https://example.test', mockFetch(false));
// Concurrent load() deduplicates upstream fetches (12 collections + llms.txt = 13)
await Promise.all([ds.load(), ds.load(), ds.load()]);
assert.equal(fetchCount, 13, 'concurrent load() must deduplicate upstream requests');

// Word-boundary project matching: "sign" must not match "design"
const evRes = await handleMessage({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'list_events', arguments: { project: 'sign', when: 'all' } } }, ds);
assert.equal(evRes.result.structuredContent.results.length, 1);
assert.equal(evRes.result.structuredContent.results[0].title, 'SIGN Symposium');

// Stemming must not collapse short stems like "nations" -> "n"
const stemRes = await handleMessage({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'search', arguments: { query: 'nations' } } }, ds);
assert.equal(stemRes.result.structuredContent.results.length, 0);

// Labs and stories are indexed and searchable
const labRes = await handleMessage({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'search', arguments: { query: 'Utrecht', collections: ['labs'] } } }, ds);
assert.equal(labRes.result.structuredContent.results.length, 1);
const storyRes = await handleMessage({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'search', arguments: { query: 'Jane Doe', collections: ['stories'] } } }, ds);
assert.equal(storyRes.result.structuredContent.results.length, 1);

// Missing id in get_details returns clean isError without throwing TypeError
const badId = await handleMessage({ jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'get_details', arguments: {} } }, ds);
assert.equal(badId.result.isError, true);
assert.doesNotMatch(badId.result.content[0].text, /TypeError/);

// Negative limit clamps to >= 1 instead of slicing from end
const negLimit = await handleMessage({ jsonrpc: '2.0', id: 6, method: 'tools/call', params: { name: 'search', arguments: { query: 'audiovisual', limit: -1 } } }, ds);
assert.equal(negLimit.result.structuredContent.results.length, 1);

// Empty JSON-RPC batch returns 400 Invalid Request (-32600)
const handler = createFetchHandler({ site: 'https://example.test' });
const emptyBatch = await handler(new Request('http://x/mcp', { method: 'POST', body: '[]', headers: { 'Content-Type': 'application/json' } }));
assert.equal(emptyBatch.status, 400);
assert.equal((await emptyBatch.json()).error.code, -32600);

// 2. Built-dist integration check when ../dist exists
if (hasDist) {
  const distDs = createDataSource('https://clariah.github.io/clariah-website', mockFetch(true));
  const labs = await handleMessage({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'search', arguments: { query: 'Amsterdam', collections: ['labs'] } } }, distDs);
  assert.ok(labs.result.structuredContent.results.length >= 1, 'built dist labs searchable');
  const ms = await handleMessage({ jsonrpc: '2.0', id: 8, method: 'tools/call', params: { name: 'get_details', arguments: { id: 'media-suite' } } }, distDs);
  assert.equal(ms.result.isError, undefined);
}

console.log('ok   MCP unit tests passed' + (hasDist ? ' (including built dist)' : ''));
