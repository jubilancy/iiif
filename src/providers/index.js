import vam from './vam.js';
import artic from './artic.js';
import wellcome from './wellcome.js';
import archive from './archive.js';

export const providers = [vam, artic, wellcome, archive];
export const providerById = Object.fromEntries(providers.map((p) => [p.id, p]));

import { shortcutSources } from './shortcuts.js';

// Everything usable as /item/<id>/<record>: search providers that know their manifest URL, plus shortcut-only sources.
export const itemShortcuts = [
  ...providers.filter((p) => p.manifestFor).map((p) => ({ id: p.id, name: p.name, segments: 1, example: p.id === 'vam' ? 'O1155200' : undefined, manifestFor: p.manifestFor })),
  ...shortcutSources,
];
export const shortcutById = Object.fromEntries(itemShortcuts.map((p) => [p.id, p]));
