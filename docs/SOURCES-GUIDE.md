# Guide to every source

Checked 2026-11-28 with `scripts/sample-sources.mjs`, `scripts/sample-extras.mjs` and `scripts/sample-collections.mjs`. Each row is one manifest read the way the item page reads it: manifest fetched and parsed, first image's `info.json`, the thumbnail, the 400, 1000 and 1400 px size links, and the full-size link where the host allows one. **These checks run in Node, not a browser.** "ok" means every URL the app would request returned 200. The app itself was exercised in a browser audit (see `docs/TESTING.md`).

Each section says what the source is, how the app reaches it, the quirks that cost time, then up to five items. To re-run: `node scripts/sample-sources.mjs 5`, `node scripts/sample-extras.mjs 5`, `node scripts/sample-collections.mjs 5`.

## Search sources (built into `/search`)

### Victoria and Albert Museum (`vam`)

- API: `https://api.vam.ac.uk/v2/objects/search`; each record carries its manifest URL. Item shortcut: `/item/vam/{systemNumber}`. Terms: [V&A terms and conditions](https://www.vam.ac.uk/info/va-websites-terms-conditions).
- Presentation 2.x, Image API 2.x. Every size works.

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | Textile design | <https://iiif.vam.ac.uk/collections/O507242/manifest.json> | 1 | ok |
| 2 | Textile design | <https://iiif.vam.ac.uk/collections/O507241/manifest.json> | 1 | ok |
| 3 | Textile design | <https://iiif.vam.ac.uk/collections/O507240/manifest.json> | 1 | ok |
| 4 | Textile design | <https://iiif.vam.ac.uk/collections/O507239/manifest.json> | 1 | ok |
| 5 | Textile design | <https://iiif.vam.ac.uk/collections/O507238/manifest.json> | 1 | ok |

### Art Institute of Chicago (`artic`)

- API: `https://api.artic.edu/api/v1/artworks/search` (Elasticsearch DSL; plain `q` only re-ranks). Manifest: `https://api.artic.edu/api/v1/artworks/{id}/manifest.json`. Shortcut: `/item/artic/{id}`. Data CC0 except descriptions (CC-BY 4.0).
- **Image sizes are restricted.** The image server answers 403 to most sizes. Working for `full/{w},`: 145, 200, 291, 400, 582, 600, 843, 1164, 1686, 2328; tiles of width 256 work. Refused: 300, 1000, `!400,400`, `!1000,1000`, `full/full`, `full/max`, and anything above 2328 px wide, including the sizes info.json advertises (4655, 9310). The app uses 400 for search thumbnails and picks from the allowed widths on the item page; there is no full-size link for this host. Deep zoom is unaffected.
- The API and image server answer 403 to the `HeadlessChrome` user agent, so browser tests from the sandbox cannot reach them.

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | The Bedroom | <https://api.artic.edu/api/v1/artworks/28560/manifest.json> | 2 | ok |
| 2 | Buddha Shakyamuni Seated in Meditation (Dhyanamudr | <https://api.artic.edu/api/v1/artworks/21023/manifest.json> | 1 | ok |
| 3 | Paris Street; Rainy Day | <https://api.artic.edu/api/v1/artworks/20684/manifest.json> | 1 | ok |
| 4 | A Sunday on La Grande Jatte — 1884 | <https://api.artic.edu/api/v1/artworks/27992/manifest.json> | 2 | ok |
| 5 | Coronation Stone of Moctezuma Xocoyotzin | <https://api.artic.edu/api/v1/artworks/75644/manifest.json> | 7 | ok |

### Wellcome Collection (`wellcome`)

- API: `https://api.wellcomecollection.org/catalogue/v2/works`; manifest from the `iiif-presentation` location. No item shortcut: a work id is not the b-number.
- Licence varies per item and is shown with each result.
- Some results are multi-part IIIF **Collections** (`sc:Collection`), not manifests; the item page lists their parts. The Collection endpoint returned 503 once.
- The image server answers 403 to the `HeadlessChrome` user agent (the manifest does not).

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | L'homoeopathie à l'Académie de médecine de Belgiqu | <https://iiif.wellcomecollection.org/presentation/v2/b21053613> | 122 | ok |
| 2 | Exercitationes circa utilitatem philosophiae natur | <https://iiif.wellcomecollection.org/presentation/v2/b33275154> | 0 | multi-part IIIF Collection, not a manifest (the item page lists its parts) |
| 3 | Von der Arzneykraft der Phosphorsäure gegen den an | <https://iiif.wellcomecollection.org/presentation/v2/b29291434> | 168 | ok |
| 4 | The treatment of infantile paralysis / by Oskar Vu | <https://iiif.wellcomecollection.org/presentation/v2/b31363052> | 336 | ok |
| 5 | Riflessi sull'innesto della vaccina / [Jacopo Pena | <https://iiif.wellcomecollection.org/presentation/v2/b30367335> | 26 | ok |

### Internet Archive (`archive`)

- API: `https://archive.org/advancedsearch.php`. Manifest: `https://iiif.archive.org/iiif/{id}/manifest.json`. Shortcut: `/item/archive/{id}`.
- Presentation 3.x, Image API 3.x. **Image API 3 returns 400 when asked for a size larger than the image** (no upscaling without `^`); the app clamps sizes to the image size.
- Flaky: some manifests return 500 or time out (the item page shows a clear error after 30 seconds).

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | Librivox M4b Collection Audiobooks Main | <https://iiif.archive.org/iiif/LibrivoxM4bCollectionAudiobooksMain/manifest.json> | 3 | ok |
| 2 | map craft | <https://iiif.archive.org/iiif/amonguscraft_202010/manifest.json> | 7 | ok |
| 3 | Thumbs 12 | <https://iiif.archive.org/iiif/thumbs12/manifest.json> | 4 | ok |
| 4 | Thumbs 02 | <https://iiif.archive.org/iiif/thumbs_02/manifest.json> | ? | manifest HTTP 500 |
| 5 | LibrivoxCDCoverArt35 | <https://iiif.archive.org/iiif/librivoxcCDCoverArt35/manifest.json> | 403 | ok |

Five more from an Internet Archive collection (`https://iiif.archive.org/iiif/the-endlos-museum/collection.json`):

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | Claude Monet — Detail of Clear Morning with Will | <https://iiif.archive.org/iiif/claude-monet-detail-of-clear-morning-with-willows-endlos/manifest.json> | 1 | ok |
| 2 | Wallabia bicolor — by Benjamint444 | <https://iiif.archive.org/iiif/wallabia-bicolor-by-benjamint444-endlos/manifest.json> | 1 | ok |
| 3 | One Dollar from 1862 (Alternative) — by B. Dunca | <https://iiif.archive.org/iiif/one-dollar-from-1862-alternative-by-b.-duncan-columbia-s.c.-printers-for-the-confedera-endlos/manifest.json> | 1 | ok |
| 4 | Inca Art | <https://iiif.archive.org/iiif/inca-art-endlos/manifest.json> | 1 | ok |
| 5 | Jade Dragon - Western Zhou | <https://iiif.archive.org/iiif/jade-dragon-western-zhou-endlos/manifest.json> | 1 | ok |

## Other sources with a list or search endpoint

### Smithsonian Institution

- Manifests: `https://ids.si.edu/ids/manifest/{id}` and `https://iiif.si.edu/manifests/*.json`. The five below are the ones the Smithsonian lists on its own [Mirador page](https://iiif.si.edu/mirador/).
- The manifest label is often only an identifier (`FS-8106_01`); the real title is in the `Title` metadata field. The app now uses it.
- The Smithsonian Open Access API (`api.si.edu`) needs your own key; the shared `DEMO_KEY` was over its rate limit. Not used.
- `iiif.si.edu` manifests drop the CORS header for the `HeadlessChrome` user agent, so browser tests from the sandbox fail there; a normal browser is fine.

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | Adoration of the Christ Child | <https://ids.si.edu/ids/manifest/FS-8106_01> | 1 | ok |
| 2 | Animal Locomotion (plate 319) (Man Throwing a Ba | <https://ids.si.edu/ids/manifest/edanmdm:saam_1984.126.13> | 1 | ok |
| 3 | A RUSTIC GENJI (INAKA GENJI) | <https://iiif.si.edu/manifests/RUSTIC_GENJI.json> | 10 | ok |
| 4 | Eadweard Muybridge Cyanotypes | <https://iiif.si.edu/manifests/muybridge.json> | 772 | ok |
| 5 | Highlights from the Archives of American Art | <https://iiif.si.edu/manifests/AAA_HIGHLIGHTS.json> | 50 | ok |

### Cambridge University Digital Library

- Collection manifest: `https://cudl.lib.cam.ac.uk/iiif/collection/sanskrit` (1595 manifests). Item pattern `https://cudl.lib.cam.ac.uk/iiif/{id}` (a `.json` suffix also works).
- Some manifests list **no images** (not digitised); the item page says so.

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | Pañcāṅga (MS Add.285.67) | <https://cudl.lib.cam.ac.uk/iiif/MS-ADD-00285-00067> | 0 | manifest lists no images |
| 2 | Hitopadeśa (MS Add.572) | <https://cudl.lib.cam.ac.uk/iiif/MS-ADD-00572> | 0 | manifest lists no images |
| 3 | Kalāpustaka (MS Add.864) | <https://cudl.lib.cam.ac.uk/iiif/MS-ADD-00864> | 147 | ok |
| 4 | Divyāvadāna (MS Add.865) | <https://cudl.lib.cam.ac.uk/iiif/MS-ADD-00865> | 0 | manifest lists no images |
| 5 | Aṣṭasāhasrikā Prajñāpāramitā (MS Add.866) | <https://cudl.lib.cam.ac.uk/iiif/MS-ADD-00866> | 410 | ok |

### Bavarian State Library

- Collection: `https://api.digitale-sammlungen.de/iiif/presentation/v2/collection/top` (3,228,993 items, paginated via `next`). Manifest: `https://api.digitale-sammlungen.de/iiif/presentation/v2/{bsbid}/manifest`.

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | Schul- und Reise-Taschen-Wörterbuch der italieni | <https://api.digitale-sammlungen.de/iiif/presentation/v2/bsb12188572/manifest> | 344 | ok |
| 2 | Mandelkern, Solomon: Veteris Testamenti concorda | <https://api.digitale-sammlungen.de/iiif/presentation/v2/bsb12188527/manifest> | 784 | ok |
| 3 | Berichterstatter über die Kanarischen Inseln | <https://api.digitale-sammlungen.de/iiif/presentation/v2/bsb12188526/manifest> | 578 | ok |
| 4 | Duplessis, Georges: Dictionnaire des marques et  | <https://api.digitale-sammlungen.de/iiif/presentation/v2/bsb12188525/manifest> | 122 | ok |
| 5 | Duplessis, Georges: Dictionnaire des marques et  | <https://api.digitale-sammlungen.de/iiif/presentation/v2/bsb12188524/manifest> | 90 | ok |

### Europeana

- Search API with Europeana's public demo key (`wskey=api2demo`), then `https://iiif.europeana.eu/presentation{id}/manifest` (`{id}` starts with `/`). The demo key is rate limited; get your own key for real use. Not built into the app.
- Manifests use plain image URLs from the contributing institution, **not an IIIF image service**, so the item page uses a single-image view (and a fixed-size `<img>` if the host blocks cross-origin use).
- Labels are language-tagged lists; the app takes English first.

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | map, map, map, map, map | <https://iiif.europeana.eu/presentation/91609/SMVK_VKM_fotografi_1991944/manifest> | 1 | ok |
| 2 | map, Map, map | <https://iiif.europeana.eu/presentation/91609/SMVK_VKM_fotografi_113695/manifest> | 2 | ok |
| 3 | map, Map, map | <https://iiif.europeana.eu/presentation/91609/SMVK_VKM_fotografi_113694/manifest> | 2 | ok |
| 4 | map, Map, map | <https://iiif.europeana.eu/presentation/91609/SMVK_VKM_fotografi_112242/manifest> | 2 | ok |
| 5 | map, Map, map | <https://iiif.europeana.eu/presentation/91609/SMVK_VKM_fotografi_112159/manifest> | 2 | ok |

### Princeton University Library

- Figgy catalog JSON `https://figgy.princeton.edu/catalog.json` (open Scanned Resources), then `https://figgy.princeton.edu/concern/scanned_resources/{id}/manifest`.

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | A declaration of truth to Benjamin Hoadly : one  | <https://figgy.princeton.edu/concern/scanned_resources/41b488bd-e905-4e03-b924-1adf70486fb5/manifest> | 46 | ok |
| 2 | Encore vous? Vous etes donc bien pressee? Vous a | <https://figgy.princeton.edu/concern/scanned_resources/5ce9c82b-6a02-49a0-a26d-6fbc039ad9b7/manifest> | 1 | ok |
| 3 | A critical examination of the marquis de Chatell | <https://figgy.princeton.edu/concern/scanned_resources/50958c08-0f74-458d-be8a-4a7dcfba10b4/manifest> | 95 | ok |
| 4 | Boston City Library. | <https://figgy.princeton.edu/concern/scanned_resources/f8487572-730a-422b-a663-69fdc837a87e/manifest> | 2 | ok |
| 5 | Gray, Vincent | <https://figgy.princeton.edu/concern/scanned_resources/1401faaa-cd83-4572-8837-deb9eb3c24d5/manifest> | 74 | ok |

## Sources with one verified example

No list or search endpoint was found or reachable for these, so one manifest each is verified. Their example manifests are in `docs/sources.json`.

### IRHT / Arca (CNRS)

- Your manifest: <https://api.irht.cnrs.fr/ark:/63955/f1x3v4se5m9l/manifest.json>. Presentation 2.x, Image API 2.x, 16 canvases (manifest and `info.json` 200). In the browser audit it loads on the item page with deep zoom and 16 thumbnails. The collection URL in its `within` field (`https://arca.irht.cnrs.fr/315556101/collection.json`) returned 404 ("Service temporairement indisponible").

### Bodleian Libraries (Oxford)

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | Bodleian Library MS. Ind. Inst. Misc. 22 | <https://iiif.bodleian.ox.ac.uk/iiif/manifest/e32a277e-91e2-4a6d-8ba6-cc4bad230410.json> | 84 | failed: thumb err, s1000 503, full 503 |

Passed on early runs; 503 on repeats, likely rate limiting.

### Getty

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | Image 0061 | <https://media.getty.edu/iiif/manifest/4fc71f54-cd9e-4d68-bb33-3866e5deb530> | 1 | failed: full err |

Presentation 3.x, Image API 3.x. The full-size request errored (large image).

### National Gallery of Art (library images)

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | Grandezze della città di Roma antiche e moderne | <https://libraryimage.nga.gov/manifest/mms/99682033504896.json> | 186 | ok |

### University of Edinburgh

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | IIIF manifest for LA-II-210 | <https://librarylabs.ed.ac.uk/iiif/speccollprototype/manifest/be873687/manifest> | 5 | ok |

### University of Manchester Library

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | Sonetti Canzoni e Triomphi (11597) | <https://www.digitalcollections.manchester.ac.uk/iiif/PR-SPCC-11597> | 520 | ok |

### Stanford (PURL)

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | Peter's San Francisco Locator. The Birds-Eye-Vie | <https://purl.stanford.edu/sn904cj3429/iiif/manifest> | 1 | ok |

### Scholastic Commentaries and Texts Archive

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | plaoulcommentary/sorb | <https://scta.info/iiif/plaoulcommentary/sorb/manifest> | 452 | ok |

### CODH (Japan)

| # | Title | Manifest | Pages | Result |
| --- | --- | --- | --- | --- |
| 1 | 伊勢物語絵巻 | <http://codh.rois.ac.jp/pmjt/book/200024363/manifest.json> | 35 | ok |

## Not verified

| Source | Why |
| --- | --- |
| Library of Congress | Manifests return 403 to automated clients. Pattern `https://www.loc.gov/item/{id}/manifest.json`. |
| Harvard Art Museums | Manifest loads; its image server returned 403 for `info.json`. |
| Harvard Library, BnF Gallica | 403 to automated clients. |
| Göttingen | The example ID from a IIIF guide returns 404. |
| The Met | No IIIF manifests. |
| Everything else on the IIIF Consortium member list | Untested. |
