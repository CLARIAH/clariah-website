// Smoke test: protocol handshake + every tool, against CLARIAH_SITE (default: the live preview).
import { createFetchHandler } from '../src/http.js';

const handler = createFetchHandler({ site: process.env.CLARIAH_SITE });
let n = 0;
async function rpc(method, params, { notify = false } = {}) {
  const body = notify ? { jsonrpc: '2.0', method, params } : { jsonrpc: '2.0', id: ++n, method, params };
  const res = await handler(new Request('http://x/mcp', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }, body: JSON.stringify(body),
  }));
  return { status: res.status, body: res.status === 202 ? null : await res.json() };
}
const check = (ok, label) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) process.exitCode = 1; };

const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'smoke', version: '1' } });
check(init.body.result?.protocolVersion === '2025-06-18', 'initialize negotiates 2025-06-18');
check((await rpc('notifications/initialized', {}, { notify: true })).status === 202, 'notification -> 202');
const tools = (await rpc('tools/list', {})).body.result.tools;
check(tools.length === 10 && tools.every((t) => t.annotations.readOnlyHint), `tools/list: ${tools.map((t) => t.name).join(', ')}`);

const calls = [
  ['about_clariah', {}],
  ['search', { query: 'audiovisual archives' }],
  ['search', { query: 'summer school', collections: ['events'] }],
  ['get_details', { id: 'media-suite' }],
  ['get_details', { id: 'sshoc-nl' }],
  ['find_facilities', { activity: 'analyzing' }],
  ['find_facilities', { access: 'login' }],
  ['list_events', {}],
  ['list_events', { when: 'past', project: 'sshoc-nl', limit: 3 }],
  ['list_events', { include_internal: false }],
  ['list_news', { limit: 3 }],
  ['list_projects', { programme: 'pdi-ssh' }],
  ['list_funding_calls', {}],
  ['list_people', { group: 'Management Board' }],
  ['list_publications', { query: 'speech', limit: 3 }],
];
for (const [name, args] of calls) {
  const r = (await rpc('tools/call', { name, arguments: args })).body.result;
  const text = r.content[0].text;
  check(!r.isError && text.length > 20, `${name} ${JSON.stringify(args)}: ${text.split('\n').find((l) => l.trim()).slice(0, 90)}`);
}
const bad = (await rpc('tools/call', { name: 'get_details', arguments: { id: 'does-not-exist' } })).body.result;
check(bad.isError === true, 'get_details unknown id -> isError');
check((await rpc('foo/bar', {})).body.error?.code === -32601, 'unknown method -> -32601');
const get = await handler(new Request('http://x/mcp'));
check(get.status === 405, 'GET /mcp -> 405');
