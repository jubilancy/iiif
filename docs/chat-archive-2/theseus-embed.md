---
title: Theseus viewer embed
date generated: 2026-11-29
tags: [theseus, embed, iframe, viewer, iiif]
info: Use when you embed Theseus, change its parameters, or it stops rendering.
category: feature
description: How the Theseus viewer is embedded in iiif.glosse.me, the undocumented parameters read from its served code, routes, and risks.
---

# Theseus viewer embed

Request: "i want to use this viewer in my site https://theseusviewer.org/?iiif-content=https://iiif.io/api/cookbook/recipe/0045-css/manifest.json".

## What exists

- Route `/theseus?manifest=URL`: landing form plus embedded viewer.
- A **Theseus** tab on the item page, and a link to the hosted page.
- Component `src/components/TheseusFrame.jsx` (iframe with a `sandbox` attribute), exporting `theseusEmbedUrl` and `theseusPageUrl`; page `src/pages/Theseus.jsx`.

## Embed URL

```text
https://theseusviewer.org/embed?iiif-content=<manifest URL>&theme=<light|dark|default>&canvas-index=<n>
```

- Other parameters read from its served JavaScript (not documented): `manifest` (alias), `collection`, `canvas`, `chrome` (`auto|full|compact`), `accent` (`r,g,b`), `image-cover=true`, `panel`, `module`, `range`, `disabled-sidebars`, `scroll-to-zoom=interact`.
- The site sends no frame-blocking headers, so iframes work. Rendered the IIIF Cookbook CSS manifest ("Koto, chess, calligraphy, and painting", Presentation 3) and the V&A item.

## Caveats

- Parameters are undocumented and could change. Its source repository and licence were not found.
- Third-party hosted app: the embed depends on theseusviewer.org being up.
- Related viewers compared in the [IIIF Viewer Matrix v4](https://iiif.io/api/cookbook/recipe/matrix-v4/): Mirador, UV, Clover, Aviary, Theseus, TIFY, Triiiceratops.
- Background on the earlier plugin viewer: [[mirador-plugins]]. Fixes and tests: [[audit-fixes-and-image-rules]].
