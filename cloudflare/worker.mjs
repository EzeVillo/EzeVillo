import { withRange } from './range.mjs';

// Sólo recibe los videos (`run_worker_first` en wrangler.jsonc); el resto lo sirve Cloudflare directo.
export default {
  async fetch(request, env) {
    return withRange(request, await env.ASSETS.fetch(request));
  },
};
