// Streamable HTTP transport (MCP spec), stateless, as a web-standard fetch handler:
// usable in Cloudflare Workers, Deno, Bun, and in Node via node-server.js.
import { createDataSource, handleMessage, SERVER_NAME, SERVER_VERSION } from './server.js';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id, MCP-Protocol-Version',
};
const json = (body, status = 200, extra = {}) =>
  new Response(body === null ? null : JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json', ...extra } });

export function createFetchHandler({ site } = {}) {
  const ds = createDataSource(site);
  return async function fetchHandler(request) {
    // Accept /mcp, /mcp/ and (for POST) the root, so a pasted address with or without /mcp or a trailing slash works.
    const pathname = new URL(request.url).pathname.replace(/\/+$/, '') || '/';
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

    if (pathname === '/' && request.method === 'GET') {
      return json({
        name: SERVER_NAME, version: SERVER_VERSION,
        description: 'Read-only MCP server with public information about CLARIAH-NL. Add the /mcp URL to your AI assistant.',
        mcp_endpoint: new URL('/mcp', request.url).href, transport: 'streamable-http', data: ds.site,
      });
    }
    const mcpPath = pathname === '/mcp' || (pathname === '/' && request.method === 'POST');
    if (!mcpPath) return json({ error: 'Not found' }, 404);
    // No server-initiated stream: GET is not offered (allowed by the spec).
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405, { Allow: 'POST, OPTIONS' });

    let body;
    try { body = await request.json(); } catch { return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400); }
    const batch = Array.isArray(body);
    if (batch && !body.length) return json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } }, 400);
    const responses = (await Promise.all((batch ? body : [body]).map((m) => handleMessage(m, ds)))).filter(Boolean);
    if (!responses.length) return new Response(null, { status: 202, headers: CORS }); // notifications only
    return json(batch ? responses : responses[0]);
  };
}
