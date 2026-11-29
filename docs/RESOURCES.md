---
title: IIIF resources, sorted and checked
date generated: 2026-11-29
tags: [iiif, resources, manifests, viewers, sources, links]
info: Use when you want a manifest to test with, an embed snippet to copy, or a source to look into next. The unsorted original is RESOURCES-RAW.
category: reference
description: The 90 URLs, embeds and notes from the IIIF links note, sorted into manifests, image URLs, viewers and embeds, pages, art sources to check out, tools and learning resources, with a live check of each.
---

# IIIF resources, sorted and checked

Sorted from your note ([[RESOURCES-RAW]], kept verbatim). **90 unique URLs**: 45 manifest URLs (35 of them Library of Congress), 11 image URLs, 16 viewer or embed URLs, 5 pages, 11 tools and learning links, and 2 favicon URLs dropped as noise (listed in the cleanup notes). Embed snippets are copied exactly from the note.

**How each URL was checked (2026-11-29, Node, not a browser).** Manifests were fetched and read the way the item page reads them (see [[TESTING]]); other URLs got a plain request. "Not verified" means the server blocks automated clients (403, a reCAPTCHA or "making sure you're not a bot" page), not that the link is broken: a normal browser may work. Section 5 and the cleanup notes are my additions.

Quick facts that changed the app: the New York Public Library image server refuses sizes above about 450 px and the Art Institute only answers a fixed set of sizes. The item page now handles both ([[SOURCES-GUIDE]]).

## 1. Manifests

A manifest URL is what you paste into `/item?manifest=…`, `/viewer?manifest=…`, `/theseus?manifest=…` or any IIIF viewer. Several entries in your note carry a doubled query, `…/manifest?manifest=<same URL>`; that suffix is a viewer's own parameter, not part of the manifest, so the clean URL is listed.

### New York Public Library

| Item | Manifest | Check |
| --- | --- | --- |
| Hallow'een [gre]eting. | <https://api-collections.nypl.org/manifests/0e641010-c5c4-012f-477d-58d385a7bc34> | ok: Presentation 3.x, 2 pages, image service ok; works on the item page in a browser |

The URL as it appears in your note (with the doubled `?manifest=`): <https://api-collections.nypl.org/manifests/0e641010-c5c4-012f-477d-58d385a7bc34?manifest=https://api-collections.nypl.org/manifests/0e641010-c5c4-012f-477d-58d385a7bc34>

### Getty

| Item | Manifest | Check |
| --- | --- | --- |
| [John Drew, Jr. and woman] | <https://media.getty.edu/iiif/manifest/3/5691c0b8-c007-49bf-be14-8ca8aacd2e9d> | ok: Presentation 3.x, 1 page, image service ok |
| Orange. Arc Antique | <https://media.getty.edu/iiif/manifest/3f42c199-811f-448d-96ba-80327967efe5?manifest=https://media.getty.edu/iiif/manifest/3f42c199-811f-448d-96ba-80327967efe5> | ok: Presentation 3.x, 1 page, image service ok |

`manifest/<id>` and `manifest/3/<id>` are two paths for the same item (both checked for *Orange. Arc Antique*, Presentation 3.x).

### Victoria and Albert Museum

| Item | Manifest | Check |
| --- | --- | --- |
| The Temptation of Adam | <https://iiif.vam.ac.uk/collections/O1155200/manifest.json> | ok: Presentation 2.x, 2 pages, image service ok |

### Folger Shakespeare Library

| Item | Manifest | Check |
| --- | --- | --- |
| Final concord between William Shakespeare and Henry Johnson (title as served) | <https://digitalcollections.folger.edu/node/89896/manifest> | ok: Presentation 2.x, 2 pages, image service ok |

The note filed this under the heading "The Little Butterfly Book by Friedrich Schnack", but the manifest is a different item. See the cleanup notes.

### IRHT / Biblissima (France)

| Item | Manifest | Check |
| --- | --- | --- |
| France, Paris, fonds principal, 0791 (décor) | <https://api.irht.cnrs.fr/ark:/63955/f1x3v4se5m9l/manifest.json> | ok: Presentation 2.x, 16 pages, image service ok |

This is the manifest behind the Biblissima page listed in section 4 (that page links to it). Your note lists it twice.

### Heidelberg University Library

| Item | Manifest | Check |
| --- | --- | --- |
| Totentanz (1488) | <https://digi.ub.uni-heidelberg.de/diglit/iiif3/totentanz1488/manifest> | empty response to automated clients (not verified) |

Presentation 3 (`iiif3` in the path), per the URL. Your note lists it three times.

### National Library of Wales

| Manifest | Check |
| --- | --- |
| <https://iiif.llyfrgell.cymru/manifests/2.0/4389767/manifest.json?manifest=https://iiif.llyfrgell.cymru/manifests/2.0/4389767/manifest.json> | HTTP 403 to automated clients (not verified) |
| <https://iiif.llyfrgell.cymru/manifests/2.0/4389767/manifest.json> | HTTP 403 to automated clients (not verified) |

The UV embed in your note loads the same item from `https://damsssl.llgc.org.uk/iiif/2.0/4389767/manifest.json` (HTTP 403 to automated clients as well). Title in the embed: "Cardiganshire Constabulary register of criminals".

### Trinity College Dublin

| Manifest | Check |
| --- | --- |
| <https://digitalcollections.tcd.ie/concern/works/hm50tr726/manifest> | reCAPTCHA page for automated clients (not verified) |

### Wellcome Collection (legacy host in the embeds)

The UV embeds use the old Wellcome Library host. It still answers. These two checks are extra, not from your note:

| Manifest | Check |
| --- | --- |
| <https://wellcomelibrary.org/iiif/b18035723/manifest> | ok: Presentation 2.x, 36 pages, "Wunder der Vererbung / von Fritz Bolle."; works on the item page |
| <https://iiif.wellcomecollection.org/presentation/v3/b18035723> | ok: Presentation 3.x, 36 pages (current host, same item) |

### University of Toronto (inside the Mirador embeds)

| Manifest | Check |
| --- | --- |
| <https://iiif.library.utoronto.ca/presentation/v2/hollar:Hollar_a_3008/manifest> | ok: Presentation 2.x, 30 pages, "Mortalium nobilitas [art print] / Wenceslaus Hollar"; works on the item page |

### Library of Congress (35 manifests)

All return HTTP 403 to automated clients, so none could be verified here. They are standard `loc.gov` item and resource manifests; try them in a browser or paste one into `/item?manifest=` to see whether it loads for you. The note filed them under "UV Gallery Viewer" with the tag `explore`.

Resource manifest (also used in the Mirador embed in section 3):

```text
https://www.loc.gov/resource/rbc.2020rosen0979/manifest.json
https://projectmirador.org/embed/?iiif-content=https://www.loc.gov/resource/rbc.2020rosen0979/manifest.json
```

Items `2021670xxx` and related (flat list as in the note):

```text
https://www.loc.gov/item/2021670970/manifest.json
https://www.loc.gov/item/2021670969/manifest.json
https://www.loc.gov/item/2021670945/manifest.json
https://www.loc.gov/item/2021670947/manifest.json
https://www.loc.gov/item/2021670942/manifest.json
https://www.loc.gov/item/2021670941/manifest.json
https://www.loc.gov/item/2021670944/manifest.json
https://www.loc.gov/item/2021670946/manifest.json
https://www.loc.gov/item/2021670949/manifest.json
https://www.loc.gov/item/2021666880/manifest.json
https://www.loc.gov/item/2021668089/manifest.json
https://www.loc.gov/item/2021668077/manifest.json
https://www.loc.gov/item/2021667975/manifest.json
https://www.loc.gov/item/2021668078/manifest.json
https://www.loc.gov/item/2021668084/manifest.json
https://www.loc.gov/item/2021667068/manifest.json
https://www.loc.gov/item/2021670640/manifest.json
https://www.loc.gov/item/2021670507/manifest.json
https://www.loc.gov/item/2021670573/manifest.json
https://www.loc.gov/item/2021670937/manifest.json
https://www.loc.gov/item/2023270667/manifest.json
https://www.loc.gov/item/2004666117/manifest.json
https://www.loc.gov/item/01010411/manifest.json
https://www.loc.gov/item/2004665971/manifest.json
https://www.loc.gov/item/2004665995/manifest.json
https://www.loc.gov/item/2004665987/manifest.json
https://www.loc.gov/item/lcwaN0018836/manifest.json
```

Newspaper `sn88080923` (the issue list and editions):

```text
https://www.loc.gov/item/sn88080923/1945-08-01/ed-1/manifest.json
https://www.loc.gov/item/sn88080923/manifest.json
https://www.loc.gov/item/sn88080923/1945-07-15/ed-1/manifest.json
https://www.loc.gov/item/sn88080923/1945-08-15/ed-1/manifest.json
https://www.loc.gov/item/sn88080923/?st=calendar/manifest.json
https://www.loc.gov/item/sn88080923/1945-09-01/ed-1/manifest.json
https://www.loc.gov/item/sn88080923/1945-09-15/ed-1/manifest.json
```

One URL, `https://www.loc.gov/item/sn88080923/?st=calendar/manifest.json`, looks malformed (a query string before the file name). The plain form is `https://www.loc.gov/item/sn88080923/manifest.json`.

## 2. Image URLs (Image API)

IIIF image URLs have the shape `{service}/{region}/{size}/{rotation}/{quality}.{format}`. In your note: `full/90,/0/default.jpg` (90 px wide), `full/3421,/0/default.jpg`, `full/full/0/default.jpg` (original size) and the height-only form `full/,120/0/default.jpg` (120 px tall).

| Source | Image URL | Check |
| --- | --- | --- |
| NYPL | <https://iiif.nypl.org/iiif/3/1587788/full/90,/0/default.jpg> | 200 · image/jpeg (90 px) |
| Getty | <https://media.getty.edu/iiif/image/74dd5ed7-903f-482b-ba5f-3bb88621b234/full/3421,/0/default.jpg&size=full> | 200 · image/jpeg; server ignores the stray `&size=full` here; it is not a valid query string |
| Getty | <https://media.getty.edu/iiif/image/74dd5ed7-903f-482b-ba5f-3bb88621b234/full/3421,/0/default.jpg?download=74dd5ed7-903f-482b-ba5f-3bb88621b234_3421.jpg&size=full> | 200 · image/jpeg; server ignores the stray `&size=full` here; it is not a valid query string |
| Wellcome | <https://iiif.wellcomecollection.org/image/V0025069/full/full/0/default.jpg> | 200 · image/jpeg (full size) |
| Bodleian | <https://iiif.bodleian.ox.ac.uk/iiif/image/e58b8c60-005c-4c41-a22f-07d49cb25ede/full/,120/0/default.jpg> | 200 · image/jpeg |
| Bodleian | <https://iiif.bodleian.ox.ac.uk/iiif/image/02ddc913-ecab-471e-8ca3-6bd402bff215/full/,120/0/default.jpg> | 200 · image/jpeg |
| Bodleian | <https://iiif.bodleian.ox.ac.uk/iiif/image/33ce3177-0fdc-44fd-8325-24a298322023/full/,120/0/default.jpg> | 200 · image/jpeg |
| Bodleian | <https://iiif.bodleian.ox.ac.uk/iiif/image/9e8020d0-de39-476d-8205-6f009c0b31c9/full/,120/0/default.jpg> | 503 |
| Bodleian | <https://iiif.bodleian.ox.ac.uk/iiif/image/fd4a9b51-c242-4094-9986-cae0e4e1c872/full/,120/0/default.jpg> | 200 · image/jpeg |
| Bodleian | <https://iiif.bodleian.ox.ac.uk/iiif/image/3ed32643-a78d-43d8-be31-7241317c31f4/full/,120/0/default.jpg> | 200 · image/jpeg |
| Mirador project | <https://projectmirador.org/img/banner.jpg> | 200 · image/jpeg (a site banner, not IIIF) |

The Bodleian image with a 503 answered normally on the other five; likely a passing server error. The Heidelberg `image,info` links are pages, listed in section 4.

## 3. Viewers and embeds

Embed snippets, exactly as in your note, with what each one is. `src` is where the viewer lives; the manifest is a parameter.

**Universal Viewer (UV) parameters** in `#?manifest=…&c=0&m=0&cv=0&…`, per the [IIIF training page on UV](https://training.iiif.io/dhsi/day-two/uv.html) and the viewer's source as reported there: `c` collection index, `m` manifest index, `cv` canvas index, `r` rotation, `xywh` visible region (x, y, width, height), `locales` language options, `config` a JSON config URL (empty in most). `s` appears in your snippets; I could not confirm what it does. No single official parameter reference turned up.

| # | Viewer | Hosted by | Manifest in the snippet |
| --- | --- | --- | --- |
| 1 | UV | Folger site | Folger 89896 |
| 2 | UV v4 | `uv-v4.netlify.app` | National Library of Wales 4389767 |
| 3, 4 | Mirador | University of Toronto | Hollar print (`manifestId=` parameter; `thumbnailNavigationDisplay`, `maxheight`) |
| 5, 6 | UV | `uv.netlify.app` | Wellcome b18035723 (legacy host) |
| 7 | UV | `uv.netlify.app` | Trinity College Dublin hm50tr726 |
| 8 | UV | `1p175.csb.app` (a CodeSandbox) | Wellcome b18035723 |
| 9 | UV | Trinity College Dublin site | Trinity College Dublin hm50tr726 |
| 10 | Mirador | `projectmirador.org/embed/` (`iiif-content=`) | Library of Congress rbc.2020rosen0979 |
| 11 | HathiTrust page embed | `hdl.handle.net/2027/…` (`urlappend=%3Bui=embed`) | not a manifest; item `ucm.5326985398` |

**Snippet 1**

```html
<iframe src="https://www.folger.edu/plugins/folger-iiif-uv/include/uv/uv.html#?manifest=https://digitalcollections.folger.edu/node/89896/manifest&c=0&m=0&s=0&cv=0&config=https://www.folger.edu/plugins/folger-iiif-uv/include/uv_miranda_config.json&locales=en-GB:English (GB),cy-GB:Cymraeg,fr-FR:Français (FR),sv-SE:Svenska&xywh=-773,1997,6116,1975&r=0" width="560" height="420" allowfullscreen frameborder="0"></iframe>
```

**Snippet 2**

```html
<iframe src="https://uv-v4.netlify.app/uv.html#?manifest=https%3A%2F%2Fdamsssl.llgc.org.uk%2Fiiif%2F2.0%2F4389767%2Fmanifest.json&c=0&m=0&cv=0&config=&locales=en-GB%3AEnglish+%28GB%29%2Ccy-GB%3ACymraeg%2Cfr-FR%3AFran%C3%A7ais+%28FR%29%2Cpl-PL%3APolski%2Csv-SE%3ASvenska&xywh=-463%2C-1275%2C5004%2C6629&r=0" width="560" height="420" allowfullscreen frameborder="0" title="Cardiganshire Constabulary register of criminals"></iframe>
```

**Snippet 3**

```html
<iframe title="Image Viewer" src="https://collections.library.utoronto.ca/viewer/mirador/index.html?manifestId=https%3A%2F%2Fiiif.library.utoronto.ca%2Fpresentation%2Fv2%2Fhollar%3AHollar_a_3008%2Fmanifest&amp;thumbnailNavigationDisplay=true" sandbox="allow-scripts allow-popups" allow="fullscreen"></iframe>
```

**Snippet 4**

```html
<iframe src="https://collections.library.utoronto.ca/viewer/mirador/index.html?manifestId=https://iiif.library.utoronto.ca/presentation/v2/hollar:Hollar_a_3008/manifest&maxheight=768" title="Image viewer" width="1024" height="768" allowfullscreen frameborder="0"></iframe>
```

**Snippet 5**

```html
<iframe src="https://uv.netlify.app/uv.html#?manifest=https://wellcomelibrary.org/iiif/b18035723/manifest&c=0&m=0&cv=0&config=&locales=en-GB:English (GB),cy-GB:Cymraeg,fr-FR:Français (FR),pl-PL:Polski,sv-SE:Svenska&xywh=-1594,0,5756,3542&r=0" width="800" height="600" allowfullscreen frameborder="0"></iframe>
```

**Snippet 6**

```html
<iframe src="https://uv.netlify.app/uv.html#?manifest=https://wellcomelibrary.org/iiif/b18035723/manifest" width="800" height="600" allowfullscreen frameborder="0"></iframe>
```

**Snippet 7**

```html
<iframe src="https://uv.netlify.app/uv.html#?manifest=https://digitalcollections.tcd.ie/concern/works/hm50tr726/manifest" width="800" height="600" allowfullscreen frameborder="0"></iframe>
```

**Snippet 8**

```html
<iframe

src="https://1p175.csb.app/uv.html#?manifest=https://wellcomelibrary.org/iiif/b18035723/manifest&c=0&m=0&cv=1&config=&locales=en-GB:English (GB),cy-GB:Cymraeg,fr-FR:Français (FR),pl-PL:Polski,sv-SE:Svenska&xywh=190,499,2109,1355&r=0"

width="560"

height="420"

allowfullscreen

frameborder="0"

></iframe>
```

**Snippet 9**

```html
<iframe src="https://digitalcollections.tcd.ie/uv/./uv.html#?manifest=https://digitalcollections.tcd.ie/concern/works/hm50tr726/manifest&c=0&m=0&s=0&cv=0&config=https://digitalcollections.tcd.ie/uv/uv-config.json&locales=en-GB:English (GB),cy-GB:Cymraeg,fr-FR:Français (FR),sv-SE:Svenska,xx-XX:English (GB) (xx-XX)&xywh=-1793,-176,5925,3500&r=0" width="560" height="420" allowfullscreen frameborder="0"></iframe>
```

**Snippet 10**

```html
<iframe width="100%" height="500" src="https://projectmirador.org/embed/?iiif-content=https://www.loc.gov/resource/rbc.2020rosen0979/manifest.json"></iframe>
```

**Snippet 11**

```html
<iframe width="700" height="450" src="https://hdl.handle.net/2027/ucm.5326985398?urlappend=%3Bui=embed"></iframe>
```

Notes on the snippets:

- Snippets 5 and 6 are the same Wellcome embed, one with a saved zoom position (`xywh=`), one without.
- The Toronto snippets use `sandbox="allow-scripts allow-popups"`; the others do not set a sandbox.
- Embeds that carry `xywh` reopen on a saved zoom region.
- The same item can be embedded in this site's own viewers: `/embed?manifest=URL` (Mirador) and `/theseus?manifest=URL` (Theseus). Both are listed in the repository README's routes and on the item page.

Other viewer pages from your note:

| Viewer | URL | Check |
| --- | --- | --- |
| Getty Simple Viewer (manifest in `?manifest=`) | <https://tools.getty.edu/iiifviewer/?manifest=https://media.getty.edu/iiif/manifest/3/3f42c199-811f-448d-96ba-80327967efe5> | 200 · “Simple Viewer” |
| DFG-Viewer (METS, Heidelberg Totentanz) | <https://dfg-viewer.de/show?set%5Bimage%5D=12&set%5Bmets%5D=https%3A%2F%2Fdigi.ub.uni-heidelberg.de%2Fdiglit%2Ftotentanz1488%2Fmets&cHash=c38a2600c27e7605c35a199205e7e647> | 200 · “Viewer” |
| Folger UV page | <https://www.folger.edu/plugins/folger-iiif-uv/include/uv/uv.html#?manifest=https://digitalcollections.folger.edu/node/89896/manifest&c=0&m=0&s=0&cv=0&config=https://www.folger.edu/plugins/folger-iiif-uv/include/uv_miranda_config.json&locales=en-GB:English> | 200 |
| NLW UV v4 page | <https://uv-v4.netlify.app/uv.html#?manifest=https%3A%2F%2Fdamsssl.llgc.org.uk%2Fiiif%2F2.0%2F4389767%2Fmanifest.json&c=0&m=0&cv=0&config=&locales=en-GB%3AEnglish+%28GB%29%2Ccy-GB%3ACymraeg%2Cfr-FR%3AFran%C3%A7ais+%28FR%29%2Cpl-PL%3APolski%2Csv-SE%3ASvenska&xywh=-463%2C-1275%2C5004%2C6629&r=0> | 200 |
| Toronto Mirador page | <https://collections.library.utoronto.ca/viewer/mirador/index.html?manifestId=https://iiif.library.utoronto.ca/presentation/v2/hollar:Hollar_a_3008/manifest> | 200 · “Mirador Viewer” |
| UV on Netlify | <https://uv.netlify.app/uv.html#?manifest=https://wellcomelibrary.org/iiif/b18035723/manifest&c=0&m=0&cv=0&config=&locales=en-GB:English> | 200 |
| TCD-hosted UV | <https://digitalcollections.tcd.ie/uv/uv.html#?manifest=https://digitalcollections.tcd.ie/concern/works/hm50tr726/manifest&c=0&m=0&s=0&cv=0&config=https://digitalcollections.tcd.ie/uv/uv-config.json&locales=en-GB:English%20(GB> | 200 |
| Mirador embed (LoC manifest) | <https://projectmirador.org/embed/?iiif-content=https://www.loc.gov/resource/rbc.2020rosen0979/manifest.json> | 200 · “Mirador” |
| HathiTrust embed | <https://hdl.handle.net/2027/ucm.5326985398?urlappend=%3Bui=embed> | 403 bot check for automated clients (not verified) |
| OpenSeadragon IIIF plugin demo ("Space") | <https://iiif-test.github.io/Space/plugins/osd/?iiif-content=https://iiif-test.github.io/Space/images/webb1/info.json> | 200 · “Space” |

The viewer page itself loading (200) does not prove the manifest inside it loads; it only shows the viewer host is up.

## 4. Pages to open (item pages and viewer pages for humans)

| Page | URL | Check |
| --- | --- | --- |
| V&A item page: The Temptation of Adam | <https://collections.vam.ac.uk/item/O1155200/the-temptation-of-adam-print-petrini-giovanni/> | 200 · “The Temptation of Adam / Raphael / Petrini, Giovanni / V&A E” |
| University of Toronto: Hollar print | <https://collections.library.utoronto.ca/view/hollar:Hollar_a_3008> | 200 · “[Mortalium nobilitas [art print] / Wenceslaus Hollar]. / Col” |
| Biblissima: Paris, Bibliothèque interuniversitaire de la Sorbonne, MS 791 | <https://iiif.biblissima.fr/collections/manifest/5b49dd2674e0f7233820dc6f19482476bcd7fa1d> | 200 · a catalogue page, not JSON; it links to the IRHT manifest in section 1 |
| Heidelberg Totentanz, image page | <https://digi.ub.uni-heidelberg.de/diglit/totentanz1488/0012/image,info> | 200 but a bot-check page for automated clients (not verified) |
| Heidelberg Totentanz, image page | <https://digi.ub.uni-heidelberg.de/diglit/totentanz1488/0030/image,info> | 200 but a bot-check page for automated clients (not verified) |

Your note's Biblissima line uses the page's title as the link text; the URL contains `/manifest/` but returns HTML, which is why a manifest reader rejects it.

## 5. Art sources to check out

My grouping, built from your links (not from your note). "In this app" says what already works here.

| Source | What your links show | Manifest pattern seen | In this app |
| --- | --- | --- | --- |
| [New York Public Library Digital Collections](https://digitalcollections.nypl.org/) | Postcard-style print "Hallow'een [gre]eting." | `https://api-collections.nypl.org/manifests/{uuid}`; images `https://iiif.nypl.org/iiif/3/{id}/…` | Item page works. Image server limits sizes to about 450 px; handled. Not a search source yet. |
| [Getty](https://www.getty.edu/) (Museum and Research Institute) | Photographs "[John Drew, Jr. and woman]" and "Orange. Arc Antique"; a Getty viewer link | `https://media.getty.edu/iiif/manifest/{uuid}` or `/manifest/3/{uuid}` | Item page works (Presentation 3). In `docs/sources.json`. |
| [Victoria and Albert Museum](https://collections.vam.ac.uk/) | Print: The Temptation of Adam | `https://iiif.vam.ac.uk/collections/{systemNumber}/manifest.json` | Search, item page and shortcut. |
| [Wellcome Collection](https://wellcomecollection.org/) | Book "Wunder der Vererbung" (b18035723) and image V0025069 | `https://iiif.wellcomecollection.org/presentation/v3/{b-number}` (v2 also served) | Search and item page. |
| [Folger Shakespeare Library](https://www.folger.edu/) | A legal document manifest (Shakespeare and Henry Johnson) | `https://digitalcollections.folger.edu/node/{n}/manifest` | Item page works. Deep zoom could not be tested in the headless browser (its server refuses it); the app falls back to a fixed-size image there. |
| [Heidelberg University Library](https://digi.ub.uni-heidelberg.de/) | Totentanz (1488), gallery of pages | `https://digi.ub.uni-heidelberg.de/diglit/iiif3/{id}/manifest` | Not verified (bot check). |
| [National Library of Wales](https://www.library.wales/) | Cardiganshire Constabulary register of criminals | `https://iiif.llyfrgell.cymru/manifests/2.0/{id}/manifest.json` | Not verified (403 to automation). |
| [University of Toronto Libraries](https://collections.library.utoronto.ca/) | Wenceslaus Hollar print "Mortalium nobilitas" | `https://iiif.library.utoronto.ca/presentation/v2/{id}/manifest` | Item page works. Worth browsing for more Hollar prints. |
| [Trinity College Dublin Digital Collections](https://digitalcollections.tcd.ie/) | Work hm50tr726 (embedded in UV several ways) | `https://digitalcollections.tcd.ie/concern/works/{id}/manifest` | Not verified (reCAPTCHA). |
| [Library of Congress](https://www.loc.gov/) | 35 manifests, newspaper issues `sn88080923`, prints and photographs | `https://www.loc.gov/item/{id}/manifest.json` | Not verified (403 to automation). |
| [HathiTrust](https://www.hathitrust.org/) | An embedded page view (`ucm.5326985398`) | page embed, not IIIF | Not verified (Cloudflare check). |
| [IRHT / Arca and Biblissima](https://iiif.biblissima.fr/collections/) | Medieval manuscript, Paris Sorbonne MS 791 | `https://api.irht.cnrs.fr/ark:/63955/{id}/manifest.json` | Item page works; in the browser audit. |
| [Bodleian Libraries](https://digital.bodleian.ox.ac.uk/) | Six image thumbnails | `https://iiif.bodleian.ox.ac.uk/iiif/image/{uuid}/…` | Item page works; occasional 503. |

## 6. Tools and learning resources

| Resource | URL | Check |
| --- | --- | --- |
| awesome-iiif (IIIF community list) | <https://github.com/IIIF/awesome-iiif> | 200 · “GitHub - IIIF/awesome-iiif: Awesome IIIF-related resources ·” |
| awesome-iiif fork (flamato) | <https://github.com/flamato/awesome-iiif> | 200 · “GitHub - flamato/awesome-iiif: Awesome IIIF-related resource” |
| awesome-iiif fork (julsraemy) | <https://github.com/julsraemy/awesome-iiif> | 200 · “GitHub - julsraemy/awesome-iiif: Awesome IIIF-related resour” |
| awesome-iiif: implementations | <https://github.com/IIIF/awesome-iiif/blob/master/implementations.md> | 200 · “awesome-iiif/implementations.md at main · IIIF/awesome-iiif ” |
| IIIF viewers (iiif.io) | <https://iiif.io/get-started/iiif-viewers/> | 200 · “IIIF Viewers — IIIF / International Image Interoperability F” |
| How to use IIIF resources and image viewers (explainer) | <https://iiif.io/get-started/explainers/using_iiif_resources/> | 200 · “How To Use IIIF Resources and Image Viewers — IIIF / Interna” |
| IIIF Workshop (Jeffrey Witt), introduction | <http://jeffreycwitt.com/IIIFWorkshop/docs/doc1> | 200 · “Introduction · IIIF Workshop” |
| IIIF Online Workshop: embedding a viewer in a website | <https://training.iiif.io/iiif-online-workshop/extras/webpage/> | 200 · “Embedding a viewer in a website · IIIF Online Workshop” |
| OpenSeadragon example: image tile source | <https://openseadragon.github.io/examples/tilesource-image/> | 200 · “Image Tile Source / OpenSeadragon” |
| Mirador fork (mattmcguirk) | <https://www.github.com/mattmcguirk/mirador> | 200 · “GitHub - mattmcguirk/mirador: An open-source, web-based 'mul” |
| emcaulay/iiif (repository) | <https://github.com/emcaulay/iiif> | 200 · “GitHub - emcaulay/iiif · GitHub” |

Also in your note, listed with the viewers: the OpenSeadragon IIIF plugin demo "Space" (`https://iiif-test.github.io/Space/plugins/osd/?iiif-content=…/webb1/info.json`), which takes an `iiif-content` parameter pointing at an image `info.json`.

## 7. Cleanup notes

- **Duplicates.** The IRHT manifest appears twice; the Heidelberg `iiif3` manifest three times; the TCD UV link and the Wellcome UV embed several times each (some as `<iframe>` snippets, some as bare links, some inside code fences); `[[11⸻28]]` is a link to another note.
- **Doubled query strings.** NYPL, Getty and National Library of Wales URLs end in `?manifest=<same URL>`; remove it to get the manifest.
- **Malformed URLs.** The first Getty image ends `default.jpg&size=full` (an `&` where `?` belongs; the server still answered); one LoC URL has `?st=calendar/manifest.json`.
- **Title mismatch.** "The Little Butterfly Book by Friedrich Schnack" heads the V&A links, the Folger iframe and the Folger manifest. The V&A item is *The Temptation of Adam*; the Folger manifest is a Shakespeare legal document. The book may be a different item you meant to add.
- **Legacy host.** `wellcomelibrary.org/iiif/…` still serves manifests; `iiif.wellcomecollection.org/presentation/v3/{b-number}` is the current form (checked for b18035723).
- **Noise dropped from the lists.** Two Google favicon URLs that sat at the top of the awesome-iiif list: `https://www.google.com/s2/favicons?sz=64&domain=github.com` and `https://www.google.com/s2/favicons?sz=64&domain=iiif.io`.
- **Frontmatter residue.** One note ("Collections U of T") has a stray `"` after its title and Obsidian Web Clipper properties (`source`, `created: 2026-10-11`, `tags: clippings`); the "UV Gallery Viewer" note has `tags: explore`.

## 8. Where each line came from

| Note (as headed) | Contents |
| --- | --- |
| IIIF! (11⸻28) | NYPL image and manifest; Getty image, viewer and manifests |
| 06⸻25 | Wellcome image V0025069 |
| The Little Butterfly Book by Friedrich Schnack (three notes) | V&A manifest and item page; Folger UV iframe; Folger manifest |
| 11⸻21 | Heidelberg Totentanz manifest |
| cardiganshire-constabulary | NLW UV iframe and manifest URLs |
| Collections U of T | Toronto page, Mirador links and two iframes |
| 11⸻28 (several) | Wellcome and TCD UV embeds; LoC manifest, Mirador embed and HathiTrust embed; Bodleian thumbnails and Mirador banner; Biblissima page; IRHT manifest; the awesome-iiif list; embedding and OpenSeadragon links |
| Aesthetic Galleries With Deep Metadata | Heidelberg Totentanz manifest, DFG-Viewer and image pages |
| UV Gallery Viewer | 34 LoC manifests (`explore`) |
