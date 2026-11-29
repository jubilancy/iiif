---
title: Audit fixes and image rules
date generated: 2026-11-29
tags: [audit, bugs, image-api, aic, nypl, internet-archive, gallery]
info: Use when an image link returns 403 or 400, the item page goes blank, or a gallery card looks wrong. Also the checklist of what was fixed in PR #6.
category: reference
description: Bugs found in the full audit after the first archive and how each was fixed, with the exact per-host image-size rules (Art Institute, NYPL, Internet Archive) and the pitfalls to avoid repeating.
---

# Audit fixes and image rules

Shipped in [PR #6](https://github.com/jubilancy/iiif/pull/6) (`e7c4248`). Earlier write-up: [[audit-and-theseus]]. Test method: [[audit-script-and-live-audit]].

## Trigger

You wrote that the card failures were "a real bug" and that "the item searcher on my iiif site doesnt work", and asked for a full examination, debugging each feature, and fixing everything. You gave one manifest to try: `https://api.irht.cnrs.fr/ark:/63955/f1x3v4se5m9l/manifest.json` (loads with deep zoom and 16 page thumbnails).

## Bugs and fixes

| Bug | Cause | Fix |
| --- | --- | --- |
| `/item` blank page after submitting a manifest URL | Component read `m.isCollection` before the manifest loaded; old state was `m: null` | State records which URL it belongs to (`loaded.url === url`) in `src/pages/Item.jsx`. Any page that changes its query without remounting needs the same guard |
| Art Institute thumbnails and size links 403 | Image server answers only fixed widths | Host rule below; search thumbnails use `400,` |
| Internet Archive 400 on some sizes | Image API 3 refuses upscaling without `^` | `sizedUrl()` clamps to image dimensions and uses `max` (v3) or `full` (v2) |
| NYPL images 403 | Sizes above about 450 px refused | Host rule below, cap 400 |
| Smithsonian card title was an identifier | Label is an ID; the title is in metadata | Title heuristic uses metadata `Title` when the label looks like an ID |
| Own-manifest card thumbnail 403 | CSV used `!300,300` on AIC | Row now uses `…/full/400,/0/default.jpg` (also quoted; see below) |
| Failed thumbnails showed a broken icon | none | `src/components/Thumb.jsx` shows "No preview" |
| AIC browse returned items with no image | query lacked a filter | DSL requires `image_id` |
| Europeana labels repeated every translation | language-tagged lists | first-language label |
| Huge IIIF Collections froze the page | no cap | list capped at 300 children |
| Hung requests | no timeout | 30 s timeout with clear CORS/HTTP/not-a-manifest messages |
| Long URLs overflowed at phone width | no wrapping | fixed; audited at 375 px |

## Host size rules (exact)

```js
const HOST_RULES = {
  'www.artic.edu': { widths: [200, 400, 600, 843, 1686], noFull: true },
  // New York Public Library (checked 2026-11-29): `full/450,` works, `full/500,` and anything
  // larger, `!1000,1000`, `full/max` and `full/full` are refused (403/400). Tiles work.
  'iiif.nypl.org': { max: 400, noFull: true },
};
```

- Art Institute answers `full/{w},` only for 145, 200, 291, 400, 582, 600, 843, 1164, 1686, 2328; 256-px tiles work. Refused: 300, 1000, `!400,400`, `!1000,1000`, `full/full`, `full/max`, and any width above 2328 (even 4655 and 9310 that `info.json` advertises). The app uses the subset above and offers no full-size link for the host.
- `noFull: true` means the item page hides the "full size" link for that host.
- To add a host: add a key to `HOST_RULES` in `src/lib/iiif.js`; `widths` picks the first allowed width at or above the target, `max` caps the width.

## CSV pitfall

An unquoted comma inside a field breaks the row. The first fix (PR #4, `fd240cd`) quoted the `!300,300` URL. PR #6 then swapped it for `full/400,/0/default.jpg`, which has a comma too, and **dropped the quotes**. The parser split it, so the card got a truncated thumbnail (`…/full/400`) and the collection `/0/default.jpg`. Neither the audit nor the earlier checks caught it. It was found on 2026-11-29 while writing this archive and fixed on branch `chat-archive-2` by quoting the field. Rule: any `thumbnail` value containing `,` must be double-quoted. Quick check:

```bash
node --input-type=module -e "
import {readFileSync} from 'node:fs'; import {parseCsvObjects} from './src/lib/csv.js';
for (const r of parseCsvObjects(readFileSync('public/gallery.csv','utf8'))) console.log(Object.keys(r).length, r.collection)"
```

Every row should print `5` and a sensible collection name.

## Lazy-image pitfall

Broken-image counts in tests need the page scrolled first: `loading="lazy"` images have `naturalWidth` 0 until visible.

## Not fixed or unverified

- Smithsonian, Wellcome and Art Institute image tiles in a real browser (headless Chromium is refused with 403, so deep zoom could not be seen). Open a few yourself.
- LoC, Heidelberg, National Library of Wales, Trinity College Dublin and HathiTrust block automated clients; their items are "not verified", not "broken".
