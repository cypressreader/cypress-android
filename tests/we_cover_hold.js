/* The cover settles on one story and holds it.
 *
 * David, 1 December 2026, with a screen recording: "There's also a bug where the cover will switch between two
 * pictures. Happens randomly I can't seem to reproduce it." On the video the cover flips from the story the
 * edition file asks for to the first story on Home, and back again, with no tap in between.
 *
 * THE CAUSE, and none of it was random: the magazine drops a story it cannot prepare (weSettle -> WE.gone) and
 * the next pass starts the dropped ones from zero again, both on purpose (see we_dropped.js). But the COVER read
 * WE.gone afresh on every render, so each drop moved the cover to another story and each retry moved it back.
 * His diagnostics named the story that kept failing: "After helping Democrats (go 3, 258 ms): not usable".
 *
 * THE RULE: the cover may change when its own story really is lost. It must never flip BACK.
 *
 *   node tests/we_cover_hold.js
 */
const { openApp } = require('../scripts/edition/app');
(async () => {
  let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m) };
  for (const w of [{ name: 'phone', width: 412, height: 915 }, { name: 'fold', width: 859, height: 847 }]) {
    const app = await openApp({ viewport: { width: w.width, height: w.height }, wake: false }); const p = app.page;
    try {
      await p.waitForTimeout(1200); await p.click('text=Get started', { timeout: 1500 }).catch(() => {});
      await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.sel = 'we'; render() });
      await p.waitForSelector('.we-sc .we-pg', { timeout: 30000 }); await p.waitForTimeout(2500);
      /* weSettle rebuilds WE.gone in the background; hold it still so the drop below is the only thing moving */
      await p.evaluate(() => { window.__settle = weSettle; weSettle = () => {} });
      const lead = () => p.evaluate(() => { /* on a two-page cover the headline is on the second page */ const c = [...document.querySelectorAll('.we-cv')].find(x => x.querySelector('.we-h'));
        return c ? ((c.querySelector('.we-h') || {}).textContent || '').trim() : '' });
      const L0 = await p.evaluate(() => { const e = weEd(WE.d), c0 = e.cover || {}, L = c0.lead || [0, 0];
        const st = ((e.sections[L[0]] || {}).stories || [])[L[1]]; return st ? st.l : null });
      const before = await lead();
      if (!L0 || !before) { bad(w.name + ': no cover story to work with, so this proved nothing'); }
      else {
        /* the story the cover was made for cannot be prepared */
        await p.evaluate(l => { (WE.gone = WE.gone || new Set()).add(l); WE.sig = ''; render() }, L0);
        await p.waitForTimeout(900); const dropped = await lead();
        /* and now it can again, exactly as the next pass allows */
        await p.evaluate(() => { WE.gone = new Set(); WE.sig = ''; render() });
        await p.waitForTimeout(900); const back = await lead();
        if (dropped === before) bad(w.name + ': dropping the cover story did not move the cover, so this proved nothing');
        else if (back !== dropped) bad(w.name + ': the cover flipped back when its story returned - "' + dropped.slice(0, 44) + '" became "' + back.slice(0, 44) + '"');
        else console.log('ok   ' + w.name + ': the cover changes once when its story is lost and does not flip back');
      }
      await p.evaluate(() => { if (window.__settle) weSettle = window.__settle });
    } catch (e) { bad(w.name + ': we_cover_hold threw: ' + (e && e.message || e)) }
    await app.close();
  }
  console.log(fails ? fails + ' FAIL(s)' : 'we_cover_hold: the cover holds the story it settled on');
  process.exit(fails ? 1 : 0);
})();
