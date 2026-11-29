// Normalises IIIF Presentation 2.x and 3.x manifests into one small model, and builds
// IIIF Image API URLs (2.x and 3.x both accept the `!w,h` best-fit size form).

export function langValues(v) {
  if (v == null) return [];
  if (typeof v === 'string' || typeof v === 'number') return [String(v)];
  if (Array.isArray(v)) {
    // Presentation 2 language-tagged values: [{ '@language': 'sv', '@value': … }, { '@language': 'en', … }].
    // Keep one language (English, then untagged, then the first) instead of repeating every translation.
    if (v.length > 1 && v.every((x) => x && typeof x === 'object' && '@value' in x)) {
      const lang = (x) => x['@language'] || '';
      const pick = ['en', ''].find((l) => v.some((x) => lang(x) === l || (l === 'en' && lang(x).startsWith('en-'))));
      const chosen = pick === undefined ? v.filter((x) => lang(x) === lang(v[0])) : v.filter((x) => lang(x) === pick || (pick === 'en' && lang(x).startsWith('en-')));
      return chosen.flatMap(langValues);
    }
    return v.flatMap(langValues);
  }
  if (typeof v === 'object') {
    if ('@value' in v) return langValues(v['@value']);
    if ('value' in v && !('en' in v) && !('none' in v)) return langValues(v.value);
    const keys = Object.keys(v);
    if (!keys.length) return [];
    const pick = ['en', 'none', '@none'].find((k) => k in v) || keys[0];
    return langValues(v[pick]);
  }
  return [];
}

const text = (v) => langValues(v).join(' ').trim();
const firstText = (v) => (langValues(v)[0] || '').trim(); // titles and labels: one value, not every translation
const arr = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const idOf = (o) => (typeof o === 'string' ? o : o?.id || o?.['@id'] || '');
const httpOnly = (u) => (/^https?:\/\//i.test(u || '') ? u : '');

export function serviceInfo(service) {
  const list = arr(service);
  for (const s of list) {
    const id = httpOnly(idOf(s));
    if (!id) continue;
    const ctx = JSON.stringify(s['@context'] || '');
    const type = String(s.type || s['@type'] || '');
    const prof = JSON.stringify(s.profile || '');
    if (/image\/3|ImageService3/.test(`${ctx}${type}`)) return { base: id.replace(/\/$/, ''), version: 3 };
    if (/image\/2|ImageService2|image\/1|ImageService1/.test(`${ctx}${type}${prof}`) || '@id' in s || /iiif/i.test(`${ctx}${prof}`)) {
      return { base: id.replace(/\/$/, ''), version: 2 };
    }
  }
  return null;
}

export const imageUrl = (base, size) => `${base}/full/${size}/0/default.jpg`;
export const bestFit = (base, w, h = w) => imageUrl(base, `!${w},${h}`);

// Some image servers only answer a fixed set of sizes and return 403 for the rest (checked
// 2026-11-28 against the Art Institute: `300,`, `!400,400`, `full/full` and widths above 2328
// are refused; 145, 200, 291, 400, 582, 600, 843, 1164, 1686 and 2328 work).
// Per IIIF, only the sizes in info.json `sizes` are guaranteed, so for such hosts pick from a list.
const HOST_RULES = {
  'www.artic.edu': { widths: [200, 400, 600, 843, 1686], noFull: true },
  // New York Public Library (checked 2026-11-29): `full/450,` works, `full/500,` and anything
  // larger, `!1000,1000`, `full/max` and `full/full` are refused (403/400). Tiles work.
  'iiif.nypl.org': { max: 400, noFull: true },
};
const hostRule = (base) => { try { return HOST_RULES[new URL(base).host]; } catch { return undefined; } };

// URL for an image about `target` px on its long side. `dims` ({ width, height }) lets us avoid
// asking for more than the image has: Image API 3 answers 400 to an upscale without `^`.
export function sizedUrl(service, target, dims = {}) {
  const { base, version } = service;
  const rule = hostRule(base);
  if (rule) {
    const w = rule.widths
      ? rule.widths.find((x) => x >= target) || rule.widths[rule.widths.length - 1]
      : Math.min(target, rule.max);
    return imageUrl(base, `${w},`);
  }
  const long = Math.max(dims.width || 0, dims.height || 0);
  if (long && target >= long) return imageUrl(base, version === 3 ? 'max' : 'full');
  return bestFit(base, target);
}

// The original-size URL, or null when the host refuses it.
export function fullSizeUrl(service) {
  if (hostRule(service.base)?.noFull) return null;
  return imageUrl(service.base, service.version === 3 ? 'max' : 'full');
}

function linkList(m) {
  const links = [];
  const add = (label, v) => arr(v).forEach((x) => {
    const u = httpOnly(idOf(x));
    if (u) links.push({ label: text(x?.label) || label, url: u, format: x?.format || x?.['@format'] || '' });
  });
  add('Source page', m.homepage);
  add('Source page', m.related);
  add('Related', m.seeAlso);
  add('Rendering', m.rendering);
  const seen = new Set();
  return links.filter((l) => (seen.has(l.url) ? false : seen.add(l.url)));
}

function v3Body(canvas) {
  const page = arr(canvas.items)[0];
  const anno = arr(page?.items).find((a) => (a.motivation || '') === 'painting') || arr(page?.items)[0];
  let body = arr(anno?.body)[0];
  if (body?.type === 'Choice') body = arr(body.items)[0];
  return body;
}

function canvasFrom(c, i, v3) {
  let res;
  if (v3) res = v3Body(c);
  else res = arr(c.images)[0]?.resource;
  if (res?.['@type'] === 'oa:Choice') res = arr(res.default)[0] || arr(res.item)[0];
  const svc = serviceInfo(res?.service);
  const direct = httpOnly(idOf(res));
  const thumbRaw = arr(c.thumbnail)[0];
  const dims = { width: c.width || res?.width || 0, height: c.height || res?.height || 0 };
  const thumbSvc = serviceInfo(thumbRaw?.service);
  const thumb = httpOnly(idOf(thumbRaw)) || (thumbSvc ? sizedUrl(thumbSvc, 200) : '')
    || (svc ? sizedUrl(svc, 200, dims) : direct);
  return {
    id: idOf(c) || String(i),
    label: firstText(c.label) || `Image ${i + 1}`,
    width: c.width || res?.width || 0,
    height: c.height || res?.height || 0,
    service: svc,
    image: direct,
    thumb,
    mediaType: res?.type || res?.['@type'] || '',
    format: res?.format || '',
  };
}

export function normalizeManifest(m, url) {
  const type = String(m.type || m['@type'] || '');
  const v3 = type === 'Manifest' || type === 'Collection' || String(m['@context'] || '').includes('/presentation/3');
  const isCollection = /Collection/.test(type);
  const metadata = arr(m.metadata).map((p) => ({ label: text(p.label), values: langValues(p.value) })).filter((p) => p.label && p.values.length);
  const canvases = isCollection ? [] : v3
    ? arr(m.items).map((c, i) => canvasFrom(c, i, true))
    : arr(m.sequences)[0] ? arr(arr(m.sequences)[0].canvases).map((c, i) => canvasFrom(c, i, false)) : [];
  const provider = arr(m.provider)[0];
  const logoSrc = v3 ? arr(provider?.logo)[0] : m.logo;
  const attribution = v3 ? text(m.requiredStatement?.value) : text(m.attribution);
  // Some manifests (Smithsonian) use an identifier as the label and keep the real title in metadata.
  const label = firstText(m.label);
  const metaTitle = metadata.find((p) => /^title$/i.test(p.label))?.values[0];
  const title = metaTitle && (!label || (!/\s/.test(label) && /\d/.test(label))) ? metaTitle : label;
  return {
    url,
    version: v3 ? 3 : 2,
    isCollection,
    title: title || url,
    summary: text(v3 ? m.summary : m.description),
    metadata,
    rights: httpOnly(idOf(v3 ? m.rights : m.license) || ''),
    attribution,
    attributionLabel: v3 ? text(m.requiredStatement?.label) : '',
    provider: provider ? { name: text(provider.label), url: httpOnly(idOf(arr(provider.homepage)[0])) } : null,
    logo: httpOnly(idOf(logoSrc)) || (serviceInfo(logoSrc?.service) ? bestFit(serviceInfo(logoSrc.service).base, 200) : ''),
    links: linkList(m),
    direction: m.viewingDirection || '',
    canvases,
    children: isCollection ? arr(m.manifests).concat(arr(m.items)).map((x) => ({ url: httpOnly(idOf(x)), title: text(x.label) })).filter((x) => x.url) : [],
  };
}

export async function loadManifest(url, signal) {
  let r;
  try {
    const timeout = AbortSignal.timeout(30000);
    r = await fetch(url, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout, headers: { Accept: 'application/json, application/ld+json' } });
  } catch (e) {
    if (e.name === 'AbortError' && signal?.aborted) throw e;
    if (e.name === 'TimeoutError') throw new Error('The manifest server took more than 30 seconds to answer. Try again in a moment.');
    throw new Error('Could not reach that manifest. The address may be wrong, or the server does not allow requests from other sites (CORS).');
  }
  if (!r.ok) throw new Error(`The manifest server answered HTTP ${r.status}.`);
  let json;
  try { json = await r.json(); } catch { throw new Error('That URL did not return JSON.'); }
  if (!/Manifest|Collection/.test(String(json.type || json['@type']))) throw new Error('That JSON is not a IIIF manifest.');
  return normalizeManifest(json, url);
}
