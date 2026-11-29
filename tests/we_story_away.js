/* A story the reader swipes away from is closed, and the magazine is in its own order again.
 *
 * David's friend, a Pixel, 29 November 2026: "After opening a story it just goes to random places in the app."
 * A story's pages are slotted into the magazine where it was opened, and they stayed there after the reader
 * swiped past them. On the phone a story is one scrolling page, so a sideways swipe landed on whatever section
 * came next, and swiping back showed the story again instead of the page it was opened from.
 *
 *   node tests/we_story_away.js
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
      await p.evaluate(() => { const B = Array.from({ length: 8 }, (_, i) => '<p>Paragraph ' + (i + 1) + ' of the story runs on at an ordinary length so that the page fills the way a real story fills it.</p>').join(''); for (const a of WE.cur) acPut(a.link, B) });
      const names = () => p.evaluate(() => [...document.querySelector('.we-sc').children].map(x => x.classList.contains('we-sp') ? 'STORY' : (x.getAttribute('aria-label') || '')));
      const before = await names();
      const from = await p.evaluate(() => { const sc = document.querySelector('.we-sc'), i = [...sc.children].findIndex(x => x.classList.contains('we-op') && x.querySelector('a[data-we]')); WE.go(i, 1); return i });
      await p.waitForTimeout(700); await p.click('.we-sc>.we-pg.we-cur a[data-we]'); await p.waitForTimeout(2500);
      const open = await names(), n = open.filter(x => x === 'STORY').length;
      if (!n) { bad(w.name + ': the story did not open, so nothing was tested'); await app.close(); continue }
      /* turn past the last page of the story */
      await p.evaluate(() => { const sc = document.querySelector('.we-sc'), k = [...sc.children], last = k.map((x, i) => x.classList.contains('we-sp') ? i : -1).filter(i => i >= 0).pop(); WE.go(last + 1, 1) });
      await p.waitForTimeout(1600);
      const after = await names(), st = await p.evaluate(() => ({ open: WE.sp != null, on: (document.querySelector('.we-sc').children[WE.pg | 0].getAttribute('aria-label') || '') }));
      if (st.open || after.includes('STORY')) bad(w.name + ': the story is still in the magazine after the reader turned past it');
      else if (after.join('|') !== before.join('|')) bad(w.name + ': the magazine is not in its own order after the story closed');
      else ok(w.name + ': turning past the story closes it and the magazine is in its own order (' + after.length + ' pages)');
      if (!st.on || st.on === before[from]) bad(w.name + ': the reader was sent back to "' + st.on + '" instead of staying on the page they turned to'); else ok(w.name + ': the reader stays on the page they turned to (' + st.on + ')');
    } catch (e) { bad(w.name + ': we_story_away threw: ' + (e && e.message || e)) }
    await app.close();
  }
  console.log(fails ? '\n' + fails + ' FAIL' + (fails > 1 ? 'S' : '') : '\nall ok'); process.exit(fails ? 1 : 0);
})();
