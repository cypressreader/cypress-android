/* A story the magazine never tried to fetch is not thrown out of the edition.
 *
 * 7 Dec 2026, a friend's phone, on video: the Contents said "34 stories, 6 ready so far", and seven seconds
 * later "6 stories" with one line listed. Her phone was holding fetches back (Battery Saver, Data Saver or a
 * low battery - dpOk), so the preparing pass ended having tried nothing, and weSettle dropped every story
 * that was not already stored as if it had failed three times.
 *
 *   node tests/we_saver.js
 */
const { openApp } = require('../scripts/edition/app');
const BODY = 'The decision landed late in the day, and the people who had pressed for it for years were not in '
  + 'the room to hear it read out. What follows is an account of how it came about, drawn from the documents.';
const PAGE = '<!doctype html><html><head><meta charset="utf-8"><title>A stand-in article</title></head><body><article>'
  + '<h1>A stand-in article</h1>' + Array.from({ length: 14 }, (_, i) => '<p>' + BODY + ' Paragraph ' + (i + 2) + '.</p>').join('')
  + '</article></body></html>';
(async () => {
  const app = await openApp({ viewport: { width: 412, height: 915 }, wake: false });
  const p = app.page; let fails = 0;
  const bad = m => { fails++; console.log('FAIL ' + m) };
  try {
    await app.ctx.route(u => !/^(127\.0\.0\.1|localhost)$/.test(u.hostname), (r, q) => {
      if (!/^(document|fetch|xhr)$/.test(q.resourceType())) return r.continue().catch(() => {});
      return r.fulfill({ contentType: 'text/html', body: PAGE }).catch(() => {});
    });
    await p.waitForTimeout(1200);
    await p.click('text=Get started', { timeout: 1500 }).catch(() => {});
    /* the phone goes into Battery Saver with a few stories already stored, as hers had */
    const n0 = await p.evaluate(async () => { document.querySelectorAll('dialog[open]').forEach(d => d.close());
      DEV.powerSave = true; S.sel = 'we'; render(); await new Promise(r => setTimeout(r, 300));
      WE.cur.slice(0, 3).forEach(a => acPut(a.link, '<p>' + 'A stored story, long enough to count. '.repeat(40) + '</p>', 1));
      return WE.cur.length });
    await p.waitForTimeout(14000);
    const r = await p.evaluate(() => ({ cur: WE.cur.length, gone: WE.gone ? WE.gone.size : 0, say: (document.querySelector('.we-rdy') || {}).textContent || '' }));
    if (r.cur !== n0 || r.gone) bad('stories that were never tried left the edition: ' + n0 + ' became ' + r.cur);
    else console.log('ok   with Battery Saver on the edition keeps all ' + n0 + ' stories (' + r.say + ')');
    /* saver off, magazine reopened: the rest are prepared */
    await p.evaluate(() => { DEV.powerSave = false; render() });
    let got = 0; for (let i = 0; i < 30 && got < n0; i++) { await p.waitForTimeout(2000); got = await p.evaluate(() => WE.cur.filter(a => acHas(a.link)).length) }
    const c2 = await p.evaluate(() => WE.cur.length);
    if (c2 < n0 || got < n0) bad('after Battery Saver went off the edition was not made whole: ' + got + ' of ' + c2 + ' ready, was ' + n0);
    else console.log('ok   Battery Saver off: all ' + n0 + ' prepared');
  } finally { await app.close() }
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
