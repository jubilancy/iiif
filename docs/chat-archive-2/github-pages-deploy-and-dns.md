---
title: GitHub Pages deploy and DNS
date generated: 2026-11-29
tags: [deploy, github-pages, dns, cloudflare, tls, github-actions]
info: Use when iiif.glosse.me fails to load, the Pages DNS check or certificate misbehaves, or you need to redeploy.
category: operations
description: How iiif.glosse.me went from a raw-source Pages branch deploy to a GitHub Actions deploy on a custom domain, the exact workflow, the DNS and certificate diagnosis, and what the live site does.
---

# GitHub Pages deploy and DNS

Companion to [[DEPLOY]] (steps) and [[CHAT-SUPPLEMENT]] (longer history). Cloudflare Pages was the original plan ([[cloudflare-deploy]]); you chose GitHub Pages and it is what runs.

## Decision and why

- You asked "is the site built with github actions" and then "add the GitHub Actions workflow and publish at iiif.glosse.me".
- The repo had no workflow. The check you pasted (`pages build and deployment`, run 46064329081) was GitHub's built-in branch deploy. It published the **raw repo** (Jekyll), not the Vite build, so `index.html` pointed at `/src/main.jsx`, which does not exist as a bundle. The app could not run there.
- Your user Pages site already used the custom domain `notes.glosse.me`, so `jubilancy.github.io/iiif/` redirected to `http://notes.glosse.me/iiif/`. Built assets requested from `/assets/…` would have missed the `/iiif/` prefix. The app therefore needed its own domain, `iiif.glosse.me`.

## The workflow (`.github/workflows/deploy.yml`, PR #5)

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

# One deployment at a time; let a running deployment finish.
concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v6

      - name: Set up Node
        uses: actions/setup-node@v6
        with:
          node-version: 22
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      # GitHub Pages has no SPA fallback: unknown paths serve 404.html. Serving the app
      # there lets /search, /collage, /item/... work on refresh and for shared links.
      - name: Add SPA fallback
        run: cp dist/index.html dist/404.html

      - name: Configure Pages
        uses: actions/configure-pages@v5

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v4
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

- Versions pinned are the ones in GitHub's own docs ([Using custom workflows with GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)). Newer majors existed and were not tried.
- `cp dist/index.html dist/404.html` is the SPA fallback: GitHub Pages serves `404.html` for unknown paths.
- Repo setting needed once: Settings → Pages → Source: **GitHub Actions**.

## Custom domain and DNS

1. Settings → Pages → Custom domain: `iiif.glosse.me`. GitHub committed `Create CNAME` (`f33c0b9`), then `Delete CNAME` (`a22c610`) and `Create CNAME` (`5cd51c3`) while you changed it. The deploy on `a22c610` failed and the one on `5cd51c3` succeeded; the failure was not investigated. **(added)** With the Actions source the `CNAME` file is not needed by Pages, per [Managing a custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), so a stray one is harmless.
2. DNS record (Cloudflare): `CNAME  iiif  →  jubilancy.github.io`, **DNS only (grey cloud)**.
3. Your screenshot showed "DNS check unsuccessful", `InvalidDNSError`, certificate step "1 of 3".
4. Diagnosis from the session with Google's resolver (`https://dns.google/resolve?name=iiif.glosse.me&type=CNAME`, also `A`, `AAAA`, `CAA`, `TXT`) and Cloudflare's (`https://cloudflare-dns.com/dns-query`, header `accept: application/dns-json`):
   - First look: CNAME → `jubilancy.github.io`, A `185.199.108.153` to `.111.153`. Correct, so the check had probably run before the record existed.
   - Later look: A `104.21.31.245`, `172.67.181.59` (the same as your proxied `notes.glosse.me`). The record had turned **orange (proxied)**. A proxied record hides GitHub's addresses and causes `InvalidDNSError` ([Cloudflare community](https://community.cloudflare.com/t/github-pages-require-disabling-cfs-http-proxy/147401), [Let's Encrypt community](https://community.letsencrypt.org/t/fyi-for-github-pages-or-vercel-netlify-with-cloudflare/231054)).
   - After you set grey: CNAME → `jubilancy.github.io.`, A `185.199.108.153`/`.109.`/`.110.`/`.111.`, AAAA `2606:50c0:8000::153` to `8003::153`. No CAA records on `glosse.me`.
5. Click **Check again** in Settings → Pages, wait for the certificate, then tick **Enforce HTTPS** when it unlocks. If the check keeps failing after about 15 minutes, remove the domain, save, and add it again to restart issuance.
6. Before the certificate existed, `curl` completed the handshake but failed with `subjectAltName does not match iiif.glosse.me` (GitHub's generic `*.github.io` certificate). The check was not bypassed. After you said "it loads", the certificate was valid.
   - Whether you ticked Enforce HTTPS was not stated in the chat.

## What the live site does (checked 2026-11-29)

- `https://iiif.glosse.me/` → 200, `server: GitHub.com`, `access-control-allow-origin: *`. No `X-Frame-Options`, no CSP.
- `/gallery.csv` and `/manifests/sunday-on-la-grande-jatte.json` → 200 with CORS `*`, so other viewers can load your manifest.
- Deep links (`/search`, `/docs/SOURCES-GUIDE`, `/item/vam/O1155200`) return **HTTP 404 with the app as the body**. Browsers run the app; crawlers and link-preview bots may treat the pages as missing. GitHub Pages cannot return 200 for unknown paths. Re-checked today: `/docs/SOURCES-GUIDE` → 404 status.
- `public/_headers` only works on Cloudflare Pages; GitHub Pages ignores it. Headers cannot be set on GitHub Pages.
- Keep the `iiif` record grey. A proxied record can break issuance and renewal ([DEV post](https://dev.to/imomaliev/helping-github-and-cloudflare-shake-hands-9h0)).

## Deploy history

| PR | Commit | What |
| --- | --- | --- |
| #5 | `bd9d141` | Workflow added |
| #6 | `e7c4248` | Audit fixes, Theseus, Docs tab, resources. Run 46211398658. Bundle `/assets/index-0kPjLI1o.js`, Docs chunk `Docs-CyFr8eec.js` |
| #7 | `11887d8` | Chat supplement. Run 46212246959. Latest deploy, success |

Redeploy manually: Actions tab → "Deploy to GitHub Pages" → Run workflow (`workflow_dispatch`).
