#!/usr/bin/env node
// Fetches N items from every search provider in src/providers and checks what the app would
// request for each: the provider thumbnail, the manifest, the first canvas thumbnail, the
// item-page size links and fallback, an OpenSeadragon-style tile, and info.json.
//   node scripts/sample-sources.mjs [count=5] [query]
import { providers } from '../src/providers/index.js';
import { normalizeManifest, sizedUrl, fullSizeUrl } from '../src/lib/iiif.js';

const N = Number(process.argv[2]) || 5;
const query = process.argv[3] ?? '';

async function status(url) {
  try {
    const r = await fetch(url, { headers: { Origin: 'https://iiif.glosse.me' }, signal: AbortSignal.timeout(45000) });
    await r.arrayBuffer();
    return r.status;
  } catch (e) { return e.name === 'TimeoutError' ? 'timeout' : 'err'; }
}

for (const p of providers) {
  console.log(`\n## ${p.name} (${p.id})`);
  let res;
  try { res = await p.search({ q: query, page: 1, publicOnly: true }); } catch (e) { console.log('search failed:', e.message); continue; }
  console.log(`search ok: ${res.total} total, ${res.items.length} on page 1`);
  for (const it of res.items.slice(0, N)) {
    const row = { title: it.title.slice(0, 50), id: it.id, url: it.manifestUrl, thumb: await status(it.thumbnail) };
    try {
      const r = await fetch(it.manifestUrl, { headers: { Origin: 'https://iiif.glosse.me' }, signal: AbortSignal.timeout(45000) });
      row.manifest = r.status;
      if (r.ok) {
        const m = normalizeManifest(await r.json(), it.manifestUrl);
        const c = m.canvases[0];
        row.v = `P${m.version}`;
        row.canvases = m.canvases.length;
        if (c?.service) {
          const b = c.service.base;
          row.api = c.service.version;
          row.info = await status(`${b}/info.json`);
          row.cthumb = await status(c.thumb);
          const dims = { width: c.width, height: c.height };
          row.s400 = await status(sizedUrl(c.service, 400, dims));
          row.s1000 = await status(sizedUrl(c.service, 1000, dims));
          row.s2000 = await status(sizedUrl(c.service, 2000, dims));
          row.s1400 = await status(sizedUrl(c.service, 1400, dims)); // zoom fallback
          const full = fullSizeUrl(c.service);
          row.full = full ? await status(full) : 'n/a';
          row.tile = await status(`${b}/0,0,256,256/256,/0/default.jpg`);
        } else row.api = 'none';
      }
    } catch (e) { row.manifest = e.name === 'TimeoutError' ? 'timeout' : 'err'; }
    console.log(JSON.stringify(row));
  }
}
