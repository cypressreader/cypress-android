/* A BOX OPEN OVER THE PAGE TAKES ITS FIRST TAP (David, 2 Dec 2026, on the Fold: "When changing themes or removing a feed I have to click twice").
 *
 * On a wide screen, with a story open, the sites panel slides in over it (`body.sideshow`), and since 22 Nov a tap outside that panel only closes it -
 * it does not also open the story or turn the page under the finger. But "outside the panel" also meant the box asking "Remove this site?" and the
 * Settings screen: the first tap on Remove, or on a theme, was taken to close the panel and thrown away. A <dialog> is not the page under the finger.
 *
 *   node tests/side_tap.js
 */
const { openApp } = require('../scripts/edition/app');
(async () => {
  let fails = 0; const ck = (n, ok, x) => { if (ok) console.log('ok   ' + n); else { fails++; console.log('FAIL ' + n + (x === undefined ? '' : ' ' + JSON.stringify(x))) } };
  const app = await openApp({ viewport: { width: 859, height: 847 }, wake: false }); const p = app.page;
  try {
    await app.ctx.route('https://w.test/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<html><body><article><h1>Story</h1>' + Array.from({ length: 12 }, (_, i) => '<p>Paragraph ' + i + ' of the article body with enough words to look like real reporting, and a little more so that it is long enough to lay out.</p>').join('') + '</article></body></html>' }));
    await p.waitForTimeout(1200); await p.click('text=Get started', { timeout: 1500 }).catch(() => {});
    await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); const now = Date.now();
      S.feeds = ['Coast Courier', 'Harbor Ledger', 'Meadow Post'].map((n, i) => ({ id: 't' + i, title: n, url: 'https://w.test/feed' + i })); for (const k in items) delete items[k];
      S.feeds.forEach((f, fi) => { items[f.id] = Array.from({ length: 6 }, (_, i) => ({ feedId: f.id, title: 'Story ' + fi + ' ' + i + ' about the harbor ledger and the orchard', link: 'https://w.test/' + fi + '/' + i, date: now - (i * 40 + fi * 7 + 3) * 6e4, summary: 'A summary long enough to be a summary.', img: '', wc: 600 })) });
      S.sel = 'all'; render() });
    await p.waitForTimeout(1200);
    const tap = async sel => { const xy = await p.evaluate(s => { const e = [...document.querySelectorAll(s)].find(x => x.offsetWidth); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, sel); if (!xy) return false; await p.mouse.click(xy[0], xy[1]); await p.waitForTimeout(600); return true };
    await p.evaluate(() => openReader(cur[1])); await p.waitForTimeout(2500);
    await p.evaluate(() => document.body.classList.add('sideshow')); await p.waitForTimeout(700);
    const n0 = await p.evaluate(() => S.feeds.length);
    ck('the remove button in the sites panel opens the box', await tap('aside [data-delx]') && await p.evaluate(() => !!document.querySelector('#ask[open]')));
    await tap('#ask [data-a="1"]');
    ck('ONE tap on Remove removes the site', await p.evaluate(() => S.feeds.length) === n0 - 1, { before: n0, after: await p.evaluate(() => S.feeds.length) });
    await p.evaluate(() => { document.body.classList.add('sideshow'); document.querySelector('#gear').click() }); await p.waitForTimeout(900);
    await p.evaluate(() => document.querySelectorAll('#thm details').forEach(d => { d.open = true }));
    const want = await p.evaluate(() => { const b = [...document.querySelectorAll('#thm button[data-th]')].find(x => x.offsetWidth && x.dataset.th !== (S.theme || 'auto')); return b ? b.dataset.th : '' });
    await tap('#thm button[data-th="' + want + '"]');
    ck('ONE tap on a theme picks it', !!want && await p.evaluate(() => S.theme) === want, { want, got: await p.evaluate(() => S.theme) });
    /* and the rule it must not undo: a tap on the STORY, with the panel showing, only closes the panel */
    await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); document.body.classList.add('sideshow') }); await p.waitForTimeout(400);
    const pg = await p.evaluate(() => [typeof R !== 'undefined' ? R.pg : 0, document.querySelector('#rd').classList.contains('on')]);
    await p.mouse.click(700, 500); await p.waitForTimeout(600);
    const af = await p.evaluate(() => [typeof R !== 'undefined' ? R.pg : 0, document.querySelector('#rd').classList.contains('on'), document.body.classList.contains('sideshow')]);
    ck('a tap on the story still only closes the panel', af[2] === false && af[0] === pg[0] && af[1] === pg[1], { before: pg, after: af });
  } catch (e) { fails++; console.log('FAIL side_tap threw: ' + (e && e.message || e)) }
  finally { await app.close() }
  console.log(fails ? fails + ' FAIL(s)' : 'side_tap: a box over the page takes its first tap');
  process.exit(fails ? 1 : 0);
})();
