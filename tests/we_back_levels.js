/* Back goes up one level in the magazine (David's recording, 30 Nov 2026: Back on a section page left the magazine
 * at once). Story -> the section page it came from -> the Contents -> out to the app.
 *   node tests/we_back_levels.js
 */
const { openApp } = require('../scripts/edition/app');
(async () => {
  let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m) }, ok = m => console.log('ok   ' + m);
  for (const w of [{ name: 'phone', width: 412, height: 915 }, { name: 'fold', width: 859, height: 847 }]) {
    const app = await openApp({ viewport: { width: w.width, height: w.height }, wake: false }); const p = app.page;
    try {
      await p.waitForTimeout(1200); await p.click('text=Get started', { timeout: 1500 }).catch(() => {});
      await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.sel = 'we'; render() });
      await p.waitForSelector('.we-sc .we-pg', { timeout: 30000 }); await p.waitForTimeout(2500);
      await p.evaluate(() => { const B = Array.from({ length: 10 }, (_, i) => '<p>Paragraph ' + (i + 1) + ' of the story runs on at an ordinary length so that the page fills the way a real story fills it.</p>').join(''); for (const a of WE.cur) acPut(a.link, B) });
      /* Back is history.back(), and the last one leaves the magazine. Reading the page in the same breath
         races that navigation: the guard failed once in CI (run 695) with "Execution context was destroyed,
         most likely because of a navigation" while passing every time locally. That is the harness losing its
         footing, not the app misbehaving, so it is given its footing back rather than the assertion weakened -
         only a destroyed context is retried, and only while the page settles. */
      const look = () => p.evaluate(() => { const sc = document.querySelector('.we-sc'), c = sc && sc.children[WE.pg | 0]; return { sel: S.sel, open: WE.sp != null, page: c ? c.getAttribute('aria-label') : '' } });
      const where = async () => { for (let i = 0; ; i++) { try { return await look() } catch (e) {
        if (i >= 3 || !/Execution context was destroyed|Target closed|Cannot find context/.test(e && e.message || '')) throw e;
        await p.waitForTimeout(500) } } };
      /* Run 698 flaked here again after run 695's fix, because that fix only guarded the READS. These three
         calls are the ones that navigate: history.back() tears down the very context the evaluate is running
         in, so Playwright can report the context destroyed for a call that did exactly what was asked. The
         back has happened either way - the where() that follows is what judges whether it went to the right
         place - so a destroyed context on the back itself is the expected outcome, not a failure. */
      const back = () => p.evaluate(() => history.back()).catch(e => {
        if (!/Execution context was destroyed|Target closed|Cannot find context/.test(e && e.message || '')) throw e });
      const sec = await p.evaluate(() => { const sc = document.querySelector('.we-sc'), i = [...sc.children].findIndex(x => x.classList.contains('we-op') && x.querySelector('a[data-we]') && !x.classList.contains('we-toc')); WE.go(i, 1); return sc.children[i].getAttribute('aria-label') });
      await p.waitForTimeout(800); await p.click('.we-sc>.we-pg.we-cur a[data-we]'); await p.waitForTimeout(2000);
      const s0 = await where(); if (!s0.open) { bad(w.name + ': the story did not open'); await app.close(); continue }
      await back(); await p.waitForTimeout(1500); const s1 = await where();
      if (s1.open || s1.page !== sec) bad(w.name + ': Back from a story went to ' + JSON.stringify(s1) + ', not ' + sec); else ok(w.name + ': story -> ' + sec);
      await back(); await p.waitForTimeout(1500); const s2 = await where();
      if (s2.sel !== 'we' || s2.page !== 'Contents') bad(w.name + ': Back from a section page went to ' + JSON.stringify(s2)); else ok(w.name + ': section page -> Contents');
      await back(); await p.waitForTimeout(1500); const s3 = await where();
      if (s3.sel === 'we') bad(w.name + ': Back from the Contents stayed in the magazine'); else ok(w.name + ': Contents -> out of the magazine (' + s3.sel + ')');
    } catch (e) { bad(w.name + ': threw ' + (e && e.message || e)) }
    await app.close();
  }
  console.log(fails ? '\n' + fails + ' FAIL' + (fails > 1 ? 'S' : '') : '\nall ok'); process.exit(fails ? 1 : 0);
})();
