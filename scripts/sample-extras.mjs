#!/usr/bin/env node
// Samples N items from sources that have a list or search endpoint but are not search providers
// in the app, and checks each manifest like the item page reads it.
//   node scripts/sample-extras.mjs [count=5]
import { getJson, checkManifest } from './_check.mjs';

const N = Number(process.argv.find((a) => /^\d+$/.test(a))) || 5;

const sources = [
  {
    name: 'Smithsonian Institution',
    how: 'manifests listed on the Smithsonian\'s own Mirador page (https://iiif.si.edu/mirador/)',
    list: async () => [
      'https://ids.si.edu/ids/manifest/FS-8106_01',
      'https://ids.si.edu/ids/manifest/edanmdm:saam_1984.126.13',
      'https://iiif.si.edu/manifests/RUSTIC_GENJI.json',
      'https://iiif.si.edu/manifests/muybridge.json',
      'https://iiif.si.edu/manifests/AAA_HIGHLIGHTS.json',
    ],
  },
  {
    name: 'Cambridge University Digital Library',
    how: 'collection manifest https://cudl.lib.cam.ac.uk/iiif/collection/sanskrit',
    list: async () => (await getJson('https://cudl.lib.cam.ac.uk/iiif/collection/sanskrit')).manifests.map((m) => m['@id'].replace(/^http:/, 'https:')),
  },
  {
    name: 'Bavarian State Library',
    how: 'collection https://api.digitale-sammlungen.de/iiif/presentation/v2/collection/top',
    list: async () => (await getJson('https://api.digitale-sammlungen.de/iiif/presentation/v2/collection/top')).manifests.map((m) => m['@id']),
  },
  {
    name: 'Europeana',
    how: 'Europeana Search API with the public demo key (wskey=api2demo), open-licence items with media',
    list: async () => (await getJson('https://api.europeana.eu/record/v2/search.json?wskey=api2demo&query=map&rows=10&media=true&reusability=open')).items.map((i) => `https://iiif.europeana.eu/presentation${i.id}/manifest`),
  },
  {
    name: 'Princeton University Library',
    how: 'Figgy catalog JSON, open Scanned Resources',
    list: async () => (await getJson('https://figgy.princeton.edu/catalog.json?q=&per_page=10&f%5Bhuman_readable_type_ssim%5D%5B%5D=Scanned%20Resource&f%5Bvisibility_ssim%5D%5B%5D=open')).data.map((d) => `https://figgy.princeton.edu/concern/scanned_resources/${d.id}/manifest`),
  },
];

for (const s of sources) {
  console.log(`\n## ${s.name}\nvia: ${s.how}`);
  let urls = [];
  try { urls = (await s.list()).slice(0, N); } catch (e) { console.log(`list failed: ${e.message}`); continue; }
  for (const u of urls) console.log(JSON.stringify(await checkManifest(u)));
}
