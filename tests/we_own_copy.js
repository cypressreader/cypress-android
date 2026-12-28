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
 *   (3) the page sends the WHOLE story but ends on a sign-up line ('Continue reading'), so it looks like a
 *       preview -> printed whole (David's Hill story, 827 words, was cut to two paragraphs)
 *   (4) the page sends two paragraphs and a sign-up wall -> the publisher's AMP copy still fills it in
 *
 *   node tests/we_own_copy.js
 */
const { openApp } = require('../scripts/edition/app');
const STORIES = new Set(); { const w = o => { if (Array.isArray(o)) o.forEach(w); else if (o && typeof o === 'object') { if (typeof o.l === 'string') STORIES.add(o.l.replace(/[?#].*$/, '').replace(/\/$/, '')); Object.values(o).forEach(w) } }; w(JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../www/world-edition.json'), 'utf8'))) }
const para = i => `<p>Paragraph ${i} of the stand-in story keeps going at an ordinary length so the page fills the way a real one does, with names, places and a few numbers like ${i * 37}.</p>`;
const LONG = `<!doctype html><html><head><title>Stand-in</title></head><body><article><h1>Stand-in</h1>${Array.from({ length: 14 }, (_, i) => para(i + 1)).join('')}<p>Continue reading with our free newsletter, sign up today.</p></article></body></html>`;
const WALL = `<!doctype html><html><head><title>Stand-in</title></head><body><article><h1>Stand-in</h1>${para(1)}${para(2)}<div class="paywall">Already a subscriber? Log in to continue. Subscribe now to continue reading this story.</div></article></body></html>`;
const AMP = `<!doctype html><html><head><title>Stand-in</title></head><body><article><h1>Stand-in</h1>${Array.from({ length: 14 }, (_, i) => para(i + 1)).join('')}</article></body></html>`;
(async () => {
  let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m) }, ok = m => console.log('ok   ' + m);
  const one = async mode => {
    const app = await openApp({ wake: false }); const p = app.page; let amp = 0, jina = 0;
    /* every story in the issue answers 'refused' from the very start: a real fetch the background download began before
       the stand-ins below were in place could land later and fill the saved copy with the real article */
    await p.context().route(u => STORIES.has(u.href.replace(/[?#].*$/, '').replace(/\/(amp\/?)?$/, '')), r => r.fulfill({ status: 403, contentType: 'text/html', body: '<html><body>Forbidden</body></html>' }));
    try {
      await p.waitForTimeout(1200); await p.click('text=Get started', { timeout: 1500 }).catch(() => {});
      await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.sel = 'we'; render() });
      await p.waitForSelector('.we-sc .we-pg', { timeout: 30000 }); await p.waitForTimeout(2500);
      const link = await p.evaluate(() => { const sc = document.querySelector('.we-sc'); for (let i = 0; i < sc.children.length; i++) { const a = sc.children[i].querySelector('a[data-we]'); if (a && sc.children[i].classList.contains('we-op')) { WE.go(i, 1); return a.getAttribute('href') } } });
      if (!link) { bad(mode + ': no story page to open'); await app.close(); return }
      const base = link.replace(/[?#].*$/, '').replace(/\/$/, '');
      await p.context().route(u => /allorigins|codetabs|corsproxy|morss|thingproxy/.test(u.href), r => r.abort());
      await p.context().route(u => /r\.jina\.ai/.test(u.href), r => { if (r.request().url().includes(base)) jina++; r.fulfill({ status: 403, body: 'no' }) });
      /* the publisher's light site (lite.cnn.com and the like) refuses too: No. 28 opened on a CNN story and its real words came in */
      const path = new URL(base).pathname; await p.context().route(u => !u.href.startsWith(base) && !/r\.jina\.ai/.test(u.href) && path.length > 12 && u.pathname.includes(path), r => r.fulfill({ status: 403, body: 'no' }));
      /* ...and so does the publisher's own WordPress copy, which asks by the story's short name, not its address: No. 34 opened on such a site and its real words came in */
      const host = new URL(base).host.replace(/^www\./, ''); await p.context().route(u => u.host.endsWith(host) && /wp-json|rest_route|\/feed\/?$/.test(u.href), r => r.fulfill({ status: 403, body: 'no' }));
      await p.context().route(u => u.href.startsWith(base), r => {
        const u = r.request().url();
        const isAmp = u === base + '/amp/' || /[?&]amp=1/.test(u);
        if ((mode === 'amp answers' || mode === 'short behind a wall') && isAmp) { amp++; return r.fulfill({ status: 200, contentType: 'text/html', body: AMP }) }
        if (mode === 'long preview' && !isAmp) return r.fulfill({ status: 200, contentType: 'text/html', body: LONG });
        if (mode === 'short behind a wall' && !isAmp) return r.fulfill({ status: 200, contentType: 'text/html', body: WALL });
        return r.fulfill({ status: 403, contentType: 'text/html', body: '<html><body>Forbidden</body></html>' });
      });
      /* forgotten from memory AND the saved copy: the saved copy loads back into memory a moment after start, so a
         memory-only delete was refilled before the tap about half the time and nothing was fetched at all */
      const forget = () => p.evaluate(l => { acDrop(l); PFHOT.delete(l); delete INF[l] }, link);
      await forget();
      await p.waitForTimeout(700); await forget(); await p.click('.we-sc>.we-pg.we-cur a[data-we]'); await p.waitForTimeout(45000);
      const r = await p.evaluate(() => { const t = [...document.querySelectorAll('.we-sp')].map(x => x.textContent).join(' '); return { standIn: (t.match(/stand-in story/g) || []).length, card: !!document.querySelector('.we-sp a.we-cont[href]') } });
      if (mode === 'long preview' || mode === 'short behind a wall') { if (r.standIn >= 10 && !r.card) ok(mode + ': the whole story is printed (' + r.standIn + ' paragraphs)'); else bad(mode + ': only ' + r.standIn + ' paragraphs and ' + (r.card ? 'the Continue card' : 'no card') + ' (AMP asked ' + amp + 'x)') }
      else if (mode === 'amp answers') { if (r.standIn >= 10 && !r.card) ok(mode + ': the whole story came from the publisher\'s AMP copy (' + r.standIn + ' paragraphs)'); else bad(mode + ': the story did not fill in from the AMP copy (' + r.standIn + ' paragraphs, card ' + r.card + ', AMP asked ' + amp + 'x)') }
      else { if (r.card) ok(mode + ': the Continue card shows'); else bad(mode + ': no Continue card after every route refused') }
      { const d = await p.evaluate(() => (mzSum().split('\n').find(l => /^Magazine stories opened/.test(l)) || '')); if (/words, route|nothing came back/.test(d)) ok(mode + ': Copy diagnostics says what happened: ' + d.slice(0, 160)); else bad(mode + ': Copy diagnostics has no line for the magazine story') }
      if (jina) bad(mode + ': the outside reading service was asked ' + jina + 'x for a magazine story'); else ok(mode + ': the outside reading service was never asked');
    } catch (e) { bad(mode + ': threw ' + (e && e.message || e)) }
    await app.close();
  };
  /* two at a time: each waits 45 s for the story */
  await Promise.all([['amp answers', 'all refuse'], ['long preview', 'short behind a wall']].map(async l => { for (const m of l) await one(m) }));
  console.log(fails ? '\n' + fails + ' FAIL' + (fails > 1 ? 'S' : '') : '\nall ok'); process.exit(fails ? 1 : 0);
})();
