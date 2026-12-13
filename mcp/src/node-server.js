#!/usr/bin/env node
// Streamable HTTP server for Node (local testing or any Node host).
// Usage: PORT=8787 CLARIAH_SITE=https://... node src/node-server.js   ->  http://localhost:8787/mcp
import { createServer } from 'node:http';
import { createFetchHandler } from './http.js';

const handler = createFetchHandler({ site: process.env.CLARIAH_SITE });
const port = Number(process.env.PORT ?? 8787);

const MAX_BODY_BYTES = 64 * 1024;

createServer(async (req, res) => {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > MAX_BODY_BYTES) {
      res.writeHead(413, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Payload too large' }));
      req.destroy();
      return;
    }
    chunks.push(c);
  }
  const request = new Request(`http://${req.headers.host ?? 'localhost'}${req.url}`, {
    method: req.method,
    headers: req.headers,
    body: ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : Buffer.concat(chunks),
  });
  const response = await handler(request);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(response.body ? Buffer.from(await response.arrayBuffer()) : undefined);
}).listen(port, () => console.error(`CLARIAH MCP server on http://localhost:${port}/mcp`));
