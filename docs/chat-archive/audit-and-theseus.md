---
title: Audit, fixes and Theseus
date generated: 2026-11-28
tags: [audit, fixes, theseus, image-sizes, testing]
info: Read when something about image sizes, the item URL form, or the Theseus embed breaks again.
category: reference
description: Bugs found in the 2026-11-28 full audit of iiif.glosse.me and how they were fixed, the Art Institute and Internet Archive image-size rules, and how the Theseus viewer is embedded.
---

# Audit, fixes and Theseus

Follow-up to [[status-and-next-steps]]. Full write-ups: `docs/TESTING.md`, `docs/SOURCES-GUIDE.md` in the repo.

## Bugs found and fixed

- **Blank page from the item URL form.** On `/item`, submitting a manifest URL navigated to `/item?manifest=…` in the same component; the old state (`m: null`) was read before the effect set loading, so `m.isCollection` threw. Fix: state records which URL it belongs to (`src/pages/Item.jsx`). Pitfall: any page that changes its query without remounting needs the same guard.
- **Art Institute 403s.** The image server only answers a fixed set of sizes. Working for `full/{w},`: 145, 200, 291, 400, 582, 600, 843, 1164, 1686, 2328; 256-px-wide tiles work. Refused: 300, 1000, `!400,400`, `!1000,1000`, `full/full`, `full/max`, and any width above 2328 (even the 4655 and 9310 that info.json advertises). Effect: every AIC search thumbnail (`300,`) and the item-page size links were broken. Fix: `sizedUrl()` and `fullSizeUrl()` in `src/lib/iiif.js` with a per-host rule; AIC search thumbnails use 400.
- **Internet Archive 400s.** Image API 3 rejects a size larger than the image. `sizedUrl()` clamps to the image dimensions.
- **Gallery.** Smithsonian manifests label themselves with an identifier; the title is in metadata. Failed thumbnails show "No preview" (`src/components/Thumb.jsx`).
- **AIC browse** returned artworks without images; the query now requires `image_id` (24 per page).
- Other: language-tagged labels (Europeana), 300-item cap on Collection lists, 30-second manifest timeout, mobile overflow from long URLs, `<p>` inside `<p>`.

## Environment pitfalls repeated

- Headless Chromium is refused by AIC, Wellcome's image server and `iiif.si.edu` (403 or missing CORS header). Test those with Node, not the browser.
- `proxy.glosse.me` returned `403 forbidden origin` for `Origin: https://iiif.glosse.me`; its URL format and allowlist are unknown. It was not used.

## Theseus viewer

- [theseusviewer.org](https://theseusviewer.org) sends no frame-blocking headers and has an `/embed` route. Parameters read from its served code (not documented): `iiif-content` (or `manifest`), `collection`, `theme` (`light|dark|default`), `canvas-index`, `canvas`, `chrome` (`auto|full|compact`), `accent` (`r,g,b`), `image-cover=true`, `panel`, `module`, `range`, `disabled-sidebars`, `scroll-to-zoom=interact`.
- Embedded with `src/components/TheseusFrame.jsx`; routes `/theseus?manifest=URL` and the Theseus tab on `/item`. It rendered the IIIF Cookbook CSS manifest and the V&A item.
- Unknown: its licence and whether the embed parameters stay stable. Its source repository was not found.
