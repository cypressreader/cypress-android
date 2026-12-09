/* A magazine story a site turns away is tried again from the publisher's own other copies - never through an
 * outside reading service.
 *
 * David, 9 Dec 2026, a Hill story on his phone: the magazine printed two paragraphs and 'Continue at The Hill'.
 * The build had read the whole story from The Hill's own WordPress feed. He chose ('Go'): retry from the
 * publisher's own copies (its mobile AMP page, WordPress feed, lite site), never the reading service, which goes
 * further than Safari's Reader or Apple News do.
 *
 * Stand-in: the story's page answers 403, public relays are shut (a phone never uses them).
 *   (1) its AMP copy holds the whole story -> the story fills in, the reading service is never asked
 *   (2) everything refuses -> the Continue card, and the reading service is still never asked (not even by
 *       the magazine's background download pass)
 *
 *   node tests/we_own_copy.js
 */
const { openApp } = require('../scripts/edition/app');
const para = i => `<p>Paragraph ${i} of the stand-in story keeps going at an ordinary length so the page fills the way a real one does, with names, places and a few numbers like ${i * 37}.</p>`;
const AMP = `<!doctype html><html><head><title>Stand-in</title></head><body><article><h1>Stand-in</h1>${Array.from({ length: 14 }, (_, i) => para(i + 1)).join('')}</article></body></html>`;
(async () => {
  let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m) }, ok = m => console.log('ok   ' + m);
  for (const mode of ['amp answers', 'all refuse']) {
    const app = await openApp({ wake: false }); const p = app.page; let amp = 0, jina = 0;
    try {
      await p.waitForTimeout(1200); await p.click('text=Get started', { timeout: 1500 }).catch(() => {});
      await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.sel = 'we'; render() });
      await p.waitForSelector('.we-sc .we-pg', { timeout: 30000 }); await p.waitForTimeout(2500);
      const link = await p.evaluate(() => { const sc = document.querySelector('.we-sc'); for (let i = 0; i < sc.children.length; i++) { const a = sc.children[i].querySelector('a[data-we]'); if (a && sc.children[i].classList.contains('we-op')) { WE.go(i, 1); return a.getAttribute('href') } } });
      if (!link) { bad(mode + ': no story page to open'); await app.close(); continue }
      const base = link.replace(/[?#].*$/, '').replace(/\/$/, '');
      await p.context().route(u => /allorigins|codetabs|corsproxy|morss|thingproxy/.test(u.href), r => r.abort());
      await p.context().route(u => /r\.jina\.ai/.test(u.href), r => { if (r.request().url().includes(base)) jina++; r.fulfill({ status: 403, body: 'no' }) });
      await p.context().route(u => u.href.startsWith(base), r => {
        const u = r.request().url();
        if (mode === 'amp answers' && (u === base + '/amp/' || /[?&]amp=1/.test(u))) { amp++; return r.fulfill({ status: 200, contentType: 'text/html', body: AMP }) }
        return r.fulfill({ status: 403, contentType: 'text/html', body: '<html><body>Forbidden</body></html>' });
      });
      await p.evaluate(l => { delete AC[l]; PFHOT.delete(l) }, link);
      await p.waitForTimeout(700); await p.click('.we-sc>.we-pg.we-cur a[data-we]'); await p.waitForTimeout(45000);
      const r = await p.evaluate(() => { const t = [...document.querySelectorAll('.we-sp')].map(x => x.textContent).join(' '); return { standIn: (t.match(/stand-in story/g) || []).length, card: !!document.querySelector('.we-sp a.we-cont[href]') } });
      if (mode === 'amp answers') { if (r.standIn >= 10 && !r.card) ok(mode + ': the whole story came from the publisher\'s AMP copy (' + r.standIn + ' paragraphs)'); else bad(mode + ': the story did not fill in from the AMP copy (' + r.standIn + ' paragraphs, card ' + r.card + ', AMP asked ' + amp + 'x)') }
      else { if (r.card) ok(mode + ': the Continue card shows'); else bad(mode + ': no Continue card after every route refused') }
      if (jina) bad(mode + ': the outside reading service was asked ' + jina + 'x for a magazine story'); else ok(mode + ': the outside reading service was never asked');
    } catch (e) { bad(mode + ': threw ' + (e && e.message || e)) }
    await app.close();
  }
  console.log(fails ? '\n' + fails + ' FAIL' + (fails > 1 ? 'S' : '') : '\nall ok'); process.exit(fails ? 1 : 0);
})();
