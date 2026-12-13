// Accessibility check: runs axe-core (WCAG 2.0/2.1/2.2 A and AA rules) on every page of the built site, at desktop
// and mobile width, in headless Chrome. Usage:
//   BASE_PATH=/clariah-website SITE_URL=https://clariah.github.io npx astro build
//   npm run a11y            # serves dist/ under /clariah-website on a local port; set CHROME to another browser path
// Exits with 1 when there are violations. Automated checks find a part of the problems, not all.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const dist = path.resolve('dist');
const base = process.env.BASE_PATH ?? '/clariah-website';
const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.txt': 'text/plain' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (!p.startsWith(base)) { res.writeHead(404).end(); return; }
  p = path.join(dist, p.slice(base.length));
  if (!p.startsWith(dist)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!fs.existsSync(p)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] ?? 'application/octet-stream' }).end(fs.readFileSync(p));
}).listen(0);
const origin = `http://localhost:${server.address().port}${base}`;

const pages = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (f === 'index.html') pages.push(path.relative(dist, d));
  }
})(dist);

const browser = await puppeteer.launch({ executablePath: chrome, headless: true });
const found = [];
for (const width of [1280, 390]) {
  const page = await browser.newPage();
  await page.setViewport({ width, height: 900 });
  for (const p of pages) {
    await page.goto(`${origin}/${p ? `${p}/` : ''}`, { waitUntil: 'networkidle0', timeout: 30000 });
    await page.evaluate(axeSrc);
    const r = await page.evaluate(() =>
      axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })
    );
    for (const v of r.violations) {
      found.push(v);
      console.log(`${width}px /${p}: ${v.id} (${v.impact}) ${v.help}`);
      for (const n of v.nodes.slice(0, 3)) console.log(`    ${n.target.join(' ')}`);
    }
  }
  await page.close();
}
await browser.close();
server.close();
console.log(`${pages.length} pages at 1280px and 390px: ${found.length ? `${found.length} violations` : 'no violations'}`);
process.exit(found.length ? 1 : 0);
