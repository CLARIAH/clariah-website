#!/usr/bin/env node
// stdio transport: newline-delimited JSON-RPC on stdin/stdout (for clients that start a local process).
// Usage in an MCP client config: { "command": "npx", "args": ["-y", "clariah-mcp"] }  or  node /path/to/src/stdio.js
import { createInterface } from 'node:readline';
import { createDataSource, handleMessage } from './server.js';

const ds = createDataSource(process.env.CLARIAH_SITE);
const rl = createInterface({ input: process.stdin });
rl.on('line', async (line) => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); } catch {
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n');
    return;
  }
  const out = Array.isArray(msg)
    ? (await Promise.all(msg.map((m) => handleMessage(m, ds)))).filter(Boolean)
    : await handleMessage(msg, ds);
  if (out && (!Array.isArray(out) || out.length)) process.stdout.write(JSON.stringify(out) + '\n');
});
