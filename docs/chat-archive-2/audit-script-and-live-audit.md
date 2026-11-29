---
title: Audit script and live audit
date generated: 2026-11-29
tags: [audit, playwright, testing, live-site, performance]
info: Use when you run scripts/audit-site.cjs, it seems slow or killed, or you need to know what the audit does and does not prove.
category: runbook
description: What the browser audit checks, how to run it against the local build and the live site, why it takes 10 to 15 minutes, the live result (68 of 68), and its blind spots.
---

# Audit script and live audit

Script: `scripts/audit-site.cjs`. Test environment notes: [[testing-and-sandbox-notes]]. Short version in [[TESTING]].

## Run

```bash
npm run build && npx vite preview --port 4173 &
NODE_PATH=$(npm root -g) node scripts/audit-site.cjs ./audit-shots                                   # local build
BASE=https://iiif.glosse.me NODE_PATH=$(npm root -g) node scripts/audit-site.cjs ./audit-shots       # live site
```

- Uses the preinstalled global Playwright and Chromium. In the cloud session, route through `$HTTPS_PROXY` with `bypass: 'localhost,127.0.0.1'` (the script does this).
- Run it **in the background with a long cap** and read the output file afterwards (my command used `until` loops, see [[cloud-session-limits-and-git]]). Plan for 10 to 15 minutes or more (estimate; the live run finished within one background command with a 30-minute cap).

## What it checks (68 checks)

Gallery, search (V&A, Wellcome, Internet Archive), item page across many institutions (including the IRHT manifest), Mirador viewer and `/embed`, theme toggle, Theseus, Docs tab (all docs), collage (link, Collection JSON, PNG), and no horizontal scroll at 375 px on `/`, search, item, collage, `/docs`, a doc page and `/theseus`.

## Results

| Run | Result |
| --- | --- |
| Local, after the first fixes | 57 of 57 |
| Local, with Docs, Theseus and extra phone checks | 68 of 68 (apart from one wikilink bug the Docs checks caught, then fixed) |
| **Live `https://iiif.glosse.me`, after the PR #7 deploy** | **68 of 68, 0 failed** |

## Why it was slow (and a killed run)

- 39 fixed waits total 204 s (3.4 min). It runs one page at a time and loads real pages from a dozen third-party hosts through the proxy; Internet Archive, Wellcome and Cambridge's 1,595-item list are slow.
- A local run died when I wrapped it in `timeout 580`; output showed `page.waitForTimeout: Target page, context or browser has been closed`. You saw about 40 minutes of elapsed time; I could not explain that from my side (my cap was 580 s). **(added)** Cutting the fixed waits and running pages in parallel would help; not done.

## Blind spots

- Art Institute, Smithsonian and Wellcome image tiles, and LoC, Heidelberg, NLW, TCD and HathiTrust items, cannot load in the headless browser. A pass here does not cover them.
- It never opened the gallery card for the own manifest closely enough to notice the CSV quoting bug in [[audit-fixes-and-image-rules]]. **(added)** A check that every gallery row parses to 5 fields would catch it.
- Not run on pull requests (no CI). **(added)** Idea in [[status-open-items-and-ideas]].

## Pitfalls

- `button:has-text("View")` also matches "Viewer"; use `:text-is("View")`.
- A "CORS error" in the console can be a 403 from a bot filter (the Folger image server did this to the headless browser).
- Never spoof the user agent to get past those blocks.
