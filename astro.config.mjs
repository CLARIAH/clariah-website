import { cpSync, existsSync } from 'node:fs';
import { defineConfig, passthroughImageService } from 'astro/config';
import { rehypeLinks } from './src/lib/rehype-links.mjs';

// Images uploaded to the CLARIAH registry (via Pages CMS) are served at /registry/images/.
if (existsSync('registry/images')) cpSync('registry/images', 'public/registry/images', { recursive: true });

// SITE_URL and BASE_PATH are set by the GitHub Actions workflow
// (from actions/configure-pages). Locally they are empty, so the site
// runs at http://localhost:4321/.
// When the site moves to clariah.nl, GitHub Pages reports base "/" automatically.
const site = process.env.SITE_URL || undefined;
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  image: { service: passthroughImageService() },
  markdown: {
    rehypePlugins: [[rehypeLinks, { base }]],
  },
});
