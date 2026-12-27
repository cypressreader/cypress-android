// The "New" tag never covers the site's name, and it and "In today's edition" can be read (David's screenshot, 26 Dec 2026: the tag was pinned
// to the corner and covered the name on every card without a picture; on plain cards the letters took the color of their own ground).
const { APP } = require('./env'), { mock, PW } = require('./mock'), { chromium } = require(PW);
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch(), L = [];
  for (const w of [412, 884]) for (const th of ['halcyon', 'press', 'rosewood', 'eink']) for (const cs of ['light', 'dark']) L.push([w, th, cs]);
  await Promise.all([0, 1, 2].map(async () => { for (let x; x = L.shift();) { const [w, th, cs] = x;
    const p = await (await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: cs })).newPage(); await mock(p, { n: 4 }); await p.goto('file://' + APP); await p.waitForTimeout(900);
    const r = await p.evaluate(async th => {
      const W = ms => new Promise(r => setTimeout(r, ms)), P = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="#579"/></svg>');
      document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.theme = th; applyTheme();
      S.feeds.forEach((f, k) => { f.title = ['CBS News', 'Politico Magazine', 'Ars Technica', 'Polygon'][k % 4]; items[f.id] = Array.from({ length: 6 }, (_, i) => ({ feedId: f.id, title: ['Russia launches strikes', 'Harbor plan clears council', 'Markets steady today', 'Comet seen at dawn', 'River bridge reopens', 'Library hours grow'][i] + ' ' + ['north', 'south', 'east', 'west'][k % 4], link: 'https://w.test/' + k + '/' + i, date: Date.now() - i * 36e5, summary: 'Words here.', img: i % 3 ? '' : P, html: '<p>W</p>' })); });
      const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgb = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; }, lum = c => { const v = rgb(c).slice(0, 3).map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
      const o = { n: 0, over: 0, dim: 0, cut: 0 };
      for (const [view, sel] of [['cards', 'all'], ['list', 'all'], ['cards', 's:' + S.feeds[0].id]]) {
        S.view = view; S.sel = sel; render(); await W(500); document.querySelectorAll('.newtag').forEach(t => t.remove()); document.querySelectorAll('.card.fresh').forEach(c => c.classList.remove('fresh'));
        WIRE.fresh = new Set(S.feeds.flatMap(f => items[f.id].map(a => a.link))); document.querySelectorAll('#grid .card .src .sn').forEach(n => { if (n.closest('.list-row')) n.closest('.card').classList.add('lw'); n.insertAdjacentHTML('afterend', '<button type="button" class="wed">In today’s edition · World</button>'); }); markFresh(); await W(60); try { await document.fonts.ready; } catch (e) {} for (let h = -1, k = 0; k < 20; k++) { const q = [...document.querySelectorAll('#grid .card .newtag,#grid .card h3,#grid .card .sn')].reduce((n, e) => n + e.getBoundingClientRect().top + e.getBoundingClientRect().left, 0); if (q === h) break; h = q; await W(100); } /* measured once the page stands still: on a busy machine cards were still being laid out */
        for (const t of document.querySelectorAll('#grid .card .newtag,#grid .card .wed')) { const a = t.getBoundingClientRect(), c = t.closest('.card'), cr = c.getBoundingClientRect(); if (!a.width) continue; o.n++;
          for (const s of c.querySelectorAll('.sn,h3')) { const q = document.createRange(); q.selectNodeContents(s); for (const z of q.getClientRects()) if (z.width > 1 && z.left < a.right - 1 && z.right > a.left + 1 && z.top < a.bottom - 1 && z.bottom > a.top + 1) { o.over++; break; } }
          const g = getComputedStyle(t), x = lum(g.webkitTextFillColor), y = lum(g.backgroundColor); if ((Math.max(x, y) + .05) / (Math.min(x, y) + .05) < 4.5) o.dim++; if (a.right > cr.right + 1 || t.scrollWidth > t.clientWidth + 1) o.cut++; }
      }
      return o; }, th);
    ok(r.n > 5 && !r.over && !r.dim && !r.cut, w + ' ' + th + ' ' + cs + ': ' + r.n + ' labels, ' + r.over + ' over text, ' + r.dim + ' hard to read, ' + r.cut + ' cut off'); await p.close(); } }));
  await b.close(); console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0);
})();
