---
title: Docs tab
date generated: 2026-11-29
tags: [docs, docs-tab, markdown, wikilinks, react-markdown]
info: Use when you add or rename docs, a wikilink opens GitHub instead of the app, or you worry about what is public.
category: feature
description: How the /docs tab renders the repo's docs folder, its routing and link rules, the bug the audit caught, and the privacy consequence.
---

# Docs tab

Request: "make sure to include a tab that is /docs/ which uses the docs folder as the content". Built into `fix-audit` before merge (PR #6).

## How it works

- `src/pages/Docs.jsx` bundles every `docs/**/*.md` at build time:

```js
import.meta.glob('../../docs/**/*.md', { query: '?raw', import: 'default', eager: true })
```

- `src/App.jsx` loads it with `React.lazy`, so the renderer and docs (about 310 kB at the time) download only on `/docs`.
- Routes: `/docs` (index) and `/docs/<path without .md>`, for example `/docs/SOURCES-GUIDE`, `/docs/chat-archive/00-index`, `/docs/chat-archive-2/part2-index`. Unknown paths show a not-found page.
- `react-markdown` 10 with `remark-gfm` 4 (tables, autolinks). Raw HTML is not rendered. Frontmatter (`title`, `description`, `info`, `tags`) shows as a small header.
- Order: `ORDER = ['TODO','RESOURCES','SOURCES-GUIDE','SOURCES','TESTING','DEPLOY','RESOURCES-RAW']` first, then the rest alphabetically.

## Link rules

- Double-bracket wikilinks resolve by **file name** (no folder), so file names must be unique across `docs/`. Part 2 notes were named to avoid clashing with part 1 (`part2-index` instead of a second `00-index`).
- Relative `.md` links resolve against the current document.
- `http(s)` links open in a new tab. Anything else falls back to the file on GitHub.
- Absolute `/docs…` hrefs stay in the app.

## Bug the audit caught

Wikilinks rewritten to `/docs/...` were resolved as relative paths and sent to GitHub. Fix in `Docs.jsx`:

```js
if (href.startsWith('/docs')) return { to: href }
```

## Privacy consequence

Everything in `docs/` is public on the site and in the public repo, including the chat archives and the pasted lists. Put nothing private in `docs/`. The private-page attempt that followed is in [[private-notes-episode]].

## Tested

Every doc renders with no raw wikilinks or frontmatter, tables render, wikilink and relative links navigate in the app, unknown paths show not-found, external links open in a new tab, and `/docs` plus `/docs/SOURCES-GUIDE` have no horizontal scroll at 375 px. The live audit covered all 24 docs then present ([[audit-script-and-live-audit]]).

Related: [[CHAT-SUPPLEMENT]] section 4.
