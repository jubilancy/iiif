# iiif.glosse.me

A IIIF viewer, gallery and collage maker built on [Mirador 4](https://github.com/ProjectMirador/mirador).

- **Viewer** (`/viewer?manifest=URL`, repeat `manifest=` to compare). Mirador 4 with image tools, share, download, annotation editor, canvas navigation, keyboard shortcuts, image cropper and canvas link plugins.
- **Item page** (`/item?manifest=URL`, or a shortcut like `/item/vam/O1155200`; sources: vam, artic, archive, wellcome, smithsonian, cambridge, bsb, europeana (two id parts: `/item/europeana/91609/SMVK_VKM_fotografi_1991944`), princeton, nypl; defined in `src/providers/shortcuts.js`): a collections-style page for any IIIF manifest (Presentation 2.x or 3.x). Deep zoom is read straight from the source's IIIF Image API (`info.json`), with metadata, rights, image-size links, a link back to the manifest, and a "Full viewer (plugins)" tab that embeds Mirador with the plugins.
- **Theseus** (`/theseus?manifest=URL`, or the Theseus tab on an item page): the hosted [Theseus viewer](https://theseusviewer.org) embedded in an iframe via its `/embed` route.
- **Gallery** (`/`): items from `public/gallery.csv`. The default page for visitors who have no manifest list.
- **Search** (`/search`): search the V&A, Art Institute of Chicago, Wellcome Collection and the Internet Archive (all publish IIIF manifests), with a public-domain/open filter.
- **Collage** (`/collage`): paste manifest URLs, one per line, then export a shareable link, a IIIF Collection JSON, or a PNG collage.
- **Embed** (`/embed?manifest=URL`): chrome-less viewer for iframes.

## Develop

```bash
npm install
npm run dev      # local dev server
npm run build    # production build to dist/
```

Plugin switches (query string): `?disable=share,cropper` turns plugins off; `?enable=textoverlay` turns the opt-in text overlay on. Names are listed in `src/plugins.js`.

## Testing

`node scripts/audit-site.cjs` runs a browser audit of every feature; the Node scripts sample items from each source. See [docs/TESTING.md](docs/TESTING.md) and [docs/SOURCES-GUIDE.md](docs/SOURCES-GUIDE.md).

## Add your own manifests

```bash
node scripts/make-manifest.mjs --name my-item --label "My item" \
  --rights https://creativecommons.org/publicdomain/zero/1.0/ \
  https://example.org/iiif/2/some-image/info.json
```

This writes `public/manifests/my-item.json`. Add a row to `public/gallery.csv` (`manifest_url,title,thumbnail,collection,notes`) to list it in the gallery. Deployment (GitHub Actions to GitHub Pages, Cloudflare as an alternative) is in [docs/DEPLOY.md](docs/DEPLOY.md); the plan and status are in [docs/TODO.md](docs/TODO.md).

## Credits and licence

MIT licensed (see `LICENSE`); keep the copyright notice when reusing. Built on Mirador and its plugins (see `package.json`). Collection data and images come from their institutions under each source's own terms; the app shows attribution and rights next to every result.
