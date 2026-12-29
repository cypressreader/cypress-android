// Retakes every picture of the app used by the website (docs/shots) and the store (store/raw), from the live demo page,
// so all of them show today's app with made-up stories. Then store/src/render.js puts the store ones in their frames.
//   node store/src/capture.js            all of them (about a minute)
//   node store/src/capture.js magazine   only those whose name contains the word
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), DOCS = path.join(ROOT, 'docs'), RAW = 'store/raw/', SHOT = 'docs/shots/';
const TYPE = { '.html': 'text/html', '.svg': 'image/svg+xml', '.json': 'application/json', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const phone = { w: 390, h: 844, s: 2 }, tab = { w: 1280, h: 800, s: 2 }, fold = { w: 884, h: 1000, s: 2 };
const view = v => ({ view: v }), story = { view: 'today', open: 1 };
/* files, screen, look, what is on it */
const JOBS = [
  [[SHOT + 'phone-daily.jpg', RAW + 'daily.png'], phone, 'halcyon', 1, view('today')],
  [[RAW + 'phone-feed.jpg'], phone, 'halcyon', 1, view('all')],
  [[SHOT + 'phone-daily-light.jpg'], phone, 'halcyon', 0, view('today')],
  [[SHOT + 'phone-daily-rosewood.jpg', RAW + 'rosewood.png'], phone, 'rosewood', 0, view('today')],
  [[SHOT + 'phone-daily-press.jpg', RAW + 'newsprint.png'], phone, 'press', 0, view('today')],
  [[SHOT + 'phone-daily-eink.jpg', RAW + 'eink.png'], phone, 'eink', 0, view('today')],
  [[RAW + 'reader.png'], phone, 'halcyon', 0, story],
  [[SHOT + 'player-now-playing.jpg', RAW + 'player-now-playing.jpg'], phone, 'halcyon', 1, { view: 'today', play: 2 }],
  [[RAW + 'privacy.png'], phone, 'halcyon', 0, { view: 'today', privacy: 1 }],
  [[SHOT + 'magazine-cover.jpg', RAW + 'magazine-cover.png'], phone, 'halcyon', 1, view('we')],
  [[SHOT + 'magazine-contents.jpg'], phone, 'halcyon', 0, { view: 'we', page: 'Contents' }],
  [[SHOT + 'magazine-spread.jpg', RAW + 'magazine-spread.png'], fold, 'halcyon', 0, { view: 'we', page: 'World' }],
  [[RAW + 'magazine-fold.png'], fold, 'halcyon', 0, view('we')],
  [[SHOT + 'tablet-daily.jpg'], { w: 1024, h: 768, s: 1.5 }, 'halcyon', 0, view('today')],
  [[RAW + 'tab-daily.png'], tab, 'halcyon', 1, view('today')],
  [[RAW + 'tab-reader.png'], tab, 'halcyon', 0, story],
];
(async () => {
  const only = process.argv[2], jobs = JOBS.filter(j => !only || j[0].some(f => f.includes(only)));
  const b = await chromium.launch();
  const one = async ([files, v, theme, dark, what]) => {
    const c = await b.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: v.s, colorScheme: dark ? 'dark' : 'light', hasTouch: v.w < 1300, isMobile: v.w < 1300 });
    const p = await c.newPage();
    await c.route('**/*', r => {
      const u = new URL(r.request().url()), f = path.join(DOCS, decodeURIComponent(u.pathname));
      if (u.host !== 'cypressreader.com' || !f.startsWith(DOCS) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.abort();
      r.fulfill({ body: fs.readFileSync(f), contentType: TYPE[path.extname(f)] || 'application/octet-stream' });
    });
    /* a voice that says nothing, slowly: the player needs one to run */
    await p.addInitScript(() => {
      let t = 0; const V = [{ name: 'English', lang: 'en-US', localService: true, default: true, voiceURI: 'en' }];
      const s = { speaking: false, pending: false, paused: false, getVoices: () => V, addEventListener() {}, removeEventListener() {}, cancel() { clearTimeout(t); s.speaking = false; }, pause() {}, resume() {},
        speak(u) { if (s.speaking) return; s.speaking = true; t = setTimeout(() => { u.onstart && u.onstart({}); }, 30); } };
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: s });
    });
    await p.goto('https://cypressreader.com/demo.html');
    await p.waitForTimeout(3000);
    await p.evaluate(({ theme, view }) => { S.theme = theme; applyTheme(); S.sel = view; render(); }, { theme, view: what.view });
    await p.waitForTimeout(what.view === 'we' ? 6000 : 2500);
    if (what.open || what.play) {
      await p.evaluate(() => openReader(items.f0.find(a => /long read/.test(a.title)))); await p.waitForTimeout(3500);
      if (what.play) { await p.evaluate(() => ttsToggle()); await p.waitForTimeout(1200);
        await p.evaluate(n => { closeRd(); if (n === 2) tdrOpen(); }, what.play); await p.waitForTimeout(2200); }
    }
    if (what.privacy) { await p.evaluate(() => $('#prv').showModal()); await p.waitForTimeout(900); }
    if (what.page) { await p.evaluate(n => { const g = document.querySelector('.we-pg[aria-label="' + n + '"]'), s = g.parentElement; s.scrollTo({ left: s.scrollLeft + g.getBoundingClientRect().left, behavior: 'instant' }); }, what.page); await p.waitForTimeout(1500); }
    /* no messages, hints or page arrows in a picture */
    await p.addStyleTag({ content: '#toast,.toast,#tipb,.tipb,.we-nv{display:none!important}' }); await p.waitForTimeout(250);
    await p.evaluate(() => document.activeElement && document.activeElement.blur());/* no keyboard ring around a button */
    for (const f of files) await p.screenshot({ path: path.join(ROOT, f), ...(f.endsWith('.jpg') ? { type: 'jpeg', quality: 82 } : {}) });
    console.log(files.join('  ')); await c.close();
  };
  const lane = async () => { let j; while ((j = jobs.shift())) await one(j).catch(e => { console.log('FAIL ' + j[0][0] + ' ' + e.message.slice(0, 200)); process.exitCode = 1; }); };
  await Promise.all([lane(), lane(), lane()]); await b.close();
})();
