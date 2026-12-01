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
      /* RECORD WHAT ACTUALLY HAPPENS, because three sessions have now guessed at this from the wreckage.
         The failure says the app is holding a level with no history entry - but by the time it says so the
         story has already closed ITSELF (sp:null) and every layer is gone. Printing the state afterwards
         cannot show which call did it. So every layer operation is wrapped here, in the TEST, and the trail
         is printed when the guard fails. Nothing is added to the app. */
      await p.evaluate(() => {
        window.__tr = [];
        const rec = (op, extra) => { try { window.__tr.push(Object.assign({ ms: Date.now() % 100000, op,
          L: LAYER.slice().join('>'), st: history.state && history.state.cp, hl: history.length,
          skip: POPSKIP, q: POPQ.length, sp: WE.sp, sel: S.sel }, extra || {})) } catch (e) {} };
        const why = () => { try { return (new Error().stack || '').split('\n').slice(2, 5)
          .map(l => l.replace(/^\s*at\s*/, '').replace(/ \(.*/, '').slice(0, 34)).join(' < ') } catch (e) { return '' } };
        const w = (name, orig, wrap) => { try { wrap(orig) } catch (e) { rec('COULD NOT WRAP ' + name) } };
        w('pushLayer', pushLayer, o => { pushLayer = n => { rec('push ' + n, { by: why() }); return o(n) } });
        w('dropLayer', dropLayer, o => { dropLayer = n => { rec('drop ' + n, { by: why() }); return o(n) } });
        w('weRdClose', weRdClose, o => { weRdClose = f => { rec('weRdClose fromPop=' + !!f, { by: why() }); return o(f) } });
        w('weSettle', weSettle, o => { weSettle = () => { rec('weSettle', { by: why() }); return o() } });
        w('weFill', weFill, o => { weFill = (...a) => { rec('weFill', { by: why() }); return o(...a) } });
        w('render', render, o => { render = (...a) => { rec('render', { by: why() }); return o(...a) } });
        addEventListener('popstate', () => rec('POPSTATE'), true);
      });
      const trail = async () => { const t = await p.evaluate(() => (window.__tr || []).slice(-28)).catch(() => []);
        return '\n    ' + t.map(x => x.ms + ' ' + x.op + '  L=[' + x.L + '] st=' + x.st + ' hl=' + x.hl
          + ' skip=' + x.skip + ' q=' + x.q + ' sp=' + x.sp + (x.by ? '   <- ' + x.by : '')).join('\n    ') };
      const look = () => p.evaluate(() => { const sc = document.querySelector('.we-sc'), c = sc && sc.children[WE.pg | 0]; return { sel: S.sel, open: WE.sp != null, page: c ? c.getAttribute('aria-label') : '' } });
      const where = async () => { for (let i = 0; ; i++) { try { return await look() } catch (e) {
        if (i >= 3 || !/Execution context was destroyed|Target closed|Cannot find context/.test(e && e.message || '')) throw e;
        await p.waitForTimeout(500) } } };
      /* WHY THIS KEPT FLAKING, measured on 1 Dec 2026 after run 695 and run 698 both died here and two
         half-fixes did not help. The app's pushLayer QUEUES its history entry while POPSKIP is set (POPQ),
         so LAYER can hold a layer that has NO history entry yet - the two disagree by design. This guard
         pressed Back a fixed three times regardless. When a push had not landed there was one entry fewer
         than levels, so the last Back went past index.html to the about:blank the browser opened with: the
         document the test was reading from was gone, which Playwright reports as "Execution context was
         destroyed, most likely because of a navigation". The destroyed context was the SYMPTOM; walking off
         the end of the app's own history was the cause, and no amount of retrying a read could fix it.
         Measured healthy sequence (both widths): state {cp:weread,n:2} -> {cp:view,n:1} -> {cp:view,n:1}
         -> null, LAYER ["view","weread"] -> ["view"] -> ["view"] -> [], never leaving index.html.
         So: Back is never pressed while the document's own entry is already the current one, and a queued
         push is waited out rather than raced. */
      const back = async () => {
        let r = null;
        for (let i = 0; i < 24; i++) {
          r = await p.evaluate(() => ({ st: history.state, q: (typeof POPQ !== 'undefined' ? POPQ.length : 0), n: (typeof LAYER !== 'undefined' ? LAYER.length : 0) })).catch(() => null);
          if (r && r.st && !r.q) break;
          r = null; await p.waitForTimeout(250);
        }
        if (!r) {
          /* Say what was actually there. Run 700 failed here on the runner while a diagnostic run on the SAME
             runner showed the healthy sequence, so the condition is intermittent and the next occurrence has
             to name its own cause rather than cost another build to investigate. */
          const now = await p.evaluate(() => ({ L: (typeof LAYER !== 'undefined' ? LAYER.slice() : '?'), q: (typeof POPQ !== 'undefined' ? POPQ.slice() : '?'), skip: (typeof POPSKIP !== 'undefined' ? POPSKIP : '?'), st: history.state, hl: history.length, sel: S.sel, sp: WE.sp })).catch(e => ({ GONE: String(e.message || e).slice(0, 60) }));
          throw new Error('Back would have left the app instead of going one level up - no history entry for the level the app is holding. The page held ' + JSON.stringify(now)
            + '\n  WHAT HAPPENED, most recent last:' + await trail());
        }
        /* history.back() tears down the context its own evaluate runs in; the back still happened, and the
           read that follows is what judges where it went. */
        await p.evaluate(() => history.back()).catch(e => {
          if (!/Execution context was destroyed|Target closed|Cannot find context/.test(e && e.message || '')) throw e });
      };
      const sec = await p.evaluate(() => { const sc = document.querySelector('.we-sc'), i = [...sc.children].findIndex(x => x.classList.contains('we-op') && x.querySelector('a[data-we]') && !x.classList.contains('we-toc')); WE.go(i, 1); return sc.children[i].getAttribute('aria-label') });
      await p.waitForTimeout(800); await p.click('.we-sc>.we-pg.we-cur a[data-we]'); await p.waitForTimeout(2000);
      const s0 = await where(); if (!s0.open) { bad(w.name + ': the story did not open'); await app.close(); continue }
      await back(); await p.waitForTimeout(1500); const s1 = await where();
      if (s1.open || s1.page !== sec) bad(w.name + ': Back from a story went to ' + JSON.stringify(s1) + ', not ' + sec); else ok(w.name + ': story -> ' + sec);
      await back(); await p.waitForTimeout(1500); const s2 = await where();
      if (s2.sel !== 'we' || s2.page !== 'Contents') bad(w.name + ': Back from a section page went to ' + JSON.stringify(s2)); else ok(w.name + ': section page -> Contents');
      await back(); await p.waitForTimeout(1500); const s3 = await where();
      /* THE STUCK SKIP FLAG, the cause of builds 695 and 698 dying here. dropLayer sets the flag and calls
         history.back(); the popstate that back causes clears it. If that popstate never arrives the flag
         used to stay set for the session, pushLayer only queued, and every later layer had no history entry
         - so Back left the app instead of going one level up. This drives exactly that: arm the skip and
         never send the back. After the watchdog the flag must be clear and a layer opened afterwards must
         get a real history entry of its own. */
      /* the app's own way of arming the skip, whichever version is loaded, so this guard describes the
         BEHAVIOUR and not a function name: it must fail on an app that cannot recover the flag. */
      await p.evaluate(() => { typeof popSkip === 'function' ? popSkip() : (POPSKIP = true) });
      await p.waitForTimeout(1100);
      const stuck = await p.evaluate(() => ({ skip: POPSKIP, q: POPQ.length }));
      if (stuck.skip) bad(w.name + ': the skip flag stayed set after a back that never reported, so Back would leave the app');
      else ok(w.name + ': a back that never reports does not leave the skip flag set');
      await p.evaluate(() => { typeof popSkip === 'function' ? popSkip() : (POPSKIP = true); pushLayer('probe') });
      await p.waitForTimeout(1100);
      const land = await p.evaluate(() => ({ skip: POPSKIP, q: POPQ.length, cp: history.state && history.state.cp }));
      if (land.cp !== 'probe' || land.q) bad(w.name + ': a layer opened after a stuck skip got no history entry of its own (' + JSON.stringify(land) + ')');
      else ok(w.name + ': a layer opened after that still gets its own history entry');
      await p.evaluate(() => dropLayer('probe'));
      if (s3.sel === 'we') bad(w.name + ': Back from the Contents stayed in the magazine'); else ok(w.name + ': Contents -> out of the magazine (' + s3.sel + ')');

      /* THE HOLE THAT MADE THIS GUARD LOOK FLAKY FOR DAYS, now driven on purpose instead of waited for.
         A view is given its own Back level only when the layer stack is COMPLETELY empty. If anything is
         open when the view is drawn - the intro dialog on a first run, "what's new" after an update - it
         never got one, and nothing asserted it afterwards: when that dialog closed, the reader was left in
         the magazine with no level at all, so Back walked out of the app. Measured on the broken app:
         "dlg:probe:1" during, and NOTHING after. That is the state this guard used to stumble into about
         one run in eight, and every time it did, it reported the symptom and not this. */
      const lvl = await p.evaluate(async () => {
        S.sel = 'all'; render(); LAYER.length = 0; await new Promise(r => setTimeout(r, 200));
        pushLayer('dlg:probe:1'); S.sel = 'we'; render(); await new Promise(r => setTimeout(r, 250));
        const during = LAYER.slice().join('>');
        dropLayer('dlg:probe:1'); await new Promise(r => setTimeout(r, 500));
        return { during, after: LAYER.slice().join('>'), st: history.state && history.state.cp, sel: S.sel };
      }).catch(e => ({ err: String(e && e.message || e).slice(0, 80) }));
      if (lvl.err || !/(^|>)view($|>)/.test(lvl.after || '') || lvl.st !== 'view')
        bad(w.name + ': the magazine was left with no Back level of its own after a dialog closed over it ' + JSON.stringify(lvl));
      else ok(w.name + ': a view drawn under a dialog takes its Back level back when the dialog closes');
    } catch (e) { bad(w.name + ': threw ' + (e && e.message || e)) }
    await app.close();
  }
  console.log(fails ? '\n' + fails + ' FAIL' + (fails > 1 ? 'S' : '') : '\nall ok'); process.exit(fails ? 1 : 0);
})();
