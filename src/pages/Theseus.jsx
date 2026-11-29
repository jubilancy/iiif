import { useState } from 'react';
import TheseusFrame, { theseusPageUrl } from '../components/TheseusFrame.jsx';
import { navigate, Link } from '../lib/router.jsx';

const EXAMPLES = [
  ['IIIF Cookbook: CSS recipe', 'https://iiif.io/api/cookbook/recipe/0045-css/manifest.json'],
  ['V&A: The Temptation of Adam', 'https://iiif.vam.ac.uk/collections/O1155200/manifest.json'],
];

export default function Theseus({ search, theme }) {
  const sp = new URLSearchParams(search);
  const manifest = sp.get('manifest') || sp.get('iiif-content') || '';
  const [input, setInput] = useState('');

  if (!manifest) {
    return (
      <section className="page">
        <h1>Theseus viewer</h1>
        <p className="muted">View any IIIF manifest or collection in the hosted <a href="https://theseusviewer.org" target="_blank" rel="noreferrer">Theseus viewer</a>, embedded here.</p>
        <form className="row" onSubmit={(e) => { e.preventDefault(); if (input.trim()) navigate(`/theseus?manifest=${encodeURIComponent(input.trim())}`); }}>
          <input type="url" required value={input} onChange={(e) => setInput(e.target.value)} placeholder="https://iiif.io/api/cookbook/recipe/0045-css/manifest.json" aria-label="Manifest URL" />
          <button type="submit">Open</button>
        </form>
        <ul className="plain">{EXAMPLES.map(([label, u]) => <li key={u}><Link to={`/theseus?manifest=${encodeURIComponent(u)}`}>{label}</Link></li>)}</ul>
      </section>
    );
  }
  return (
    <div className="theseus-page">
      <div className="theseus-bar">
        <span className="muted small">Theseus viewer · <a href={manifest} target="_blank" rel="noreferrer">manifest</a> · <a href={theseusPageUrl(manifest)} target="_blank" rel="noreferrer">open on theseusviewer.org ↗</a> · <Link to={`/item?manifest=${encodeURIComponent(manifest)}`}>item page</Link></span>
      </div>
      <TheseusFrame manifest={manifest} theme={theme} />
    </div>
  );
}
