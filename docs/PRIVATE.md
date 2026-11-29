---
title: Private pages
date generated: 2026-11-29
tags: [docs, private, encryption, security]
info: Read before adding or changing a private page, or if you lose the passphrase.
category: how-to
description: How encrypted private pages work in the Docs tab, what they do and do not protect, and how to add or re-key one.
---

# Private pages

The Docs tab can show **encrypted pages**. The repository and the deployed site hold only ciphertext; the browser decrypts a page after you type the passphrase.

## What this protects, and what it does not

- The page text is encrypted with AES-256-GCM. The key comes from the passphrase through PBKDF2-SHA256 with 600,000 iterations. A wrong passphrase fails; nothing readable is sent to the browser until you unlock.
- The repository and site are **public**, so anyone can download the ciphertext and try passphrases offline. Protection rests on the passphrase being long and random. The one generated for the first page has 100 bits of randomness, which is far beyond practical guessing at this cost.
- This is not access control. The existence of the page, its title ("Private notes") and its approximate size are visible. If the passphrase leaks, the page is readable by anyone who has it, including from old copies of the ciphertext.
- Never commit the plaintext. It lives in `private/` at the repository root, which is gitignored.
- Decryption uses the browser's Web Crypto API, which needs HTTPS (the site has it).

## Add or re-key a page

The passphrase goes in an environment variable, not on the command line.

```bash
PRIVATE_PASS='your long random passphrase' node scripts/private-docs.mjs encrypt private/notes.md "Private notes"
PRIVATE_PASS='your long random passphrase' node scripts/private-docs.mjs check src/private/notes.enc.json
```

- `encrypt` writes `src/private/<name>.enc.json` (commit this file). Run it again with a new passphrase to re-key; commit the new file.
- `check` decrypts the file in Node to confirm the passphrase works.
- A page appears in the Docs sidebar under "Private (encrypted)" and at `/docs/private/<name>`.

## If you lose the passphrase

There is no recovery. Re-encrypt from your original plaintext with a new passphrase and commit the new `.enc.json`. Old versions of the ciphertext stay in git history and remain readable with the old passphrase, so assume anything once published could be read by someone who has that passphrase.
