// Cloudflare Workers entry point. Configure the data source with the CLARIAH_SITE variable (wrangler.toml).
import { createFetchHandler } from './http.js';

let handler;
export default {
  fetch(request, env) {
    handler ??= createFetchHandler({ site: env.CLARIAH_SITE });
    return handler(request);
  },
};
