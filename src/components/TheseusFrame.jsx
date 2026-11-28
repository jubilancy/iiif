// Embeds the hosted Theseus viewer (https://theseusviewer.org) in an iframe.
// The /embed route and its query parameters were read from the viewer's own served code on
// 2026-11-28; they are not documented anywhere I could find, so they may change.
//   iiif-content  manifest or collection URL      theme       light | dark | default
//   canvas-index  zero-based canvas               chrome      auto | full | compact
//   accent        "r,g,b"                         image-cover true
const HOST = 'https://theseusviewer.org';

export function theseusEmbedUrl(manifest, { theme = 'default', canvasIndex = 0, chrome = '' } = {}) {
  const u = new URL('/embed', HOST);
  u.searchParams.set('iiif-content', manifest);
  u.searchParams.set('theme', theme === 'light' || theme === 'dark' ? theme : 'default');
  if (canvasIndex > 0) u.searchParams.set('canvas-index', String(canvasIndex));
  if (chrome) u.searchParams.set('chrome', chrome);
  return u.href;
}

export const theseusPageUrl = (manifest) => `${HOST}/?iiif-content=${encodeURIComponent(manifest)}`;

export default function TheseusFrame({ manifest, theme, canvasIndex = 0, chrome = '' }) {
  return (
    <iframe
      className="theseus-frame"
      src={theseusEmbedUrl(manifest, { theme, canvasIndex, chrome })}
      title="Theseus viewer"
      loading="lazy"
      allow="fullscreen"
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-downloads"
    />
  );
}
