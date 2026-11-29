// Shared by the sampling scripts: fetch helpers and the per-manifest check.
import { normalizeManifest, sizedUrl, fullSizeUrl } from '../src/lib/iiif.js';

export const H = { headers: { Accept: 'application/json, application/ld+json', Origin: 'https://iiif.glosse.me' } };
export const getJson = async (u) => { const r = await fetch(u, { ...H, signal: AbortSignal.timeout(45000) }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); };
export const code = async (u) => { try { const r = await fetch(u, { ...H, signal: AbortSignal.timeout(45000) }); await r.arrayBuffer(); return r.status; } catch { return 'err'; } };
export const idOf = (o) => (typeof o === 'string' ? o : o?.id || o?.['@id'] || '');
export const arr = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);

export async function checkManifest(url) {
  const row = { url };
  try {
    const m = normalizeManifest(await getJson(url), url);
    const c = m.canvases[0];
    Object.assign(row, { title: m.title.slice(0, 48), v: `P${m.version}`, pages: m.canvases.length, coll: m.isCollection || undefined });
    if (c?.service) {
      const d = { width: c.width, height: c.height };
      row.api = c.service.version;
      row.info = await code(`${c.service.base}/info.json`);
      row.thumb = await code(c.thumb);
      row.s1000 = await code(sizedUrl(c.service, 1000, d));
      const full = fullSizeUrl(c.service);
      row.full = full ? await code(full) : 'n/a';
    } else if (!m.isCollection) {
      row.api = c?.image ? 'plain image' : 'none';
      if (c?.image) row.image = await code(c.image);
    }
  } catch (e) { row.error = e.name === 'TimeoutError' ? 'timeout' : String(e.message || e); }
  return row;
}

