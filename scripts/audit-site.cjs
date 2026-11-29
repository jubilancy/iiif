// Browser audit of the whole site in headless Chromium (Playwright). Exercises the gallery,
// search (V&A, Wellcome, Internet Archive), item page (many institutions), viewer, embed,
// theme, Theseus, collage exports and phone-width layout. Prints PASS/FAIL per check.
//   BASE=https://iiif.glosse.me NODE_PATH=$(npm root -g) node scripts/audit-site.cjs ./audit-shots
//   (default BASE is http://localhost:4173, i.e. `npm run build && npx vite preview --port 4173`)
// Not covered in a browser: Art Institute, Smithsonian and Wellcome image tiles; those servers
// refuse the HeadlessChrome user agent (see docs/TESTING.md).
const fs0 = require('fs');
if (process.argv[2]) fs0.mkdirSync(process.argv[2], { recursive: true });
const { chromium } = require('playwright');
const fs = require('fs');
const B = process.env.BASE || 'http://localhost:4173';
const out = process.argv[2];
let pass = 0, fail = 0;
const t = (name, ok, extra = '') => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`); };
(async () => {
  const bypass = B.includes('localhost') ? 'localhost,127.0.0.1' : undefined;
  const browser = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY, ...(bypass ? { bypass } : {}) } });
  const ctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const pageErrors = [];
  const open = async (path, wait = 6000) => {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => pageErrors.push(path + ' :: ' + e.message));
    await p.goto(B + path, { waitUntil: 'load' });
    await p.waitForTimeout(wait);
    return p;
  };
  const scrollAll = async (p) => { await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 150)); } window.scrollTo(0, 0); }); await p.waitForTimeout(2500); };
  const broken = (p) => p.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));

  // ---------- Gallery ----------
  let p = await open('/', 9000);
  t('gallery: 5 cards', (await p.locator('.card').count()) === 5);
  await scrollAll(p);
  t('gallery: no broken <img> left (failed ones become "No preview")', (await broken(p)).length === 0, JSON.stringify(await broken(p)).slice(0, 160));
  await p.fill('input[type=search]', 'wellcome');
  t('gallery: text filter', (await p.locator('.card').count()) === 1);
  await p.fill('input[type=search]', '');
  await p.selectOption('select', 'Internet Archive');
  t('gallery: collection filter', (await p.locator('.card').count()) === 1);
  await p.selectOption('select', '');
  await p.locator('.card', { hasText: 'Anatomy' }).locator('button:has-text("Add to collage")').click();
  t('gallery: add to collage updates nav count', /Collage \(1\)/.test(await p.locator('nav').textContent()));
  await p.locator('.card', { hasText: 'Anatomy' }).locator('button:text-is("View")').click();
  await p.waitForTimeout(7000);
  t('gallery: View opens item page', /\/item\?manifest=/.test(p.url()) && /Anatomy/.test(await p.locator('h1').first().textContent()));
  await p.close();

  // ---------- Search ----------
  for (const [src, q, min] of [['vam', 'print', 20], ['wellcome', 'anatomy', 20], ['archive', 'monet', 20]]) {
    p = await open(`/search?q=${q}&source=${src}`, 7000);
    const n = await p.locator('.card').count();
    t(`search ${src}: results`, n >= min, `${n} cards`);
    await scrollAll(p);
    const br = await broken(p);
    t(`search ${src}: no broken images`, br.length === 0, br.slice(0, 2).join(' '));
    await p.close();
  }
  p = await open('/search?q=print&source=vam', 6000);
  const first = await p.locator('.card strong').first().textContent();
  await p.click('button:has-text("Next")');
  await p.waitForTimeout(5000);
  t('search: next page changes results + URL page=2', /page=2/.test(p.url()) && (await p.locator('.card strong').first().textContent()) !== first);
  await p.click('button:has-text("Previous")');
  await p.waitForTimeout(4000);
  t('search: previous page', !/page=2/.test(p.url()));
  await p.fill('input[type=search]', 'zzzqqxxnothing');
  await p.click('button[type=submit]');
  await p.waitForTimeout(5000);
  t('search: no-results message', (await p.locator('.card').count()) === 0 && /No results/.test(await p.locator('main').textContent()));
  await p.fill('input[type=search]', 'textile');
  await p.click('button[type=submit]');
  await p.waitForTimeout(5000);
  await p.locator('.card button:text-is("View")').first().click();
  await p.waitForTimeout(7000);
  t('search: View opens item page', /\/item\?manifest=/.test(p.url()) && (await p.locator('h1').count()) > 0);
  await p.goBack();
  await p.waitForTimeout(5000);
  t('search: Back restores query', (await p.inputValue('input[type=search]')) === 'textile' && (await p.locator('.card').count()) > 0);
  await p.close();
  p = await open('/search?q=anatomy&source=wellcome', 6000);
  await p.click('button:has-text("Random page")');
  await p.waitForTimeout(5000);
  t('search: random page', (await p.locator('.card').count()) > 0 && /Page \d+ of/.test(await p.locator('.pager').textContent()));
  await p.close();
  p = await open('/search?q=cat&source=archive&public=0', 6000);
  t('search: public-only off respected from URL', !(await p.locator('input[type=checkbox]').isChecked()));
  await p.close();

  // ---------- Item page ----------
  p = await open('/item', 1500);
  await p.fill('input[type=url]', 'https://iiif.vam.ac.uk/collections/O1155200/manifest.json');
  await p.click('button:has-text("Open")');
  await p.waitForTimeout(8000);
  t('item: URL form -> V&A item', /Temptation/.test(await p.locator('h1').first().textContent()) && (await p.locator('.dz-canvas canvas').count()) === 1);
  const hrefs = await p.$$eval('ul.plain a', (as) => as.map((a) => a.href));
  const dl = hrefs.filter((h) => /\/full\//.test(h));
  let dlOk = 0; for (const h of dl) { const r = await ctx.request.get(h); if (r.status() === 200) dlOk++; }
  t('item: image links all 200 (V&A)', dl.length >= 3 && dlOk === dl.length, `${dlOk}/${dl.length}`);
  await p.click('.thumbs li:nth-child(2) button');
  await p.waitForTimeout(3000);
  t('item: thumbnail switches page', (await p.locator('.thumb.on').count()) === 1);
  await p.click('button:has-text("Copy manifest URL")');
  await p.click('button:has-text("Add to collage")');
  t('item: add to collage notice', /collage/i.test(await p.locator('.status').last().textContent()));
  await p.click('text=Full viewer (plugins)');
  await p.waitForTimeout(9000);
  t('item: full viewer tab opens a window', (await p.locator('.item-viewer-box canvas').count()) >= 1);
  await p.close();
  for (const [name, path] of [
    ['IRHT (CNRS)', '/item?manifest=' + encodeURIComponent('https://api.irht.cnrs.fr/ark:/63955/f1x3v4se5m9l/manifest.json')],
    ['Internet Archive v3', '/item?manifest=' + encodeURIComponent('https://iiif.archive.org/iiif/claude-monet-detail-of-clear-morning-with-willows-endlos/manifest.json')],
    ['Wellcome', '/item?manifest=' + encodeURIComponent('https://iiif.wellcomecollection.org/presentation/v2/b22396147')],
    ['Stanford', '/item?manifest=' + encodeURIComponent('https://purl.stanford.edu/sn904cj3429/iiif/manifest')],
    ['Bodleian', '/item?manifest=' + encodeURIComponent('https://iiif.bodleian.ox.ac.uk/iiif/manifest/ae9f6cca-ae5c-4149-8fe4-95e6eca1f73c.json')],
    ['Getty (P3/I3)', '/item?manifest=' + encodeURIComponent('https://media.getty.edu/iiif/manifest/4fc71f54-cd9e-4d68-bb33-3866e5deb530')],
    ['BSB', '/item?manifest=' + encodeURIComponent('https://api.digitale-sammlungen.de/iiif/presentation/v2/bsb00011222/manifest')],
  ]) {
    p = await open(path, 9000);
    const err = await p.locator('.error').allTextContents();
    const h1 = (await p.locator('h1').count()) ? await p.locator('h1').first().textContent() : '';
    const osd = await p.locator('.dz-canvas canvas').count();
    const fb = await p.locator('.dz-fallback').count();
    t(`item ${name}: loads + deep zoom`, !err.length && h1 && (osd === 1 || fb === 1), `h1="${h1.slice(0, 40)}" osd=${osd} fallback=${fb} err=${err.join('|').slice(0, 80)}`);
    await p.close();
  }
  p = await open('/item?manifest=' + encodeURIComponent('https://iiif.wellcomecollection.org/presentation/v2/b33275154'), 7000);
  t('item: multi-part Wellcome Collection is listed, not crashed', /IIIF Collection/.test(await p.locator('main').textContent()));
  await p.close();
  p = await open('/item?manifest=' + encodeURIComponent('https://iiif.europeana.eu/presentation/91609/SMVK_VKM_fotografi_113695/manifest'), 9000);
  t('item Europeana (plain image, language-tagged label): loads', (await p.locator('h1').first().textContent()) === 'map, Map, map' && ((await p.locator('.dz-canvas canvas').count()) === 1 || (await p.locator('.dz-fallback').count()) === 1) && !(await p.locator('.error').count()));
  await p.close();
  p = await open('/item?manifest=' + encodeURIComponent('https://cudl.lib.cam.ac.uk/iiif/MS-ADD-00285-00067'), 8000);
  t('item: manifest with no images shows a clear message (Cambridge)', /lists no images/.test(await p.locator('main').textContent()));
  await p.close();

  p = await open('/item?manifest=' + encodeURIComponent('https://cudl.lib.cam.ac.uk/iiif/collection/sanskrit'), 9000);
  t('item: IIIF Collection lists items (capped)', (await p.locator('main li').count()) > 5 && (await p.locator('main li').count()) <= 300, `${await p.locator('main li').count()} links`);
  await p.close();
  p = await open('/item?manifest=' + encodeURIComponent('https://example.com/nope'), 4000);
  t('item: bad URL gives a clear error', /Could not reach that manifest/.test(await p.locator('.error').first().textContent()));
  await p.close();
  p = await open('/item?manifest=' + encodeURIComponent('https://iiif.vam.ac.uk/collections/O1155200/manifest.json').replace('O1155200', 'O1155200x'), 5000);
  t('item: HTTP error shown (404 manifest)', /HTTP 4\d\d|Could not reach/.test(await p.locator('.error').first().textContent()));
  await p.close();

  // ---------- Viewer / embed / theme ----------
  const VAM = encodeURIComponent('https://iiif.vam.ac.uk/collections/O1155200/manifest.json');
  const IA = encodeURIComponent('https://iiif.archive.org/iiif/claude-monet-detail-of-clear-morning-with-willows-endlos/manifest.json');
  p = await open(`/viewer?manifest=${VAM}&manifest=${IA}`, 10000);
  t('viewer: two manifests open two windows', (await p.locator('[class*="MuiPaper"] [class*="window"], .mirador-window, [id^="window-"]').count()) >= 2 || (await p.locator('canvas').count()) >= 2);
  await p.screenshot({ path: `${out}/b-viewer2.png` });
  await p.close();
  p = await open(`/viewer?manifest=${VAM}&disable=share,cropper,download,downloaddialog,canvaslink`, 9000);
  t('viewer: ?disable= still renders', (await p.locator('canvas').count()) >= 1);
  await p.close();
  p = await open(`/embed?manifest=${VAM}`, 9000);
  t('embed: no site chrome, viewer present', (await p.locator('.topbar').count()) === 0 && (await p.locator('canvas').count()) >= 1);
  await p.close();
  p = await open('/', 3000);
  await p.click('[aria-label="Toggle theme"]');
  const dark = await p.evaluate(() => document.documentElement.dataset.theme);
  await p.reload({ waitUntil: 'load' });
  await p.waitForTimeout(2500);
  t('theme: toggle persists across reload', (await p.evaluate(() => document.documentElement.dataset.theme)) === dark);
  await p.close();

  // ---------- Theseus ----------
  p = await open('/theseus', 1500);
  t('theseus: landing form + examples', (await p.locator('input[type=url]').count()) === 1 && (await p.locator('ul.plain li').count()) >= 2);
  await p.fill('input[type=url]', 'https://iiif.io/api/cookbook/recipe/0045-css/manifest.json');
  await p.click('button:has-text("Open")');
  await p.waitForTimeout(12000);
  let fr = p.frames().find((f) => /theseusviewer\.org/.test(f.url()));
  t('theseus: form opens the embedded viewer', !!fr && /iiif-content=/.test(fr.url()) && /Koto/.test(await fr.title().catch(() => '')), fr ? fr.url().slice(0, 90) : 'no frame');
  await p.close();
  p = await open('/item/vam/O1155200', 6000);
  await p.click('button[role=tab]:has-text("Theseus")');
  await p.waitForTimeout(11000);
  fr = p.frames().find((f) => /theseusviewer\.org/.test(f.url()));
  t('theseus: item page tab shows the item', !!fr && /Temptation/.test(await fr.title().catch(() => '')));
  t('theseus: item page has "Open in Theseus" link', (await p.locator('a:has-text("Open in Theseus")').count()) === 1);
  await p.close();

  // ---------- Docs ----------
  p = await open('/docs', 3000);
  const docLinks = await p.$$eval('.docs-body .doclist a', (as) => as.map((a) => a.getAttribute('href')));
  t('docs: index lists every file in docs/', docLinks.length === fs.readdirSync('docs').filter((f) => f.endsWith('.md')).length + fs.readdirSync('docs/chat-archive').filter((f) => f.endsWith('.md')).length, `${docLinks.length} links`);
  t('docs: nav tab is active', /active/.test(await p.locator('nav[aria-label=Main] a:has-text("Docs")').getAttribute('class')));
  let docFail = [];
  for (const href of docLinks) {
    await p.goto(B + href, { waitUntil: 'load' });
    await p.waitForTimeout(700);
    const txt = await p.locator('.docs-body').innerText();
    const bad = [];
    if (!(await p.locator('.docs-body h1').count())) bad.push('no h1');
    if (/\[\[|\]\]/.test(txt)) bad.push('raw wikilink');
    if (/^---$/m.test(txt) || /date generated:/.test(txt)) bad.push('frontmatter shown');
    if (/Not found/.test(txt)) bad.push('not found');
    if (txt.length < 150) bad.push('too short');
    if (bad.length) docFail.push(href + ' ' + bad.join(','));
  }
  t('docs: every doc renders (h1, no raw wikilinks/frontmatter)', docFail.length === 0, docFail.slice(0, 3).join(' | '));
  await p.goto(B + '/docs/SOURCES-GUIDE', { waitUntil: 'load' });
  await p.waitForTimeout(1500);
  t('docs: tables render', (await p.locator('.docs-body table').count()) >= 8);
  t('docs: external links open in a new tab', (await p.$$eval('.docs-body a[href^="http"]', (as) => as.every((a) => a.target === '_blank'))));
  await p.goto(B + '/docs/chat-archive/00-index', { waitUntil: 'load' });
  await p.waitForTimeout(1500);
  await p.locator('.docs-body a[href^="/docs/chat-archive/"]').first().click();
  await p.waitForTimeout(800);
  t('docs: wikilink navigates inside the app', /\/docs\/chat-archive\/[^/]+$/.test(p.url()) && (await p.locator('.docs-body h1').count()) > 0, p.url().replace(B, ''));
  await p.goto(B + '/docs/TESTING', { waitUntil: 'load' });
  await p.waitForTimeout(1200);
  await p.locator('.docs-body a:has-text("SOURCES-GUIDE")').first().click();
  await p.waitForTimeout(800);
  t('docs: relative .md link navigates inside the app', /\/docs\/SOURCES-GUIDE$/.test(p.url()), p.url().replace(B, ''));
  await p.goto(B + '/docs/does-not-exist', { waitUntil: 'load' });
  await p.waitForTimeout(1000);
  t('docs: unknown path shows a not-found page', /Not found/.test(await p.locator('.docs-body').innerText()));
  await p.close();

  // ---------- Private (encrypted) docs ----------
  p = await open('/docs/private/notes', 2000);
  t('private: page asks for a passphrase and shows no content', (await p.locator('input[type=password]').count()) === 1 && !/Rombout|Cloudinary|artvee/i.test(await p.content()));
  await p.fill('input[type=password]', 'definitely wrong passphrase');
  await p.click('button:has-text("Unlock")');
  await p.waitForTimeout(4000);
  t('private: wrong passphrase is rejected', /Wrong passphrase/.test(await p.locator('[role=alert]').textContent()) && !/Rombout/i.test(await p.locator('.docs-body').innerText()));
  if (process.env.PRIVATE_PASS) {
    await p.fill('input[type=password]', process.env.PRIVATE_PASS);
    await p.click('button:has-text("Unlock")');
    await p.waitForTimeout(6000);
    const txt = await p.locator('.docs-body').innerText();
    t('private: right passphrase decrypts and renders the notes', /Notes, organized/.test(txt) && /Rombout/.test(txt) && !/\[\[/.test(txt), `${txt.length} chars`);
  }
  await p.close();

  // ---------- Collage ----------
  p = await open('/collage', 1500);
  await p.fill('textarea', ['https://iiif.vam.ac.uk/collections/O1155200/manifest.json', 'https://iiif.wellcomecollection.org/presentation/v2/b22396147', 'https://iiif.vam.ac.uk/collections/O1155200/manifest.json', 'not a url', 'https://example.com/nope'].join('\n'));
  await p.click('button:has-text("Add to collage")');
  await p.waitForTimeout(12000);
  const cardsN = await p.locator('.card').count();
  t('collage: adds valid, dedupes, keeps failures in box', cardsN >= 2 && /example\.com\/nope/.test(await p.inputValue('textarea')) && !/not a url/.test(await p.inputValue('textarea')), `${cardsN} cards`);
  const first0 = await p.locator('.card strong').first().textContent();
  await p.locator('.card').first().locator('button[aria-label="Move later"]').click();
  t('collage: reorder', (await p.locator('.card strong').first().textContent()) !== first0);
  const link = await p.inputValue('.linkbox');
  t('collage: shareable link lists every manifest', (link.match(/manifest=/g) || []).length === (await p.locator('.card').count()));
  const [d1] = await Promise.all([p.waitForEvent('download'), p.click('text=Download IIIF Collection (JSON)')]);
  const j = JSON.parse(fs.readFileSync(await d1.path(), 'utf8'));
  t('collage: Collection JSON valid', j.type === 'Collection' && j.items.length === (await p.locator('.card').count()));
  const [d2] = await Promise.all([p.waitForEvent('download'), p.click('text=Download PNG collage')]);
  t('collage: PNG downloads', fs.statSync(await d2.path()).size > 2000);
  await p.locator('.card').first().locator('button:has-text("Remove")').click();
  t('collage: remove', (await p.locator('.card').count()) === cardsN - 1);
  await p.click('button:has-text("Clear all")');
  t('collage: clear all', (await p.locator('.card').count()) === 0);
  await p.close();

  // ---------- Mobile layout ----------
  const mctx = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 375, height: 800 } });
  for (const path of ['/', '/search?q=print&source=vam', '/item/vam/O1155200', '/collage', '/docs', '/docs/SOURCES-GUIDE', '/theseus']) {
    const mp = await mctx.newPage();
    await mp.goto(B + path, { waitUntil: 'load' });
    await mp.waitForTimeout(6000);
    const over = await mp.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    t(`mobile 375px ${path}: no horizontal scroll`, over <= 1, `overflow ${over}px`);
    if (path.startsWith('/item')) await mp.screenshot({ path: `${out}/b-mobile-item.png` });
    await mp.close();
  }
  t('no uncaught page errors in the whole run', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
  console.log(`\n${pass} passed, ${fail} failed`);
  await browser.close();
})();
