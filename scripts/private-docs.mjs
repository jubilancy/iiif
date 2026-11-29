#!/usr/bin/env node
// Encrypts a Markdown file into src/private/<name>.enc.json for the Docs tab ("private" pages).
// The page is public ciphertext; the browser decrypts it with a passphrase (AES-256-GCM, key from
// PBKDF2-SHA256). The plaintext lives in private/ (gitignored) and must never be committed.
//
//   PRIVATE_PASS='your passphrase' node scripts/private-docs.mjs encrypt private/notes.md "Private notes"
//   PRIVATE_PASS='your passphrase' node scripts/private-docs.mjs check src/private/notes.enc.json
//
// The passphrase comes from the environment only, so it stays out of shell history arguments.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename } from 'node:path';
import { createCipheriv, createDecipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';

const ITER = 600000; // OWASP 2023 guidance for PBKDF2-HMAC-SHA256
const norm = (s) => s.normalize('NFKC').trim();
const [cmd, file, label = 'Private notes'] = process.argv.slice(2);
const pass = process.env.PRIVATE_PASS;
if (!cmd || !file || !pass) {
  console.error('Usage: PRIVATE_PASS=… node scripts/private-docs.mjs encrypt <file.md> [label] | check <file.enc.json>');
  process.exit(1);
}
const key = (salt, iter) => pbkdf2Sync(norm(pass), salt, iter, 32, 'sha256');

if (cmd === 'encrypt') {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key(salt, ITER), iv);
  c.setAAD(Buffer.from(label));
  const ct = Buffer.concat([c.update(readFileSync(file)), c.final(), c.getAuthTag()]); // tag last, as WebCrypto expects
  const out = `src/private/${basename(file).replace(/\.md$/, '')}.enc.json`;
  mkdirSync('src/private', { recursive: true });
  writeFileSync(out, `${JSON.stringify({ v: 1, label, kdf: 'PBKDF2-SHA256', iter: ITER, salt: salt.toString('base64'), iv: iv.toString('base64'), ct: ct.toString('base64') })}\n`);
  console.log(`wrote ${out} (${ct.length} bytes)`);
} else if (cmd === 'check') {
  const e = JSON.parse(readFileSync(file, 'utf8'));
  const raw = Buffer.from(e.ct, 'base64');
  const d = createDecipheriv('aes-256-gcm', key(Buffer.from(e.salt, 'base64'), e.iter), Buffer.from(e.iv, 'base64'));
  d.setAAD(Buffer.from(e.label));
  d.setAuthTag(raw.subarray(raw.length - 16));
  try {
    const text = Buffer.concat([d.update(raw.subarray(0, raw.length - 16)), d.final()]).toString('utf8');
    console.log(`decrypts: ${text.length} characters, first line: ${text.split('\n')[0]}`);
  } catch { console.error('wrong passphrase or corrupted file'); process.exit(2); }
}
