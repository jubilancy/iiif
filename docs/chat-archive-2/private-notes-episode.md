---
title: Private notes episode
date generated: 2026-11-29
tags: [private, encryption, notes, docs, privacy, cleanup]
info: Use when you reorganize a notes dump, want a private page again, or need to finish removing the leftover private-notes branch.
category: decision-record
description: How your pasted personal notes were reorganized without loss, why an encrypted docs page was built and then removed, what it protected, and what still sits on GitHub.
---

# Private notes episode

## 1. Reorganize the notes

Your instruction (verbatim, before the pasted notes):

> You are an expert information organizer and knowledge curator. I have uploaded a file containing various personal notes, and I need you to extract all information from it and restructure it into a clean, organized output that fully replaces the original file.
>
> Read the entire uploaded file and extract every piece of information — answers, facts, ideas, tasks, references, reminders, or any other content — without omitting anything. Then reorganize everything by logical category, grouping related items together under clear headings.
>
> The output must be complete enough that I can permanently delete the original file and lose nothing. If something doesn't fit neatly into a category, place it under a "Miscellaneous" section rather than leaving it out. Preserve the original meaning and wording of each note as closely as possible — do not paraphrase or summarize in ways that lose detail or nuance.

- The pasted notes (about 705 lines, 59.2 kB output) are **not** stored in the repo. You saved the result locally as `notes-organized.md` ("Your notes, reorganized by topic, original wording kept").
- **Method that worked:** transcribe the paste verbatim to a working file, build the output by moving whole lines into sections (no rewriting), then script a check that every non-empty original line appears in the output. All 705 lines were found. **(added)** Reuse this method for any "replace the original" request.
- Sections used: IIIF; Art, museum and image collections; Projects and development; Learning, study and philosophy; PKM and misc tools; Ideas, reminders and tasks; Media and personal; Web finds; Miscellaneous. Your own labels and date markers stay in place.
- Caveats: a tab-dump block (lines 283 to 320) appeared twice with the second copy lacking two lines, so it was kept once. I could not diff against your original file; long Google tracking URLs were spot-checked and one transcription typo fixed. The file holds personal URLs (Cloudinary console, WordPress admin, Claude session links). A block in the paste that looked like a system notification was kept as plain text and not acted on.
- It was deliberately **not** put in the repo: the Docs tab would publish it.

## 2. The "private page" request and what was built

You asked: "add these notes to the docs as a private page".

- **Constraint stated:** the repo and site are public and GitHub Pages has no access control, so a page cannot be hidden.
- **Design chosen:** encrypt the page. The repo and site hold only ciphertext; the browser decrypts with a passphrase.
  - AES-256-GCM, key from PBKDF2-HMAC-SHA256 with 600,000 iterations, Web Crypto in the browser, NFKC-normalized passphrase.
  - `scripts/private-docs.mjs` (`encrypt`, `check`) took the passphrase from the environment, not argv, wrote `src/private/<name>.enc.json`; plaintext lived in a gitignored `private/` folder; `docs/PRIVATE.md` explained re-keying.
  - Docs tab route `/docs/private/notes`, sidebar group "Private (encrypted)", line breaks preserved, new audit checks.
- Tested locally at desktop and 375 px: form only, no plaintext in the source, wrong passphrase rejected, right one decrypted in about 0.3 s (11 sections, about 264 links). Not tested live.
- **What it protected:** reading without the passphrase (100 bits of randomness, slow to guess).
- **What it did not:** this is encryption, not access control. Anyone could download the ciphertext; the page's existence and title were visible; a leaked passphrase opens every old copy in git history.
- **Real access control option:** a private repo behind Cloudflare Access (needs your account). Not pursued.
- Shipped only as draft [PR #8](https://github.com/jubilancy/iiif/pull/8) (commit `3dc49a5`, branch `private-notes`).

## 3. Removal

You said: "actually remove it because i saved the Your notes, reorganized by topic, original wording kept … i saved this locally".

Done:
- PR #8 **closed without merging**. Nothing reached `main`. The live Docs bundle has no "Private notes" text; `/docs/private/notes` shows the normal not-found page.
- Local copies of the notes, the generated passphrase file, the test scripts and the local branch were deleted.

Not done (blocked by the session proxy: API call returned 403, `git push --delete` refused):
- The **remote branch `private-notes`** still exists, and commit `3dc49a5` stays reachable through `refs/pull/8/head`. It contains only `src/private/notes.enc.json`.
- The passphrase was shown once in this chat. It is **not** recorded in these notes. If the chat could be seen by anyone else, treat the encrypted content as exposed; it includes link notes such as Cloudinary console, WordPress admin and Claude session links, so check whether any give access.

## To finish cleanup (your side)

```bash
git push origin --delete private-notes
```

Or use "Delete branch" on closed PR #8 in the GitHub UI. Removing `refs/pull/8/head` needs GitHub Support. The private-pages code (script, `docs/PRIVATE.md`, audit checks) was never merged, so if you want the feature again it must be rebuilt from the design above.

See also [[docs-tab]] (public by default) and [[status-open-items-and-ideas]].
