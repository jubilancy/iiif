#!/usr/bin/env node
// For every source in docs/sources.json: follow the example manifest's collection link
// (`within` in Presentation 2, `partOf` in 3), take up to N child manifests, and check each one
// the way the item page reads it (manifest, first image's info.json, size links).
//   node scripts/sample-collections.mjs [count=5] [--only=id,id]
import { readFileSync } from 'node:fs';
import { getJson, idOf, arr, checkManifest } from './_check.mjs';

const N = Number(process.argv.find((a) => /^\d+$/.test(a))) || 5;
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const sources = JSON.parse(readFileSync(new URL('../docs/sources.json', import.meta.url), 'utf8'));
for (const s of sources) {
  if (only.length && !only.includes(s.id)) continue;
  const example = s.examples[0].manifest;
  console.log(`\n## ${s.name} (${s.id})`);
  let list = [];
  let via = '';
  try {
    const m = await getJson(example);
    const link = idOf(arr(m.within)[0]) || idOf(arr(m.partOf).find((p) => /Collection/.test(p.type || p['@type'] || '')) || arr(m.partOf)[0]);
    if (link) {
      via = link;
      const coll = await getJson(link);
      const kids = [...arr(coll.manifests), ...arr(coll.members), ...arr(coll.items)].map(idOf).filter(Boolean);
      list = kids.filter((u) => u !== example).slice(0, N - 1);
    }
  } catch (e) { via = `collection lookup failed: ${e.message}`; }
  const urls = [example, ...list].slice(0, N);
  console.log(`items: ${urls.length}${via ? `  (collection: ${via.slice(0, 90)})` : '  (no collection link in the manifest)'}`);
  for (const u of urls) console.log(JSON.stringify(await checkManifest(u)));
}
