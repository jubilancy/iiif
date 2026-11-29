---
title: Status, open items and ideas
date generated: 2026-11-29
tags: [status, todo, ideas, roadmap, stale-docs]
info: Use at the start of the next session to know what is live, what is unverified, what is out of date and what to build next.
category: status
description: Verified state of iiif.glosse.me on 2026-11-29, open decisions, unverified areas, stale statements in older docs, and the eight ideas offered for future work.
---

# Status, open items and ideas

## State checked 2026-11-29

- [iiif.glosse.me](https://iiif.glosse.me/) → HTTP 200. Deep links return 404 status with the app body ([[github-pages-deploy-and-dns]]).
- Latest deploy: "Deploy to GitHub Pages" on `main` at `11887d8`, success. Open PRs: 0.
- Remote branches: `add-todo-plan`, `build-viewer`, `chat-supplement`, `deploy-workflow`, `docs-archive`, `fix-audit`, `item-page`, `main`, `private-notes`. All but `main` are merged or closed work.
- Live audit: 68 of 68 ([[audit-script-and-live-audit]]).
- Branch `chat-archive-2` (this archive plus the `gallery.csv` quoting fix) is a draft PR, not merged.

## Needs your hands

1. Delete `private-notes` ([[private-notes-episode]]).
2. Open Art Institute, Smithsonian, Wellcome, Library of Congress, Heidelberg, NLW, TCD and HathiTrust items in your own browser; automation cannot.
3. Decide about the stale docs below.
4. `proxy.glosse.me`: share its URL format and allowlist `https://iiif.glosse.me` if the app should use it ([[source-guide-and-proxy]]).
5. Decide whether to delete the stale merged branches (I can try; remote deletion was blocked for `private-notes`).

## Statements elsewhere that are out of date (not edited)

- [[cloudflare-deploy]]: says "not deployed". It is deployed on GitHub Pages.
- [[status-and-next-steps]]: lists the Cloudflare domain as not done; repo at `c35afe1`.
- [[git-and-pr-workflow]]: history stops at PR #4.
- [[project-overview-and-decisions]]: names Cloudflare Pages as the host; no `/theseus` or `/docs` routes.
- [[item-page]]: no Theseus tab or NYPL rule.
- [[DEPLOY]]: step 1 still says the repo publishes raw source.
- [[TODO]]: manual DNS item is done; "re-run audit on live site" is done; audit count says 57, now 68; Docs tab, NYPL rule and resources page missing.
- `README.md`: no `/docs` tab.
- [[SOURCES-GUIDE]]: no NYPL section (facts in [[source-guide-and-proxy]]).
- Open question from your note: the "Little Butterfly Book" heading vs the Folger link ([[resources-list-and-link-checks]]).

## Debrief and scheduling

You asked for a plain-language debrief the next day at 10:00. It was scheduled with `send_later` for 10:00 America/New_York (assumed; you never stated a time zone) and fired 2026-11-29 15:01 UTC. It re-checked live state first, then offered the ideas below. If you are not on US Eastern, say so.

## Ideas offered (not started)

**Quick**
1. Refresh the stale docs listed above.
2. Add verified manifests to `public/gallery.csv` (5 cards today). Quote any field with a comma.
3. More search sources: NYPL, Getty, Folger, Toronto.

**Medium**
4. Manifest builder page (paste image URLs, get a valid manifest; logic exists in `scripts/make-manifest.mjs`).
5. Faster audit, run on every PR (cut fixed waits, parallelize, add a "every gallery row parses" check).
6. Map and manuscript explorer from the Rumsey, Biblissima and Book of Kells links in your notes.

**Bigger**
7. Shared annotations through a Cloudflare Worker with storage (annotations are per-browser now, [[mirador-plugins]]).
8. Your own IIIF image server, paired with `proxy.glosse.me` as a cache or CORS helper.

**(added, not in the debrief)** A real access-controlled private area (private repo plus Cloudflare Access) if you want private notes again.

You were asked which to do next; no answer is recorded in the chat.
