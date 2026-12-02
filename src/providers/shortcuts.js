// Sources with a predictable manifest URL, usable as /item/<id>/<record id> without a search
// provider. Each pattern was fetched on 2026-12-02 and returned a Presentation manifest with
// `Access-Control-Allow-Origin` set. `segments` is how many path parts make up the record id.
export const shortcutSources = [
  { id: 'wellcome', name: 'Wellcome Collection', example: 'b22396147', segments: 1,
    manifestFor: (id) => `https://iiif.wellcomecollection.org/presentation/v2/${encodeURIComponent(id)}` },
  { id: 'smithsonian', name: 'Smithsonian', example: 'FS-8106_01', segments: 1,
    manifestFor: (id) => `https://ids.si.edu/ids/manifest/${encodeURIComponent(id)}` },
  { id: 'cambridge', name: 'Cambridge Digital Library', example: 'MS-ADD-00572', segments: 1,
    manifestFor: (id) => `https://cudl.lib.cam.ac.uk/iiif/${encodeURIComponent(id)}` },
  { id: 'bsb', name: 'Bavarian State Library', example: 'bsb12188572', segments: 1,
    manifestFor: (id) => `https://api.digitale-sammlungen.de/iiif/presentation/v2/${encodeURIComponent(id)}/manifest` },
  { id: 'europeana', name: 'Europeana', example: '91609/SMVK_VKM_fotografi_1991944', segments: 2,
    manifestFor: (id) => `https://iiif.europeana.eu/presentation/${id.split('/').map(encodeURIComponent).join('/')}/manifest` },
  { id: 'princeton', name: 'Princeton University Library', example: '41b488bd-e905-4e03-b924-1adf70486fb5', segments: 1,
    manifestFor: (id) => `https://figgy.princeton.edu/concern/scanned_resources/${encodeURIComponent(id)}/manifest` },
  { id: 'nypl', name: 'New York Public Library', example: '0e641010-c5c4-012f-477d-58d385a7bc34', segments: 1,
    manifestFor: (id) => `https://api-collections.nypl.org/manifests/${encodeURIComponent(id)}` },
];
