/* DIAGNOSTIC ONLY - never a gate, never merged to main. Builds 695, 698 and 700 all failed in
 * tests/we_back_levels.js on the GitHub runner while it passes here at every CPU speed from 1x to 20x.
 * Run 700 failed with the honest message ("the app held a layer with no history entry of its own"), so the
 * runner really does reach a state this container does not. The clearest difference is the NETWORK: a runner
 * reaches publishers and the app's own update check; this container reaches almost nothing. This prints what
 * the page holds, through boot and through every Back, so the next CI log says what to fix instead of me
 * guessing a fourth time.
 */
const { openApp } = require('../scripts/edition/app');
(async () => {
  for (const w of [{ name: 'phone', width: 412, height: 915 }, { name: 'fold', width: 859, height: 847 }]) {
    const app = await openApp({ viewport: { width: w.width, height: w.height }, wake: false });
    const p = app.page;
    const look = async t => {
      const r = await p.evaluate(() => ({
        L: (typeof LAYER !== 'undefined' ? LAYER.slice() : '?'),
        q: (typeof POPQ !== 'undefined' ? POPQ.slice() : '?'),
        skip: (typeof POPSKIP !== 'undefined' ? POPSKIP : '?'),
        st: history.state, hl: history.length,
        dlg: [...document.querySelectorAll('dialog[open]')].map(d => d.id || 'x'),
        sel: (typeof S !== 'undefined' ? S.sel : '?'),
        sp: (typeof WE !== 'undefined' ? WE.sp : '?')
      })).catch(e => ({ GONE: String(e.message || e).slice(0, 60) }));
      console.log('  ' + w.name + ' | ' + t + ' | ' + JSON.stringify(r));
    };
    try {
      for (const ms of [400, 1200, 2500, 4500]) { await p.waitForTimeout(ms === 400 ? 400 : 800); await look('boot +' + ms + 'ms') }
      await p.click('text=Get started', { timeout: 2000 }).then(() => console.log('  ' + w.name + ' | Get started: clicked')).catch(() => console.log('  ' + w.name + ' | Get started: not there'));
      await look('after onboarding');
      await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.sel = 'we'; render() });
      await p.waitForSelector('.we-sc .we-pg', { timeout: 30000 }); await p.waitForTimeout(2500);
      await look('magazine open');
      await p.evaluate(() => { const B = Array.from({ length: 10 }, (_, i) => '<p>Paragraph ' + (i + 1) + ' of the story runs on at an ordinary length so that the page fills the way a real story fills it.</p>').join(''); for (const a of WE.cur || []) acPut(a.link, B, 1) }).catch(() => {});
      const sec = await p.evaluate(() => { const sc = document.querySelector('.we-sc'), i = [...sc.children].findIndex(x => x.classList.contains('we-op') && x.querySelector('a[data-we]') && !x.classList.contains('we-toc')); WE.go(i, 1); return sc.children[i].getAttribute('aria-label') });
      await p.waitForTimeout(800); await look('on section page "' + sec + '"');
      await p.click('.we-sc>.we-pg.we-cur a[data-we]'); await p.waitForTimeout(2000);
      await look('story open');
      for (let i = 1; i <= 3; i++) {
        await look('ABOUT TO PRESS BACK ' + i);
        await p.evaluate(() => history.back()).catch(e => console.log('  ' + w.name + ' | back ' + i + ' evaluate: ' + String(e.message || e).slice(0, 60)));
        await p.waitForTimeout(1500);
        await look('after back ' + i);
      }
    } catch (e) { console.log('  ' + w.name + ' | THREW ' + (e && e.message || e)) }
    await app.close();
  }
  console.log('diagnostic done');
})();
