# CLARIAH-NL MCP server

A read-only [Model Context Protocol](https://modelcontextprotocol.io) server that lets any AI assistant (Claude,
ChatGPT, Lumo, Le Chat, IDE assistants…) answer questions about CLARIAH-NL: core facilities, projects, work areas,
events, news, funding calls, publications, partners and organisation.

It holds **no data of its own**. It reads what the CLARIAH website publishes (`<site>/api/*.json`, schema.org JSON-LD,
and `<site>/llms.txt`), caches it for 15 minutes, and is therefore exactly as current as the last website build.
No dependencies; Node 18+ or any runtime with `fetch`.

## Read and write: two servers, one source

| | CLARIAH MCP (this) | Pages CMS MCP |
|---|---|---|
| For | everyone: researchers, students, other AI services | editors (invited in Pages CMS) |
| Access | public, read-only, no login | sign-in, your repository rights apply |
| Does | answer questions, with links to the website | create and change news, events, people, projects… |
| Data | the published website API | the files in the website and registry repositories |

Both work on the same source: the Git repositories (registry + website). An editor's change via Pages CMS becomes a
commit, the website rebuilds, and this server serves the new information. Editors can add both servers to their
assistant; the public only needs this one.

## Tools

| Tool | What it does |
|---|---|
| `about_clariah` | overview (llms.txt) — start here |
| `search` | keyword search across all collections, with snippets and links |
| `get_details` | full record by id, URL or short name (`media-suite`, `sshoc-nl`) |
| `find_facilities` | core facilities by research activity (TaDiRaH) and access (open / login / restricted) |
| `list_events` | upcoming or past events, per project; internal / by-invitation events are labelled |
| `list_news` | latest news, per project |
| `list_projects` | programmes (SSHOC-NL, Macroscope, PDI-SSH) and projects; work areas |
| `list_funding_calls` | open and upcoming calls, by kind |
| `list_people` | organisation: boards, European coordination, coordination team (no personal contact details) |
| `list_publications` | publications, by keyword and year |

All tools are annotated `readOnlyHint: true`.

Not yet covered: `labs` (DH labs and centres) and `stories`, and the publication fields `category` (about / enabled),
`status` (checked or not) and `found_by`. They are in `/api/*.json` and `llms.txt`; add them to `COLLECTIONS` and the
tools when fine-tuning for production.

## Run

```bash
cd mcp
npm test                                  # smoke test against the live preview (or CLARIAH_SITE=...)
npm start                                 # HTTP: http://localhost:8787/mcp
node src/stdio.js                         # stdio, for clients that start a local process
```

`CLARIAH_SITE` sets the website to read (default: the GitHub Pages preview; later https://clariah.nl).

Local stdio config for an MCP client:

```json
{ "mcpServers": { "clariah": { "command": "node", "args": ["/path/to/clariah-website/mcp/src/stdio.js"] } } }
```

## Host (remote, for Claude / ChatGPT / Lumo connectors)

Chat assistants need a public HTTPS address (Streamable HTTP transport). The server is stateless and fits any
serverless host:

- **Cloudflare Workers** (free tier is ample): `npx wrangler deploy` in this folder (`wrangler.toml`), giving
  `https://clariah-mcp.<account>.workers.dev/mcp`; later a custom domain such as `mcp.clariah.nl`.
- **Node host** (e.g. a SURF or institute VM): `PORT=8787 node src/node-server.js` behind HTTPS.

Then set `mcpUrl` in `src/data/site.ts`, so the website's "In your AI assistant" page shows the address.

Current test deployment: https://clariah-mcp.clariah-mcp.workers.dev/mcp (Cloudflare Workers). Planned production
host: SURF Managed Kubernetes (MKS), as one small stateless container deployed via GitOps (FluxCD).

## Protocol notes

Stateless Streamable HTTP: `POST /mcp` with a JSON-RPC message, answered with `application/json`; notifications get
`202`; `GET /mcp` returns `405` (no server-initiated stream). Protocol versions 2025-11-25, 2025-06-18, 2025-03-26 and
2024-11-05. CORS is open (public, read-only data).
