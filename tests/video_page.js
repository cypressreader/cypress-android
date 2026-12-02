/* A PAGE THAT IS A VIDEO PLAYS IT (David, 2 Dec 2026, on an Al Jazeera video story: "Says it's a video, not a
 * story. No embedded video can be played. Just a sentence or two and that's it").
 *
 * These pages carry no article, so the extractor returns nothing and the reader used to print one line saying
 * there was nothing to read - after the reader had already spent a tap finding out. The classifier holds the
 * page's HTML, so the video's own address is right there; it is kept and handed to the player the app already
 * ships. Nothing is loaded from YouTube until the tap.
 *
 * Two things this guards that are easy to break again:
 *   - the player must sit in the NOTE, not the body: the reader sanitises body content and BUTTON is in its
 *     SKIP set, so a play button placed in the body is stripped a moment later;
 *   - a page whose video cannot be found must still get the line and the way out, not an empty page.
 *
 *   node tests/video_page.js
 */
const path = require('path');
const { openApp } = require('../scripts/edition/app');

const HEAD = {
  'a youtube iframe in the page': '<meta property="og:type" content="video">',
  'og:video pointing at youtube': '<meta property="og:type" content="video"><meta property="og:video:secure_url" content="https://www.youtube.com/embed/dQw4w9WgXcQ">',
  'a json-ld embedUrl':           '<meta property="og:type" content="video"><script type="application/ld+json">{"@type":"VideoObject","embedUrl":"https://www.youtube.com/embed/abc123XYZ"}<\/script>',
  'a plain mp4':                  '<meta property="og:type" content="video"><meta property="og:video" content="https://cdn.test/clip.mp4">',
  'no video we can find':         '<meta property="og:type" content="video">'
};
const WANT = { 'a youtube iframe in the page': 'yt', 'og:video pointing at youtube': 'yt',
  'a json-ld embedUrl': 'yt', 'a plain mp4': 'src', 'no video we can find': null };
const BODY = n => n === 'a youtube iframe in the page' ? '<iframe src="https://www.youtube.com/embed/ZZZvideo1"></iframe>' : '';
const pageHtml = (h, b) => '<!doctype html><html lang="en"><head><meta charset="utf-8">'
  + '<title>Mass trial of El Salvador gang members</title>' + h + '</head><body><article>'
  + '<h1>Mass trial of El Salvador gang members</h1>'
  + '<p>El Salvador held a mass trial for 564 suspected members of one of Central America’s most powerful gangs.</p>'
  + b + '</article></body></html>';
const URL0 = 'https://aljazeera.test/program/video/el-salvador';

(async () => {
  let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m) };
  for (const [name, head] of Object.entries(HEAD)) {
    const app = await openApp({ viewport: { width: 412, height: 915 }, wake: false });
    const p = app.page;
    try {
      /* every other host is refused, so the reader cannot fall back to a proxy and quietly pass the test */
      await p.route(u => !/^(127\.0\.0\.1|localhost)$/.test(u.hostname), (r, q) => {
        const u = decodeURIComponent(q.url());
        if (u.indexOf('aljazeera.test') >= 0 && u.indexOf('r.jina.ai') < 0)
          return r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: pageHtml(head, BODY(name)) });
        return r.abort().catch(() => {});
      });
      await p.waitForTimeout(1100);
      await p.click('text=Get started', { timeout: 1200 }).catch(() => {});
      const r = await p.evaluate(async u => {
        document.querySelectorAll('dialog[open]').forEach(d => d.close());
        const w = ms => new Promise(r => setTimeout(r, ms));
        await getFull(u, false).catch(() => null);
        const kind = XK.get(u) || '', vid = XV.get(u) || null;
        const f = S.feeds && S.feeds[0];
        if (f) { openReader({ feedId: f.id, title: 'Mass trial of El Salvador gang members', link: u, date: Date.now(), summary: 's', img: '' });
          for (let i = 0; i < 40; i++) { await w(250); if (document.querySelector('.vonly') || document.querySelector('#rd .sbadge')) break } }
        const rd = document.querySelector('#rd');
        const ui = { play: !!(rd && rd.querySelector('.yt-tap')), video: !!(rd && rd.querySelector('video')),
          note: !!(rd && /not a written story/i.test(rd.textContent || '')), out: !!(rd && rd.querySelector('a.lnk')) };
        let played = null; const bt = document.querySelector('.yt-tap');
        if (bt) { bt.click(); await w(700); played = !!document.querySelector('iframe[src*="youtube"]') }
        return { kind, vid, ui, played };
      }, URL0);

      const want = WANT[name], got = r.vid ? (r.vid.yt ? 'yt' : 'src') : null;
      if (r.kind !== 'video') bad('"' + name + '": the page was not read as a video (kind "' + r.kind + '")');
      if (got !== want) bad('"' + name + '": found ' + JSON.stringify(r.vid) + ', expected ' + want);
      if (want === 'yt') {
        if (!r.ui.play) bad('"' + name + '": no play button on the page');
        if (!r.played) bad('"' + name + '": tapping play did not start the video');
      } else if (want === 'src') {
        if (!r.ui.video) bad('"' + name + '": no player for a plain mp4');
      } else if (!r.ui.note || !r.ui.out) {
        bad('"' + name + '": a video we cannot find must still say so and offer the way out');
      }
      if (!fails) console.log('ok   ' + name);
    } catch (e) { bad('"' + name + '" threw: ' + (e && e.message || e)) }
    await app.close();
  }
  console.log(fails ? '\n' + fails + ' FAIL' + (fails > 1 ? 'S' : '') : '\nall ok');
  process.exit(fails ? 1 : 0);
})();
