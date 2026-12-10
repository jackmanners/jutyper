// Dumb encrypted-blob relay for jutyper sync. Cloudflare Worker + KV.
// It never sees keys or plaintext: clients PUT/GET opaque AES-GCM bytes under a 128-bit id derived from their secret.
//
// Deploy (free, ~2 min, dashboard only):
//  1. dash.cloudflare.com -> Workers & Pages -> Create -> Hello World -> Deploy, then Edit code and paste this file.
//  2. Storage & Databases -> KV -> Create a namespace (any name).
//  3. Worker -> Settings -> Bindings -> Add -> KV namespace -> variable name: KV -> pick that namespace.
//  4. Your relay URL is https://<name>.<you>.workers.dev  (use it in the app's "sync" command).
// ponytail: free KV allows ~1000 writes/day; the client throttles to ~1 write/min and skips no-op writes.
const MAX = 10e6;
const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,PUT,OPTIONS',
};
const res = (body, status = 200) => new Response(body, { status, headers: cors });

export default {
  async fetch(req, env) {
    if (req.method == 'OPTIONS') return res(null, 204);
    const id = new URL(req.url).pathname.slice(1);
    if (!/^[0-9a-f]{32}$/.test(id)) return res('bad id', 400);
    if (req.method == 'GET') {
      const b = await env.KV.get(id, 'arrayBuffer');
      return b ? res(b) : res(null, 404);
    }
    if (req.method == 'PUT') {
      const b = await req.arrayBuffer();
      if (b.byteLength > MAX) return res('too big', 413);
      await env.KV.put(id, b);
      return res(null, 204);
    }
    return res(null, 405);
  },
};
