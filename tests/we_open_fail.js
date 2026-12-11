/* A story that will not load when the reader opens it stays in the magazine.
 *
 * David, 29 November 2026, two recordings on a connection that was timing out: he tapped the cover story, it
 * showed "Opening the story" for a second and vanished - and the cover changed to a different story, because
 * the one he tapped had been REMOVED from the issue and the book rebuilt under him. He tapped the new cover
 * story; it went the same way. Each tap deleted a story, and the cover kept a singer's photograph over
 * whichever headline came next.
 *
 *   node tests/we_open_fail.js
 */
const { openApp } = require('../scripts/edition/app');
(async () => {
  let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m) }, ok = m => console.log('ok   ' + m);
  for (const w of [{ name: 'phone', width: 412, height: 915 }, { name: 'fold', width: 859, height: 847 }]) {
    const app = await openApp({ viewport: { width: w.width, height: w.height }, wake: false }); const p = app.page;
    try {
      await p.waitForTimeout(1200); await p.click('text=Get started', { timeout: 1500 }).catch(() => {});
      /* every story download fails the way a dead connection fails it */
      await p.evaluate(() => { const real = getFull; window.__bad = 1; getFull = function () { if (window.__bad === 2) return new Promise(res => setTimeout(() => res(null), 300)); if (window.__bad) return new Promise((_, rej) => setTimeout(() => rej(new Error('Could not fetch (timed out)')), 300)); /* 'the connection is back' = the site answers with the story. Not the real site: the live issue's cover story changes every day, and when it was NPR's (11 Dec 2026) NPR turned the check's robot away and the check failed for a reason that is not the app's */ if (window.__bad === 0) { const d = document.createElement('div'); d.innerHTML = [1, 2, 3, 4, 5, 6].map(k => '<p>Paragraph ' + k + ' of the story, long enough to count as the article itself and not a stub the reader would try to upgrade from somewhere else.</p>').join(''); return Promise.resolve(d) } return real.apply(this, arguments) } });
      await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.sel = 'we'; render() });
      await p.waitForSelector('.we-sc .we-pg', { timeout: 30000 }); await p.waitForTimeout(2500);
      const st = () => p.evaluate(() => ({ lead: (document.querySelector('.we-cv .we-h') || {}).textContent, open: WE.sp != null, said: [...document.querySelectorAll('.we-sp p')].some(x => /did not load/i.test(x.textContent)), n: document.querySelectorAll('.we-sc a[data-we]').length, gone: (WE.gone && WE.gone.size) || 0 }));
      const a = await st();
      await p.click('.we-cv .we-h a'); await p.waitForTimeout(2500);
      const b = await st();
      if (!b.open) bad(w.name + ': the story that would not load was closed under the reader'); else if (!b.said) bad(w.name + ': the page does not say the story did not load'); else ok(w.name + ': the story stays open and says it did not load');
      await p.evaluate(() => weRdClose()); await p.waitForTimeout(900);
      const c = await st();
      if (c.lead !== a.lead) bad(w.name + ': the cover story changed from "' + String(a.lead).slice(0, 30) + '" to "' + String(c.lead).slice(0, 30) + '"'); else if (c.gone) bad(w.name + ': ' + c.gone + ' story was removed from the issue'); else ok(w.name + ': the cover and the issue are as they were');
      /* build 695, David's diagnostics: 'nothing came back' in 542 ms and 14x TypeError: Failed to fetch.
         getFull RESOLVES with nothing - it does not reject - and the reader must be told retrying will not help. */
      /* ...and the publisher's own other copies refuse too (weOwn, 9 Dec 2026); when one answers the story fills in instead */
      await p.evaluate(() => { window.__bad = 2; weOwn = () => Promise.resolve(null) }); await p.click('.we-cv .we-h a'); await p.waitForTimeout(2000);
      const r = await p.evaluate(() => ({ open: WE.sp != null, gone: (WE.gone && WE.gone.size) || 0, said: [...document.querySelectorAll('.we-sp p')].map(x => x.textContent).join(' '), card: !!document.querySelector('.we-sp a.we-cont[href]') }));
      if (!r.open) bad(w.name + ': the refused story was closed under the reader');
      /* a refusal ends with the 'Continue at <site>' card, the magazine's way of sending the reader on (8 Dec 2026) */
      else if (!r.card) bad(w.name + ': a refused story has no Continue at card; it says "' + r.said.slice(0, 60) + '"');
      else if (r.gone) bad(w.name + ': the refused story was removed from the issue');
      else ok(w.name + ': a story the publisher refuses says so, and stays in the issue');
      await p.evaluate(() => weRdClose()); await p.waitForTimeout(900);
      await p.evaluate(() => { window.__bad = 0 }); await p.click('.we-cv .we-h a'); await p.waitForTimeout(6000);
      const d = await st();
      if (!d.open || d.said) bad(w.name + ': opening it again with the connection back did not load it'); else ok(w.name + ': opening it again loads it');
    } catch (e) { bad(w.name + ': we_open_fail threw: ' + (e && e.message || e)) }
    await app.close();
  }
  console.log(fails ? '\n' + fails + ' FAIL' + (fails > 1 ? 'S' : '') : '\nall ok'); process.exit(fails ? 1 : 0);
})();
