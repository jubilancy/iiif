# Testing

Two layers: a Node check of every URL the app would request, and a browser audit of the features.

## Node checks (no browser)

```bash
node scripts/check-manifests.mjs <manifest URL>          # one manifest, like the item page reads it
node scripts/sample-sources.mjs 5                        # 5 items from each search provider
node scripts/sample-extras.mjs 5                         # 5 items from other list/search endpoints
node scripts/sample-collections.mjs 5                    # follow each source's collection link
```

Results are written up in [SOURCES-GUIDE.md](SOURCES-GUIDE.md).

## Browser audit

```bash
npm run build && npx vite preview --port 4173 &
NODE_PATH=$(npm root -g) node scripts/audit-site.cjs ./audit-shots                       # local build
BASE=https://iiif.glosse.me NODE_PATH=$(npm root -g) node scripts/audit-site.cjs ./audit-shots   # live site
```

It uses the preinstalled Playwright and Chromium (route through `$HTTPS_PROXY` in a cloud session; the script bypasses the proxy for localhost). It checks:

- **Gallery:** cards, no broken images, text and collection filters, add to collage, View.
- **Search** (V&A, Wellcome, Internet Archive): results, no broken thumbnails, next/previous, no-results message, View, Back restores the query, random page, public-only from the URL.
- **Item page:** URL form, V&A shortcut, image links all 200, thumbnail switching, add to collage, Full viewer tab, deep zoom for IRHT, Internet Archive (Presentation 3), Wellcome, Stanford, Bodleian, Getty, BSB and Europeana (plain image); IIIF Collection listing (capped at 300); a manifest with no images (Cambridge); multi-part Wellcome Collection; clear errors for an unreachable and a 404 manifest.
- **Viewer:** two manifests open two windows; `?disable=`; `/embed` has no site chrome; theme toggle persists.
- **Theseus:** landing form, embedded viewer for a manifest, item-page tab and link.
- **Collage:** add, dedupe, bad lines stay in the box, reorder, link, Collection JSON, PNG, remove, clear.
- **Phone width (375 px):** no horizontal scroll on gallery, search, item page and collage.

## Known limits

- The Art Institute, Smithsonian (`iiif.si.edu`) and the Wellcome image server refuse the `HeadlessChrome` user agent (403, or no CORS header), so their pages and tiles cannot be tested in the headless browser. They are checked by the Node scripts; a normal browser is fine. Do not spoof the user agent to get around this.
- The live site returns HTTP 404 (with the app page as the body) for deep links such as `/search`, because GitHub Pages has no SPA fallback. Browsers run the app; crawlers may treat those pages as not found.
- Theseus is a third-party hosted app; its embed parameters were read from its served code, not from documentation.
