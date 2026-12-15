// Renders every office's slides to 1920x1080 PNGs plus one PDF per office.
//   node render.js                 -> all offices
//   node render.js ann-arbor       -> one office
// Output: slides/out/<office>/NN-kind.png and slides/out/<office>.pdf
// Upload the PDF with "Add photos, videos, PDF" in the phone panel: each page becomes a slide.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const here = __dirname;
const officesDir = path.join(here, 'content', 'offices');
const wanted = process.argv.slice(2);
const offices = fs.readdirSync(officesDir).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3))
  .filter(id => !wanted.length || wanted.includes(id));

(async () => {
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  for (const id of offices) {
    const url = 'file://' + path.join(here, 'template.html') + '?render&office=' + encodeURIComponent(id);
    await page.goto(url);
    await page.waitForFunction(() => window.SLIDES_READY || window.SLIDES_ERROR, null, { timeout: 15000 });
    const err = await page.evaluate(() => window.SLIDES_ERROR);
    if (err) throw new Error(id + ': ' + err);
    await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));

    const outDir = path.join(here, 'out', id);
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.mkdirSync(outDir, { recursive: true });
    const slides = await page.$$('section.slide');
    const drafts = [];
    for (let i = 0; i < slides.length; i++) {
      const kind = await slides[i].getAttribute('data-kind');
      const name = String(i + 1).padStart(2, '0') + '-' + kind + '.png';
      await slides[i].screenshot({ path: path.join(outDir, name) });
      if (await slides[i].$('.draft')) drafts.push(name);
    }
    await page.pdf({ path: path.join(here, 'out', id + '.pdf'), width: '1920px', height: '1080px', printBackground: true, pageRanges: '' });
    console.log(`${id}: ${slides.length} slides` + (drafts.length ? ` (${drafts.length} still have [placeholders])` : ''));
  }
  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
