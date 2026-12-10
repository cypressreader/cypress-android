/* A story the plain routes cannot get stays in the edition if a last-resort route can.
 *
 * David's diagnostics, 1 Dec 2026: sixteen of sixty magazine downloads failed, so the issue came up short and
 * the cover lost its story.
 *
 * THE FAULT: after three goes a story simply left the edition (weSettle) - and the four last-resort routes the
 * READER offers behind "Trying another way" (getFullDeep: the reading service in browser mode, the same
 * service on the page source, and the publisher's own AMP copy twice over) had never been tried for it. The
 * background pass gave up sooner than a reader would, on exactly the publishers those routes are for.
 *
 * THE FIX: those routes are tried for the stories that would otherwise be lost - one at a time, at most six,
 * never while a story is open. They run in a PASS OF THEIR OWN (weDeep), after the download pass has ended
 * and settled, because putting them inside it moved the drop - and the rebuild it causes - into the middle of
 * the reader's own navigation (`we_back_levels`, three failures on the runner, 1 Dec 2026). A story rescued
 * here is stored and taken off the dropped list, so the next time the edition is laid out it is in the book;
 * on the ordinary path - a new issue downloaded before anyone opens it - that is before the first page.
 *
 * THE SITUATION: a publisher that refuses its own page and answers its AMP copy. The reading service is
 * refused too, so this proves the AMP route rather than passing on whatever r.jina.ai happens to do.
 *
 *   node tests/we_last_route.js
 */
const { openApp } = require('../scripts/edition/app');

const BODY = 'The decision landed late in the day, and the people who had pressed for it for years were not in '
  + 'the room to hear it read out. What follows is an account of how it came about, drawn from the documents.';
const PAGE = '<!doctype html><html><head><meta charset="utf-8"><title>A stand-in article</title></head><body><article>'
  + '<h1>A stand-in article</h1>' + Array.from({ length: 14 }, (_, i) => '<p>' + BODY + ' Paragraph ' + (i + 2) + '.</p>').join('')
  + '</article></body></html>';

/* Few enough stubborn stories to fit inside the pass's cap of six, so every one of them must be rescued and a
   single failure is a real failure. Matched against the WHOLE address, decoded: when a publisher refuses, the
   app may route around it through a relay that carries the target inside its own URL. */
const ED = require('../www/world-edition.json');
const STORIES = (ED.editions || [ED]).flatMap(e => e.sections.flatMap(s => s.stories));
const host = l => { try { return new URL(l).hostname.replace(/^www\./, '') } catch (e) { return '' } };
/* count EVERY story address in the issue, not just the sections: the week's picks (week.stories) are downloaded
   too, and on 10 Dec 2026 four BBC picks there made seven stubborn stories against the cap of six */
const LINKS = [...new Set(JSON.stringify(ED).match(/"l":"[^"]+"/g).map(x => x.slice(5, -1)))];
const HOSTS = [];
for (const h of [...new Set(STORIES.map(t => host(t.l)).filter(Boolean))]) {
  if (LINKS.filter(l => HOSTS.concat(h).includes(host(l))).length > 4) continue;
  HOSTS.push(h);
}
const dec = u => { try { return decodeURIComponent(u) } catch (e) { return u } };
const amp = u => /\/amp\/|[?&]amp=1/.test(dec(u));
const stubborn = u => { const d = dec(u); return HOSTS.some(h => d.includes(h)) };

(async () => {
  /* `wake: false`: the steady wheel event openApp dispatches keeps userRest() true for ever, and the edition
     waits for a pause before it settles, so with the fake finger running nothing is ever dropped or rescued. */
  const app = await openApp({ viewport: { width: 412, height: 915 }, wake: false });
  const p = app.page; let fails = 0;
  const bad = m => { fails++; console.log('FAIL ' + m) };
  try {
    if (!HOSTS.length) throw new Error('this edition has no small publisher to make stubborn');
    await app.ctx.route(u => !/^(127\.0\.0\.1|localhost)$/.test(u.hostname), (r, q) => {
      if (!/^(document|fetch|xhr)$/.test(q.resourceType())) return r.continue().catch(() => {});
      const u = q.url();
      if (/r\.jina\.ai|morss\.it/.test(u)) return r.abort().catch(() => {});   /* the reading service is out */
      if (stubborn(u) && !amp(u)) return r.abort().catch(() => {});            /* the page itself refuses */
      return r.fulfill({ contentType: 'text/html', body: PAGE }).catch(() => {});
    });
    await p.waitForTimeout(1200);
    await p.click('text=Get started', { timeout: 1500 }).catch(() => {});
    await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.sel = 'we'; render() });
    await p.waitForSelector('.we-sc .we-pg', { timeout: 30000 });

    /* BOTH passes have to have STARTED and then stopped, and nothing new stored, before this is read. The
       last-resort routes are their own pass (WE.deep) and it begins after the download pass has set WE.on
       false, so waiting on WE.on alone breaks out while the rescues are still running - one route can take
       half a minute - and reports a failure that is still being fixed. */
    /* READ THE STUBBORN STORIES NOW, BEFORE THE PASS SETTLES. A dropped story is taken out of the book, so
       WE.cur no longer holds it: reading the list at the end counted nought stubborn stories on the broken
       code and reported that the test had proved nothing, when what it had found was all three being lost. */
    const MINE = await p.evaluate(hs => {
      const h = l => { try { return new URL(l).hostname.replace(/^www\./, '') } catch (e) { return '' } };
      return WE.cur.filter(a => hs.includes(h(a.link))).map(a => a.link);
    }, HOSTS);
    if (!MINE.length) throw new Error('none of the stubborn publishers is in the edition on screen, so this test would prove nothing');

    const look = () => p.evaluate(ls => ({ on: !!WE.on || !!WE.deep, stored: WE.cur.filter(a => acHas(a.link)).length,
      kept: ls.filter(l => acHas(l)).length, lost: ls.filter(l => (WE.gone || new Set()).has(l)).length,
      last: (WE.lg || []).filter(x => x.go === 'last').map(x => x.w) }), MINE);
    let r = await look();
    for (let i = 0, began = false, last = -1, still = 0; i < 80; i++) {
      await p.waitForTimeout(2500); r = await look();
      if (r.on) began = true;
      if (r.stored === last) still++; else { last = r.stored; still = 0 }
      if (began && !r.on && still >= 1) break;
    }

    if (!r.last.length) bad('the last-resort routes were never tried, so a story the reader could have got was dropped');
    else console.log('ok   the pass tries the last-resort routes before dropping a story (' + r.last.length + ' tried)');

    if (r.kept < MINE.length) bad('only ' + r.kept + ' of ' + MINE.length + ' stubborn stories were rescued by their AMP copy'
      + (r.last.length ? ' (the pass said: ' + r.last.join(' | ') + ')' : ' (the pass never tried a last-resort route)'));
    else console.log('ok   every stubborn story was rescued by its AMP copy (' + r.kept + ' of ' + MINE.length + ')');

    if (r.lost) bad(r.lost + ' rescued stories were dropped from the edition anyway');
    else console.log('ok   none of them left the edition');

    const shown = await p.evaluate(() => document.querySelectorAll('.we-sc .we-pg').length);
    if (!shown) bad('the edition has no pages at all');
    else console.log('ok   the edition is on the page (' + shown + ' pages)');
  } catch (e) { bad('we_last_route threw: ' + (e && e.message || e)) }
  await app.close();
  console.log(fails ? fails + ' FAIL(s)' : 'we_last_route: a story the plain routes cannot get stays in the edition');
  process.exit(fails ? 1 : 0);
})();
