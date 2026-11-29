---
title: Resources list and link checks
date generated: 2026-11-29
tags: [resources, links, manifests, tools, art-sources]
info: Use when you look for a sorted IIIF link, want to know which links were verified, or want to extend the list.
category: reference
description: How the 90 pasted URLs were sorted into categories, how each was checked, which hosts block automated clients, and a mismatch in the source note.
---

# Resources list and link checks

Request: "please take these 90 urls and embeds and info and organize it into categories of : manifests, art-sources-to-check-out, tools, etc."

## Where things are

- [[RESOURCES]]: the sorted, checked list. Categories: manifests, images, viewers and embeds, pages, art sources to check out, tools, cleanup notes, and where each line came from.
- [[RESOURCES-RAW]]: your original note, verbatim.
- Every URL is accounted for in the sorted list.

## How links were checked

- A Node script (not a browser) requested each URL. The script lived in the session scratchpad and is **not in the repo**; results are in [[RESOURCES]].
- Marked "not verified" (not "broken"): Library of Congress (35 manifests), Heidelberg, National Library of Wales, Trinity College Dublin, HathiTrust. They block automated clients.

## Issues found

- "The Little Butterfly Book by Friedrich Schnack" heads a group that includes the V&A and Folger links, but the Folger manifest is a Shakespeare legal document, not that book.
- A Google search URL in the note had a typo (`sxsrf`) from my transcription; fixed.
- One path in an early transcription pointed at the wrong `iiif-viewers` path; fixed.

## Extending

- **(added)** Raindrop.io and Notion connectors were available in the session; nothing was filed there. The sorted list could be imported if you want it outside the repo.
- New sources to add to search or the gallery are in [[status-open-items-and-ideas]].
