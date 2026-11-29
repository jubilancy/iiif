import { useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Link, navigate } from '../lib/router.jsx';

// Every Markdown file under docs/ is bundled at build time and shown here, so the Docs tab
// always matches the folder. Route: /docs (index) and /docs/<path without .md>.
const files = import.meta.glob('../../docs/**/*.md', { query: '?raw', import: 'default', eager: true });

const REPO = 'https://github.com/jubilancy/iiif/blob/main';

function parse(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?/);
  const meta = {};
  let body = raw;
  if (m) {
    body = raw.slice(m[0].length);
    for (const line of m[1].split('\n')) {
      const kv = line.match(/^([A-Za-z][\w ]*):\s*(.*)$/);
      if (kv) meta[kv[1].trim()] = kv[2].trim();
    }
  }
  const tags = (meta.tags || '').replace(/^\[|\]$/g, '').split(',').map((t) => t.trim()).filter(Boolean);
  const h1 = body.match(/^#\s+(.+)$/m);
  return { meta, tags, body, title: meta.title || (h1 && h1[1]) || '' };
}

const DOCS = Object.entries(files).map(([path, raw]) => {
  const rel = path.replace(/^.*\/docs\//, '').replace(/\.md$/, '');
  const d = parse(raw);
  return { rel, ...d, title: d.title || rel };
}).sort((a, b) => a.rel.localeCompare(b.rel, undefined, { numeric: true }));

const BY_REL = Object.fromEntries(DOCS.map((d) => [d.rel, d]));
const BY_STEM = {};
DOCS.forEach((d) => { BY_STEM[d.rel.split('/').pop().toLowerCase()] = d; });

const ORDER = ['TODO', 'RESOURCES', 'SOURCES-GUIDE', 'SOURCES', 'TESTING', 'DEPLOY', 'RESOURCES-RAW'];

// Resolve a link found inside a document to an in-app route or an external URL.
function resolveHref(href, fromRel) {
  if (!href) return { external: true, href: '#' };
  if (/^(https?:|mailto:)/i.test(href)) return { external: true, href };
  if (href.startsWith('#')) return { anchor: true, href };
  if (href.startsWith('/docs')) return { to: href }; // already an in-app route (rewritten wikilinks)
  const [pathPart] = href.split('#');
  const dir = fromRel.includes('/') ? fromRel.slice(0, fromRel.lastIndexOf('/')) : '';
  const parts = `${dir}/${pathPart}`.split('/').filter((x) => x !== '' && x !== '.');
  const out = [];
  parts.forEach((x) => (x === '..' ? out.pop() : out.push(x)));
  const target = out.join('/');
  const noExt = target.replace(/\.md$/, '');
  if (BY_REL[noExt]) return { to: `/docs/${noExt}` };
  return { external: true, href: `${REPO}/docs/${target}` };
}

function renderWikilinks(body) {
  return body.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, name, label) => {
    const d = BY_STEM[name.trim().toLowerCase()];
    return d ? `[${(label || d.title).trim()}](/docs/${d.rel})` : (label || name);
  });
}

function Index() {
  const top = DOCS.filter((d) => !d.rel.includes('/')).sort((a, b) => (ORDER.indexOf(a.rel) + 99 * (ORDER.indexOf(a.rel) < 0)) - (ORDER.indexOf(b.rel) + 99 * (ORDER.indexOf(b.rel) < 0)));
  const archive = DOCS.filter((d) => d.rel.startsWith('chat-archive/'));
  const item = (d) => (
    <li key={d.rel}>
      <Link to={`/docs/${d.rel}`}>{d.title}</Link>
      {d.meta.description && <span className="muted small"> — {d.meta.description}</span>}
    </li>
  );
  return (
    <>
      <h1>Docs</h1>
      <p className="muted">The Markdown files in the repository's <code>docs/</code> folder, rendered from the same build as the site.</p>
      <ul className="doclist">{top.map(item)}</ul>
      {PRIVATE.length > 0 && (
        <>
          <h2>Private (encrypted)</h2>
          <p className="muted small">Stored as ciphertext in the repository; they need a passphrase to read.</p>
          <ul className="privlist">{PRIVATE.map((p) => <li key={p.name}><Link to={`/docs/private/${p.name}`}>{p.label}</Link></li>)}</ul>
        </>
      )}
      {archive.length > 0 && (
        <>
          <h2>Project notes (chat archive)</h2>
          <ul className="doclist">{archive.map(item)}</ul>
        </>
      )}
    </>
  );
}

// Private pages: encrypted at build time (scripts/private-docs.mjs), decrypted in the browser.
// The repository and the site only ever hold ciphertext; the passphrase is never stored.
const encrypted = import.meta.glob('../private/*.enc.json', { eager: true, import: 'default' });
const PRIVATE = Object.entries(encrypted).map(([path, e]) => ({ name: path.split('/').pop().replace('.enc.json', ''), ...e }));

const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function decrypt(entry, passphrase) {
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey('raw', enc.encode(passphrase.normalize('NFKC').trim()), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(entry.salt), iterations: entry.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const buf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(entry.iv), additionalData: enc.encode(entry.label) }, key, b64(entry.ct));
  return new TextDecoder().decode(buf);
}

function PrivateDoc({ entry }) {
  const [pass, setPass] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { document.title = `${entry.label} · Docs · IIIF at glosse.me`; return () => { document.title = 'IIIF at glosse.me'; }; }, [entry]);
  async function unlock(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      if (!crypto?.subtle) throw new Error('This browser blocks decryption on this page (it needs HTTPS).');
      setText(await decrypt(entry, pass));
      setPass('');
    } catch (err) {
      setError(/blocks/.test(String(err.message)) ? err.message : 'Wrong passphrase.');
    }
    setBusy(false);
  }
  if (text) {
    return (
      <article className="doc private">
        <p className="muted small">Decrypted in your browser. Close the tab to lock it again.</p>
        <Md body={text} rel="private/x" />
      </article>
    );
  }
  return (
    <article className="doc">
      <h1>{entry.label}</h1>
      <p className="muted">This page is encrypted. Enter the passphrase to read it.</p>
      <form className="row" onSubmit={unlock}>
        <input type="password" autoComplete="off" required value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Passphrase" aria-label="Passphrase" />
        <button type="submit" disabled={busy}>{busy ? 'Decrypting…' : 'Unlock'}</button>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
    </article>
  );
}

function Md({ body, rel }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        a: ({ href, children }) => {
          const r = resolveHref(href, rel);
          if (r.to) return <Link to={r.to}>{children}</Link>;
          if (r.anchor) return <a href={r.href}>{children}</a>;
          return <a href={r.href} target="_blank" rel="noopener noreferrer">{children}</a>;
        },
        table: ({ children }) => <div className="table-wrap"><table>{children}</table></div>,
      }}
    >
      {body}
    </ReactMarkdown>
  );
}

function Doc({ doc }) {
  const body = useMemo(() => renderWikilinks(doc.body), [doc]);
  useEffect(() => { document.title = `${doc.title} · Docs · IIIF at glosse.me`; return () => { document.title = 'IIIF at glosse.me'; }; }, [doc]);
  const hasH1 = /^#\s/m.test(doc.body);
  return (
    <article className="doc">
      {!hasH1 && <h1>{doc.title}</h1>}
      {(doc.meta.description || doc.meta.info) && (
        <div className="doc-meta">
          {doc.meta.description && <p>{doc.meta.description}</p>}
          {doc.meta.info && <p className="muted small">{doc.meta.info}</p>}
          {doc.tags.length > 0 && <p className="tags">{doc.tags.map((t) => <span key={t} className="tag">{t}</span>)}</p>}
        </div>
      )}
      <Md body={body} rel={doc.rel} />
      <p className="muted small">Source: <a href={`${REPO}/docs/${doc.rel}.md`} target="_blank" rel="noreferrer">docs/{doc.rel}.md</a></p>
    </article>
  );
}

export default function Docs({ path }) {
  const rel = decodeURIComponent(path.replace(/^\/docs\/?/, '')).replace(/\/$/, '');
  const doc = rel ? BY_REL[rel] : null;
  const groups = useMemo(() => ({
    top: DOCS.filter((d) => !d.rel.includes('/')),
    archive: DOCS.filter((d) => d.rel.startsWith('chat-archive/')),
  }), []);
  return (
    <div className="docs-layout">
      <nav className="docs-nav" aria-label="Docs">
        <Link to="/docs" className={!rel ? 'on' : ''}>All docs</Link>
        {groups.top.map((d) => <Link key={d.rel} to={`/docs/${d.rel}`} className={rel === d.rel ? 'on' : ''}>{d.title}</Link>)}
        {PRIVATE.length > 0 && <p className="docs-group">Private (encrypted)</p>}
        {PRIVATE.map((p) => <Link key={p.name} to={`/docs/private/${p.name}`} className={rel === `private/${p.name}` ? 'on' : ''}>{p.label}</Link>)}
        {groups.archive.length > 0 && <p className="docs-group">Project notes</p>}
        {groups.archive.map((d) => <Link key={d.rel} to={`/docs/${d.rel}`} className={rel === d.rel ? 'on' : ''}>{d.title}</Link>)}
      </nav>
      <section className="docs-body">
        {!rel && <Index />}
        {rel && doc && <Doc doc={doc} />}
        {rel.startsWith('private/') && PRIVATE.find((p) => `private/${p.name}` === rel) && <PrivateDoc key={rel} entry={PRIVATE.find((p) => `private/${p.name}` === rel)} />}
        {rel && !doc && !(rel.startsWith('private/') && PRIVATE.find((p) => `private/${p.name}` === rel)) && (
          <>
            <h1>Not found</h1>
            <p className="muted">There is no document at <code>docs/{rel}.md</code>.</p>
            <button onClick={() => navigate('/docs')}>All docs</button>
          </>
        )}
      </section>
    </div>
  );
}
