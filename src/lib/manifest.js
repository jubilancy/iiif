// Helpers for IIIF Presentation 2.x and 3.x manifests.
import { normalizeManifest } from './iiif.js';

// Summary used by the gallery and collage; built on the same reader as the item page.
export function summarizeManifest(m, url) {
  const n = normalizeManifest(m, url);
  return {
    url,
    title: n.title,
    thumbnail: n.canvases[0]?.thumb || '',
    type: m.type || m['@type'] || '',
    rights: n.rights,
    attribution: n.attribution,
  };
}

const cache = new Map();

export function fetchManifestSummary(url) {
  if (!cache.has(url)) {
    cache.set(url, fetch(url, { signal: AbortSignal.timeout(30000), headers: { Accept: 'application/json, application/ld+json' } })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((m) => {
        const t = m.type || m['@type'];
        if (!/Manifest|Collection/.test(String(t))) throw new Error('Not a IIIF manifest');
        return summarizeManifest(m, url);
      })
      .catch((e) => { cache.delete(url); throw e; }));
  }
  return cache.get(url);
}

// Run async tasks with a concurrency limit; results keep input order.
export async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next; next += 1;
      try { out[i] = { ok: true, value: await fn(items[i], i) }; } catch (e) { out[i] = { ok: false, error: e }; }
    }
  });
  await Promise.all(workers);
  return out;
}

export function buildCollection(items, label = 'Collage', id = '') {
  return {
    '@context': 'http://iiif.io/api/presentation/3/context.json',
    id: id || `urn:uuid:${crypto.randomUUID()}`,
    type: 'Collection',
    label: { en: [label] },
    items: items.map((it) => ({
      id: it.url,
      type: 'Manifest',
      label: { en: [it.title || it.url] },
      ...(it.thumbnail ? { thumbnail: [{ id: it.thumbnail, type: 'Image' }] } : {}),
    })),
  };
}

export function parseManifestLines(text) {
  const seen = new Set();
  return text.split(/\r?\n/).map((l) => l.trim()).filter((l) => /^https?:\/\//i.test(l))
    .filter((l) => (seen.has(l) ? false : seen.add(l)));
}
