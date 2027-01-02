/* Device test: drives the REAL Android app (the release build, slimmed, marked inspectable) on an Android emulator, through adb and the WebView's debug port.
   Run by .github/workflows/device-test.yml (needs a booted emulator with the app installed; it cannot run in a cloud session: no KVM).
   Real taps/swipes/back/rotation go through `adb shell input`; page checks go through Playwright's Android WebView support.
   Every step leaves real-screen screenshots (status bar and system bars included) and a line in report.json:
   ok/error, page errors, main-thread stalls of 200 ms or more, and the step's own facts.
   STEPS=story,sizes runs only the named steps (first-run and feed always run: the others need them).
   Add a step: one `await step('name', async s => {...})` block below; call shot(s,'label') wherever a picture helps. */
const { execSync } = require('child_process'), fs = require('fs'), path = require('path');
const PW = require(execSync('npm root -g').toString().trim() + '/playwright');
const PKG = 'com.cypress.reader', OUT = process.env.OUT || 'device-out';
/* a line STEPS=covers,sizes in tests/device/RUN does the same for a run started by a push */
/* nodynx switches off the Dynamic look (tints, palettes, special openings) but keeps the Dynamic theme. rl:wide (or rl:hero, rl:plate, rl:classic) sets the story-opening setting, to tell the Dynamic covers apart from the rest of the Dynamic look. a line COVERFIX=nowc (or nosync, or both: nowc,nosync) in tests/device/RUN switches off one part of the sliding cover in the covers step, to find which part the emulator cannot survive */
const COVERFIX = ((fs.readFileSync(path.join(__dirname, 'RUN'), 'utf8').match(/^COVERFIX=(.*)$/m) || [])[1] || '').split(',').map(x => x.trim()).filter(Boolean);
const ONLY = (process.env.STEPS || (fs.readFileSync(path.join(__dirname, 'RUN'), 'utf8').match(/^STEPS=(.*)$/m) || [])[1] || '').split(',').map(x => x.trim()).filter(Boolean);
const APPVER = (fs.readFileSync(path.resolve(__dirname, '../../www/index.html'), 'utf8').match(/const APP_VERSION='([^']+)'/) || [])[1] || '';
/* the tool's wire to the page is cut when the app is installed anew: the step that was using it fails or takes a new one, the steps after it still run */
process.on('uncaughtException', e => { if (!/ECONNRESET|EPIPE/.test(e.code || '')) { console.error(e); process.exit(1) } console.log('     a connection was cut: ' + e.message) });
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* real public feeds: the app fetches them itself through the phone's network stack, which a page-level mock cannot fake */
const SEED = { feeds: [['BBC News', 'https://feeds.bbci.co.uk/news/rss.xml'], ['NPR', 'https://feeds.npr.org/1001/rss.xml'], ['The Verge', 'https://www.theverge.com/rss/index.xml'], ['Ars Technica', 'https://feeds.arstechnica.com/arstechnica/index']].map(([title, url], i) => ({ id: 'f' + i, title, url, folder: '' })), folders: [], sel: 'all', scroll: 'pages', ver: APPVER, smn: 1, intro: false, setall: 1, theme: 'dynamic' };
const WATCH = () => { if (!window.__lto) { window.__lt = []; try { window.__lto = new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(Math.round(e.duration)))); window.__lto.observe({ entryTypes: ['longtask'] }) } catch (e) {} } };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const [dev] = await PW._android.devices();
  if (!dev) throw new Error('No Android device found by adb.');
  dev.setDefaultTimeout(90000);
  const sx = async c => (await dev.shell(c)).toString().trim();
  const R = { sha: process.env.GITHUB_SHA || '', branch: process.env.GITHUB_REF_NAME || '', app: APPVER, android: await sx('getprop ro.build.version.release'), sdk: await sx('getprop ro.build.version.sdk'), model: dev.model(), steps: [] };
  let page, n = 0; const errs = [];
  const shot = async (s, label) => { await sleep(800); const f = String(++n).padStart(2, '0') + '-' + s.name + (label ? '-' + label : '') + '.png'; await dev.screenshot({ path: path.join(OUT, f) }); s.shots.push(f) };
  const attach = async () => {
    const wv = await dev.webView({ pkg: PKG }); page = await wv.page(); page.setDefaultTimeout(30000);
    page.on('pageerror', e => errs.push(String(e.message).slice(0, 300)));
    page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 300)) });
    await page.waitForLoadState('domcontentloaded'); await page.evaluate(WATCH);
  };
  const soon = (p, ms = 5000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('no answer')), ms))]);
  let dn = 0;
  const launch = async () => { await sx(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`); await sleep(1500) };
  /* a phone setting that rebuilds the screen (text size, dark phone) closes the page handle: start the app again and take a new one */
  const restart = async () => { await sx(`am force-stop ${PKG}`); await sleep(800); await launch(); await attach(); await page.waitForSelector('#grid .card', { timeout: 60000 }); await sleep(2500) };
  /* runs 4 and 6: a swipe sometimes opened a story or the picture viewer. Record who called, and the touch events just before */
  const TRACE = `(() => { if (window.__tr) return; const tr = window.__tr = { ev: [], calls: [] }; let moves = 0; const push = s => { tr.ev.push(Math.round(performance.now()) + ' ' + s); if (tr.ev.length > 60) tr.ev.shift() }; for (const k of ['pointerdown', 'pointerup', 'pointercancel', 'touchstart', 'touchend', 'touchcancel', 'click', 'popstate']) addEventListener(k, e => { const t = e.target, p = e.changedTouches ? e.changedTouches[0] : e; push(k + ' ' + (p && p.clientX != null ? Math.round(p.clientX) + ',' + Math.round(p.clientY) : '') + ' ' + (t && t.tagName ? t.tagName + '.' + String(t.className || '').slice(0, 30) : '') + (e.isTrusted ? '' : ' SYNTH')) }, true); addEventListener('touchstart', () => { moves = 0 }, { capture: true, passive: true }); addEventListener('touchmove', () => { moves++; if (moves % 5 === 1) push('touchmove x' + moves) }, { capture: true, passive: true }); for (const f of ['openReader', 'openGal']) { const o = window[f]; if (typeof o !== 'function') continue; window[f] = function (a) { tr.calls.push({ f, t: Math.round(performance.now()), what: String(a && (a.title || a.src) || '').slice(0, 60), stack: String(new Error().stack).split('\\n').slice(2, 8).map(x => x.trim().slice(0, 90)), ev: tr.ev.slice(-25) }); return o.apply(this, arguments) } } })()`;
  const trace = () => page.evaluate(() => { const c = (window.__tr || { calls: [] }).calls.slice(); if (window.__tr) window.__tr.calls = []; return c }).catch(() => []);
  const note = x => { (R.extra = R.extra || []).push(x) };
  const facts = () => page.evaluate(() => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio, sideways: document.documentElement.scrollWidth > innerWidth + 1, cards: document.querySelectorAll('#grid .card').length, theme: document.documentElement.getAttribute('data-theme') || '', reader: !!document.querySelector('#rd.on') }));
  const swipe = async (x1, y1, x2, y2, ms = 220) => { const [w, h] = await page.evaluate(() => [innerWidth * devicePixelRatio, innerHeight * devicePixelRatio]); /* run 7 proved it: on the slow emulator `input swipe` sometimes arrives as finger down + finger up with no movement, which Android reads as a tap (it opened a story from the list and the picture viewer from a page). When that happens, undo what the tap opened and swipe again */ const st = () => page.evaluate(() => { const g = document.querySelector('#gal'); return { rd: !!document.querySelector('#rd.on'), gal: !!g && !g.hidden } }); for (let k = 0; k < 3; k++) { await page.evaluate(TRACE).catch(() => {}); const b = await st(); await sx(`input swipe ${Math.round(w * x1)} ${Math.round(h * y1)} ${Math.round(w * x2)} ${Math.round(h * y2)} ${Math.max(ms, 300)}`); await sleep(3100); const miss = await page.evaluate(() => { const ev = (window.__tr || { ev: [] }).ev; let i = ev.length - 1; while (i >= 0 && !/ touchstart /.test(ev[i])) i--; return i >= 0 && !ev.slice(i).some(x => /touchmove/.test(x)) }).catch(() => false); if (!miss) return; note({ swipeArrivedAsTap: k + 1 }); const a = await st(); if ((a.gal && !b.gal) || (a.rd && !b.rd)) { await sx('input keyevent 4'); await sleep(1500) } } };
  const openStory = async (i = 0) => { await page.locator('#grid .card').nth(i).click({ timeout: 15000 }); await page.waitForSelector('#rd.on', { timeout: 15000 }).catch(async e => { /* 30 Dec: the photo showed the story open while this said it was not */ throw new Error(e.message.split('\n')[0] + ' ' + JSON.stringify(await page.evaluate(() => { const r = $('#rd'), q = r.getBoundingClientRect(), c = getComputedStyle(r); return { cls: r.className, w: q.width, h: q.height, vis: c.visibility, disp: c.display, story: curA && curA.title } }).catch(x => String(x.message).slice(0, 80)))) }); await sleep(6000); /* the first-story tip covers the page: dismiss it */ await page.evaluate(() => { const b = document.querySelector('[data-gestx]'); if (b) b.click() }).catch(() => {}) ; /* run 18's pictures showed leftovers in story text (a site's programme list, 'hide caption', a follow box) on sites the cloud cannot fetch: keep the start of each opened story's cleaned text so the leftovers can be traced */ try { fs.writeFileSync(path.join(OUT, 'story-' + String(++dn).padStart(2, '0') + '.html'), await page.evaluate(() => { const b = [...document.querySelectorAll('#rd .body')].find(x => !x.closest('.tl,.tl-leaf')); return JSON.stringify({ link: curA && curA.link, title: curA && curA.title, np: R.np }) + '\n' + (b ? b.innerHTML.replace(/ (style|data-[a-z-]+)="[^"]*"/g, '').slice(0, 14000) : '') })) } catch (e) {} };
  const back = async () => { for (let i = 0; i < 3; i++) { await sx('input keyevent 4'); try { await page.waitForFunction(() => !document.querySelector('#rd.on'), null, { timeout: 4000, polling: 200/* not by drawn frames: a phone just back from its home screen may draw none for a while, the story was closed unseen and the next press left the app (1 Jan 2027) */ }); return } catch (e) { note({ backState: await soon(page.evaluate(() => [document.visibilityState, String(LAYER), String(POPSKIP), history.length, !!document.querySelector('#rd.on')].join(' '))).catch(x => String(x.message).slice(0, 80)) }); note({ backDidNotClose: i + 1, viewerOpen: await page.evaluate(() => { const g = document.querySelector('#gal'); return !!g && !g.hidden }).catch(() => null) }) } } throw new Error('Back did not close the story after 3 presses') };
  const storyTour = async (s, turns = 2, i = 0) => { await openStory(i); await page.evaluate(TRACE); await trace(); await shot(s, 'story'); const pg = () => page.evaluate(() => { const b = document.querySelector('.book'), im = [...document.querySelectorAll('#rd .body img')].filter(x => !x.closest('.tl,.tl-leaf')); return { pg: R.pg, np: R.np, busy: R.busy, web: R.web, cls: b ? b.className : '', imgs: im.length, loaded: im.filter(x => x.complete && x.naturalWidth).length } }).catch(e => ({ err: String(e.message).slice(0, 80) }));
    /* run 17: some stories (all from one site) stayed on page 1 through every swipe although the swipes arrived as real movement. Record the page before and after each swipe, and the last touch events when the page did not move */
    for (let i = 1; i <= turns; i++) { const b4 = await pg(); await swipe(.85, .5, .15, .5); const af = await pg(); await shot(s, 'turn' + i); if (b4.pg === af.pg) note({ noTurn: s.name, swipe: i, before: b4, after: af, ev: await page.evaluate(() => (window.__tr || { ev: [] }).ev.slice(-14)).catch(() => []) }) } const f = await facts(); { const tc = await trace(); if (tc.length) note({ tour: s.name, trace: tc }) } await back(); return f };
  /* THE MAGAZINE ON A REAL ANDROID (added 28 Nov 2026). Every layout bug David reported that day came from
     Android itself - its font-size setting scales every font in the WebView, which no desktop browser can
     imitate exactly - and the `world` and `we-widths` steps open The World Edition only at the standard size. This opens it, turns to every
     page, and on each one looks for a line of text sitting on another or hanging off the page. It reports
     what it finds and photographs the cover and each page with a problem. */
  const weTour = async (s, label = '') => {
    await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.sel = 'we'; render() });
    await page.waitForSelector('.we-sc .we-pg', { timeout: 60000 }); await sleep(9000); await shot(s, 'we-cover' + label);
    const n = await page.evaluate(() => document.querySelector('.we-sc').children.length), probs = [];
    for (let i = 0; i < n; i += await page.evaluate(() => innerWidth >= 600 ? 2 : 1)) {
      await page.evaluate(i => WE.go(i, 1), i); await sleep(700);
      const f = await page.evaluate(() => { const out = [], sc = document.querySelector('.we-sc');
        for (const pg of [...sc.children].filter(x => x.classList.contains('we-cur'))) { const pr = pg.getBoundingClientRect(), nm = (pg.getAttribute('aria-label') || '').slice(0, 24), rs = [];
          const w = document.createTreeWalker(pg, NodeFilter.SHOW_TEXT), r = document.createRange(); let t;
          while ((t = w.nextNode())) { const el = t.parentElement, cs = getComputedStyle(el); if (!t.nodeValue.trim() || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
            r.selectNodeContents(t); for (const q of r.getClientRects()) if (q.width > 3 && q.height > 3) rs.push({ q, el, s: t.nodeValue.trim().slice(0, 28) }) }
          for (let a = 0; a < rs.length; a++) { const A = rs[a]; if (A.q.bottom > pr.bottom + 2 && A.q.top < pr.bottom && pg.scrollHeight <= pg.clientHeight + 2) out.push(nm + ': "' + A.s + '" hangs off the page');
            for (let b = a + 1; b < rs.length; b++) { const B = rs[b]; if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el)) continue;
              const ox = Math.min(A.q.right, B.q.right) - Math.max(A.q.left, B.q.left), oy = Math.min(A.q.bottom, B.q.bottom) - Math.max(A.q.top, B.q.top);
              if (ox > 4 && oy > 4) out.push(nm + ': "' + A.s + '" on "' + B.s + '" (' + Math.round(oy) + 'px)') } } }
        return [...new Set(out)].slice(0, 6) });
      if (f.length) { probs.push(...f); await shot(s, 'we-p' + i + label) }
    }
    const info = await page.evaluate(() => ({ pages: document.querySelector('.we-sc').children.length, day: document.querySelector('.we').classList.contains('we-day'), cover: !!document.querySelector('.we-cv img'),
      textScale: (() => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;visibility:hidden;font:100px/1 serif'; d.textContent = 'M'; document.body.appendChild(d); const h = d.getBoundingClientRect().height; d.remove(); return +(h / 100).toFixed(2) })() }));
    await page.evaluate(() => { S.sel = 'all'; render() }).catch(() => {});
    return Object.assign(info, { problems: probs });
  };
  const step = async (name, fn, always) => {
    if (!always && ONLY.length && !ONLY.includes(name)) return;
    const s = { name, ok: true, shots: [] }, t = Date.now(), e0 = errs.length;
    try { if (page && page.isClosed()) await restart(); if (page) await soon(page.evaluate(() => { window.__lt = [] })).catch(() => {}); let lim; /* a page Android has frozen never answers: the step says so instead of holding the run for an hour */ const info = await Promise.race([fn(s), new Promise((_, no) => { lim = setTimeout(() => no(new Error('no answer for 8 minutes')), 480000) })]).finally(() => clearTimeout(lim)); if (info) s.info = info }
    catch (e) { s.ok = false; s.error = String(e && e.message || e).split('\n')[0].slice(0, 400); try { await soon(shot(s, 'FAILED'), 20000) } catch (_) {} try { await soon(page.evaluate(() => 1)) } catch (_) { try { await soon(restart(), 120000) } catch (_) {} } }
    s.ms = Date.now() - t; s.errors = errs.slice(e0);
    try { s.stalls = await soon(page.evaluate(() => (window.__lt || []).filter(d => d >= 200))) } catch (_) {}
    R.steps.push(s); console.log((s.ok ? 'ok   ' : 'FAIL ') + name + ' ' + s.ms + ' ms' + (s.error ? ' : ' + s.error : '') + (s.errors.length ? ' [' + s.errors.length + ' page errors]' : '') + (s.stalls && s.stalls.length ? ' [stalls ' + s.stalls.join(',') + ' ms]' : ''));
    fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(R, null, 1));
  };

  await step('first-run', async s => {
    await sx(`pm clear ${PKG}`); await sx(`pm grant ${PKG} android.permission.POST_NOTIFICATIONS`).catch(() => {});
    await launch(); await attach(); await sleep(4000); await shot(s);
    R.webview = await page.evaluate(() => (navigator.userAgent.match(/Chrome\/[\d.]+/) || [''])[0]);
    return Object.assign(await facts(), { native: await page.evaluate(() => typeof NATIVE !== 'undefined' && NATIVE) });
  }, true);

  await step('feed', async s => {
    /* 1.377: a setup that was started and not finished comes back on the next launch ('cyob'); the seeded library stands for a finished setup */
    await page.evaluate(seed => { localStorage.setItem('folio', JSON.stringify(Object.assign({ onboarded: 1 }, seed))); localStorage.removeItem('cyob') }, SEED);
    const t = Date.now(); await page.reload(); await page.evaluate(WATCH);
    await page.waitForSelector('#grid .card', { timeout: 90000 }); const first = Date.now() - t;
    await sleep(6000); await page.click('text=Dismiss', { timeout: 2000 }).catch(() => {}); await shot(s);
    return Object.assign(await facts(), { firstCardMs: first });
  }, true);

  await step('story', async s => storyTour(s, 3));
  /* THE NATIVE PAGE CURL (2 Dec 2026). Android draws the magazine's page turn from a picture of the page (native/extras/CyCurlPlugin.java). A turn is held
     part-way so the REAL screen can be photographed with the leaf in the air - the web page cannot see it, only a screenshot of the device can - then run to the
     end, forward and back; then one turn through the app's own path and one by a real finger, with the timings Android reports. `CURL=1` in tests/device/RUN makes
     this step run whatever STEPS says, so the tablet image (the two-page spread) runs it too. */
  const CURL = /^CURL=1/m.test(fs.readFileSync(path.join(__dirname, 'RUN'), 'utf8'));
  await step('curl', async s => {
    await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.sel = 'we'; render() });
    await page.waitForSelector('.we-sc .we-pg', { state: 'attached', timeout: 60000 }); await sleep(9000);
    await page.evaluate(() => WE.go(4, 1)); await sleep(1500); await shot(s, 'before');
    const info = { screen: await page.evaluate(() => ({ w: innerWidth, h: innerHeight, dpr: devicePixelRatio, two: document.querySelector('.we-sc').clientWidth >= 600, pages: document.querySelector('.we-sc').children.length })) };
    const K = `(window.Capacitor.Plugins && window.Capacitor.Plugins.CyCurl) || window.Capacitor.registerPlugin('CyCurl')`;
    const held = async (dir, label, wait) => {
      const out = await page.evaluate(async ([dir, K, wait]) => { const k = eval(K), sc = document.querySelector('.we-sc'), B = sc.getBoundingClientRect(), two = sc.clientWidth >= 600, st = two ? 2 : 1, w = sc.clientWidth / st, i = WE.pg | 0, o = { from: i };
        try { o.begin = await k.begin({ x: B.left, y: B.top, w: B.width, h: B.height, vw: innerWidth, two, dir, bg: '#f3ecdc' }); sc.scrollLeft = (i + dir * st) * w; if (WE.lab) WE.lab(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); if (wait) await new Promise(r => setTimeout(r, wait));
          if (two || dir < 0) o.target = await k.target({}); await k.set({ p: .3 }) } catch (e) { o.err = String(e && e.message || e) } return o }, [dir, K, wait || 0]);
      if (out.err) return out;
      for (const p of [.3, .55, .8]) { await page.evaluate(([p, K]) => eval(K).set({ p }), [p, K]); await sleep(250); const f = String(++n).padStart(2, '0') + '-curl-' + label + '-' + Math.round(p * 100) + '.png'; await dev.screenshot({ path: path.join(OUT, f) }); s.shots.push(f) }
      out.run = await page.evaluate(async K => { const k = eval(K); try { const r = await k.run({ to: 1, ms: 500 }); await k.end({}); return r } catch (e) { return { err: String(e && e.message || e) } } }, K);
      await shot(s, label + '-landed'); out.at = await page.evaluate(() => WE.pg | 0); out.scroll = await page.evaluate(() => { const sc = document.querySelector('.we-sc'); return [Math.round(sc.scrollLeft), sc.clientWidth, [...sc.children].findIndex(x => x.classList.contains('we-cur'))] });
      if (/^cover/.test(label)) { await sleep(1200); await shot(s, label + '-later'); out.scrollLater = await page.evaluate(() => Math.round(document.querySelector('.we-sc').scrollLeft)) } return out };
    info.forward = await held(1, 'fwd');
    info.back = await held(-1, 'back');
    /* FROM THE COVER (David's Fold, 6 Dec 2026, a recording): turning the cover on a spread, the back of the leaf carried the cover again instead of the
       first Contents page, and the cover stayed on the left until the turn was over. The cover is the one page with a picture that never stops moving. */
    await page.evaluate(() => WE.go(0, 1)); await sleep(5000); await shot(s, 'cover-before');
    info.cover = await held(1, 'cover');
    /* runs 78-79: the fault comes and goes (which half is stale differs from run to run), so the cover is turned four more times; `tries` says how often the
       second picture had to be taken again */
    info.coverAgain = [];
    for (let k = 2; k <= 5; k++) { await page.evaluate(() => WE.go(0, 1)); await sleep(3500); info.coverAgain.push(await held(1, 'cover' + k)) }
    /* run 81: held open by this test, two of five cover turns LANDED with the cover still on the glass (the page had moved: scrollLeft and .we-cur said so).
       This test moves the page itself and changes nothing else; the app also takes a class off at landing. So the cover is turned five more times THE APP'S
       WAY, photographed 2.5 s after the tap (the turn takes 0.64 s). */
    info.coverApp = [];
    for (let k = 1; k <= 5; k++) { await page.evaluate(() => WE.go(0, 1)); await sleep(3500); await page.evaluate(() => { WE.turn(1) }); await sleep(1700); await shot(s, 'coverapp' + k + '-landed');
      info.coverApp.push(await page.evaluate(() => { const sc = document.querySelector('.we-sc'); return { pg: WE.pg | 0, last: WE.curlLast || null, why: WE.curlWhy || null, scroll: Math.round(sc.scrollLeft), cur: [...sc.children].findIndex(x => x.classList.contains('we-cur')) } })) }
    /* the app's own turn, as a tap on the edge or an arrow key makes it */
    await page.evaluate(() => WE.turn(1)); await sleep(2500);
    info.appTurn = await page.evaluate(() => ({ pg: WE.pg | 0, last: WE.curlLast || null, why: WE.curlWhy || null, left: document.querySelectorAll('.we-book').length }));
    await page.evaluate(() => WE.turn(-1)); await sleep(2500);
    info.appBack = await page.evaluate(() => ({ pg: WE.pg | 0, last: WE.curlLast || null, why: WE.curlWhy || null }));
    /* a real finger, right to left across the page */
    await swipe(.85, .5, .2, .5, 300); await sleep(2500);
    info.finger = await page.evaluate(() => ({ pg: WE.pg | 0, last: WE.curlLast || null, why: WE.curlWhy || null })); await shot(s, 'after-finger');
    return info;
  }, CURL);


  await step('scroll', async s => { /* run 4 ended this step with a story open: record when that happens, then close it so later steps can go on */ const rd = () => page.evaluate(() => !!document.querySelector('#rd.on')), log = [(await page.evaluate(TRACE), await trace(), await rd())]; for (let i = 0; i < 3; i++) { await swipe(.5, .8, .5, .25, 160); log.push(await rd()) } await shot(s); const f = await facts(); f.readerAfterEachSwipe = log; f.trace = await trace(); if (f.reader) { s.ok = false; s.error = 'a story was open after scrolling the list: ' + JSON.stringify(log); await back().catch(() => {}) } return f });

  /* 2026-11-23: on a friend's Pixel 6 (Android 17, Press theme, light, type cover) The Daily snaps back up 600 to 900 px while a finger scrolls it down; the app's own log shows no redraw and no height change. This scrolls the Daily with real finger swipes in her look and in Halcyon, records every backward move of the list frame by frame, and names any code that moved it */
  await step('daily-jump', async s => {
    const out = {};
    const HOOK = String.raw`(() => { if (window.__dj) return; const m = document.querySelector('main'), dj = window.__dj = { back: [], code: [], ev: [], max: 0 }; const T = () => Math.round(performance.now()); const st = k => { dj.code.push(T() + ' ' + k + ' y=' + Math.round(m.scrollTop) + ' ' + String(new Error().stack).split('\n').slice(2, 6).map(x => x.trim().replace(/https?:\/\/[^/]+\//, '').slice(0, 70)).join(' < ')); if (dj.code.length > 40) dj.code.shift() };
      const d = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop'); Object.defineProperty(m, 'scrollTop', { get() { return d.get.call(this) }, set(v) { st('scrollTop=' + Math.round(v)); d.set.call(this, v) }, configurable: true });
      for (const k of ['scrollTo', 'scrollBy', 'scroll']) { const f = m[k]; m[k] = function () { st(k + '(' + JSON.stringify(arguments[0]).slice(0, 60) + ')'); return f.apply(this, arguments) } }
      for (const k of ['scrollIntoView', 'focus']) { const f = Element.prototype[k] || HTMLElement.prototype[k], P = k === 'focus' ? HTMLElement.prototype : Element.prototype; P[k] = function () { if (m.contains(this) || this === m) st(k + ' ' + this.tagName + '.' + String(this.className).slice(0, 30) + ' ' + JSON.stringify(arguments[0] || '')); return f.apply(this, arguments) } }
      let touch = 0; for (const k of ['touchstart', 'touchend', 'touchcancel', 'pointercancel', 'scrollend', 'resize']) addEventListener(k, e => { if (k === 'touchstart') touch = 1; if (k === 'touchend' || k === 'touchcancel') touch = 0; dj.ev.push(T() + ' ' + k + ' y=' + Math.round(d.get.call(m))); if (dj.ev.length > 80) dj.ev.shift() }, true);
      new MutationObserver(l => { const c = [...new Set(l.map(x => x.type === 'attributes' ? (x.target.tagName + '.' + x.attributeName + '=' + String(x.target.getAttribute(x.attributeName)).slice(0, 50)) : ''))].filter(Boolean).slice(0, 4); if (c.length) { dj.ev.push(T() + ' attr ' + c.join(' | ')); if (dj.ev.length > 80) dj.ev.shift() } }).observe(document.documentElement, { attributes: true, subtree: false }); new MutationObserver(() => { dj.ev.push(T() + ' body.' + document.body.className.slice(0, 60)); if (dj.ev.length > 80) dj.ev.shift() }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
      let ly = d.get.call(m), lh = m.scrollHeight, lt = T(); const f = () => { const y = d.get.call(m), t = T(); if (y > dj.max) dj.max = Math.round(y); if (y < ly - 80) { const h = m.scrollHeight; dj.back.push({ t, from: Math.round(ly), to: Math.round(y), gap: t - lt, touch, h0: lh, h1: h, vh: m.clientHeight, tuck: document.body.classList.contains('tabtuck'), ev: dj.ev.slice(-8), code: dj.code.slice(-3) }); lh = h } ly = y; lt = t; requestAnimationFrame(f) }; requestAnimationFrame(f) })()`;
    for (const [name, t] of [['press', 'press'], ['halcyon', 'halcyon']]) {
      await page.evaluate(t => { S.theme = t; S.sch = 'light'; S.cvs = 'type'; applyTheme(); S.sel = 'today'; render(); document.querySelector('main').scrollTop = 0 }, t); await sleep(7000);
      await page.evaluate(() => { delete window.__dj }); await page.evaluate(HOOK); await page.evaluate(TRACE).catch(() => {});
      const [w, h] = await page.evaluate(() => [innerWidth * devicePixelRatio, innerHeight * devicePixelRatio]), X = Math.round(w * .5);
      await shot(s, name + '-top');
      /* finger moves up the screen (list goes down): slow drags, quick flicks, and flicks one straight after another, like her recording */
      const sw = (a, b, ms) => sx(`input swipe ${X} ${Math.round(h * a)} ${X} ${Math.round(h * b)} ${ms}`);
      for (const [a, b, ms, wait] of [[.75, .35, 600, 1500], [.75, .3, 350, 400], [.75, .3, 350, 400], [.8, .25, 200, 300], [.8, .25, 200, 300], [.8, .25, 200, 2500], [.7, .4, 900, 200], [.7, .4, 900, 200], [.8, .2, 150, 150], [.8, .2, 150, 150], [.8, .2, 150, 3000]]) { await sw(a, b, ms); await sleep(wait) }
      await shot(s, name + '-after');
      out[name] = await page.evaluate(() => { const m = document.querySelector('main'), dj = window.__dj; return { theme: document.documentElement.dataset.theme, cover: (document.querySelector('.dcov') || {}).className || '', y: Math.round(m.scrollTop), max: dj.max, height: m.scrollHeight, backward: dj.back.slice(0, 12), backwardCount: dj.back.length, codeMoves: dj.code.slice(-12), lastEvents: dj.ev.slice(-30) } });
      if (await page.evaluate(() => !!document.querySelector('#rd.on'))) { out[name].storyOpened = true; await back().catch(() => {}) }
      await page.evaluate(() => { document.querySelector('main').scrollTop = 0 }); await sleep(800);
    }
    await page.evaluate(() => { S.theme = 'dynamic'; delete S.sch; delete S.cvs; applyTheme(); S.sel = 'all'; render() }).catch(() => {});
    return out;
  });

  await step('themes', async s => {
    const out = {};
    for (const t of ['halcyon', 'press', 'rosewood', 'dynamic', 'eink']) {
      await page.evaluate(t => { S.theme = t; applyTheme(); render() }, t); await sleep(1500);
      await page.evaluate(() => scrollTo(0, 0)); await shot(s, t); /* scrolled, with the clock in view: where the bars were cut in 1.519 and 1.522 */ await page.evaluate(() => { S.sel = 'all'; render() }); await sleep(1200); await page.evaluate(() => { document.querySelector('main').scrollTop = 900 }); await sleep(900); await shot(s, t + '-all'); await page.evaluate(() => { S.sel = 'today'; render() }); await sleep(900); out[t] = await storyTour({ name: s.name + '-' + t, shots: s.shots }, 1, 1);
    }
    await page.evaluate(() => { S.theme = 'dynamic'; applyTheme(); render() }); return out;
  });

  /* 11 Dec 2026: David finds the Dynamic theme stutters most on his phone; the cloud machine's timings could not separate it from Cypress (noise). Same emulator,
     same stories, real finger swipes: All Stories scrolled and one story opened and turned, Cypress then Dynamic, twice, counting slow frames (a frame over 34 ms
     is a dropped frame at 60 Hz; over 50 ms a visible hitch). The emulator draws with its own graphics, so a gap here is real but its size is not a phone's. */
  await step('theme-speed', async s => {
    const out = {}, FR = () => page.evaluate(() => { window.__fr = []; let l = performance.now(); window.__lf = []; const f = t => { window.__fr.push(t - l); if (t - l > 50) window.__lf.push(t); l = t; if (window.__fr.length < 4000) window.__frid = requestAnimationFrame(f) }; cancelAnimationFrame(window.__frid); window.__frid = requestAnimationFrame(f) }),
      READ = () => page.evaluate(() => { cancelAnimationFrame(window.__frid); const d = (window.__fr || []).slice(1); return { frames: d.length, over34: d.filter(x => x > 34).length, over50: d.filter(x => x > 50).length, worst: Math.round(Math.max(0, ...d)) } });
    /* run 2 (11 Dec): Dynamic scrolled with 2.3x Cypress's hitches (156 vs 68), both rounds. Each suspect is now taken away by itself: the two fixed tint layers
       behind the page (nobg), the watcher that finds the story on screen (noio: an IntersectionObserver that reads styles), and every Dynamic extra (nodynx) */
    /* run 6 (after the bar fix): still 155 vs 71; noio 86, nobg 142. Desktop Chrome shows no difference, so the cost is something only the phone does: the watcher
       asks imgInfo for every card it crosses, and imgInfo decodes the picture and runs Android's face detector. Run 7 takes those away one at a time:
       noface (no FaceDetector), noii (imgInfo answers only from what is already measured), nofade (the tint changes snap, no 1.6 s fades) */
    /* run 7: nofade 60 = cypress 61 (dynamic 163); noface and noii changed nothing (the emulator has no FaceDetector). Run 8 splits the fades: the page's two
       tint layers (an opacity cross-fade) against the three bars (background-color and shadow fades, repainted every frame) */
    /* run 8: dynamic 139, nobarfade 116, nolayerfade 99, nofade 50, cypress 54: both fades cost. Run 9 is the app with the fix (bar fades are an opacity layer;
       a fade still running when scrolling starts finishes in ~0.2 s), against Cypress and against no fades at all */
    /* run 9 (bar fade as a layer + hurried fades): dynamic 93, cypress 50. Run 10 adds: the tint waits for 0.9 s of stillness (was 0.2). The usual swipes pause
       0.7 s, under that wait, so the 'slow' rounds pause 1.5 s and the tint does change between their swipes */
    /* run 10: dynamic 119 / cypress 68 (fast), 127 / 52 (1.5 s pauses): the 0.9 s wait changed nothing measurable. Run 11, three rounds each, on the fixed app:
       nofade (every transition on the tint layers and the bars off, and no old-color layers), nolayers (the page tint layers not drawn), noslide (the bars'
       slide-away transitions off only) */
    /* run 11 (3 rounds, very steady): per round cypress ~23, dynamic ~61, nofade ~27, nolayers ~32, noslide ~61. The page-tint layers' transition is what is
       left, though the tint should not even change between 0.7 s swipes. Run 12 counted 2 tint changes and 4 fades in every Dynamic scroll window (the hurry counter was wrong). Run 13: a fade is now finished at once when the finger moves; the app counts it (dynSet.hn). Run 12 counts what happens during each scroll: fades started on the tint layers,
       old-color layers on the bars, hurries, dynApply calls, and which animations are running when the scroll ends */
    const V = { cypress: ['halcyon', ''], dynamic: ['dynamic', ''], nofade: ['dynamic', 'fade'] };
    await page.evaluate(() => { window.__ii = imgInfo; window.__fd = window.FaceDetector });
    const order = [1, 2, 3].flatMap(n => Object.keys(V).map(v => v + n));
    for (const k of order) { const [t, cut, gap = 700] = V[k.slice(0, -1)];
      /* run 5 (after the fix) lost the page after the first round with no crash or page error: reconnect and go on, noting where */
      if (!page || page.isClosed()) { note({ themeSpeedReconnect: k }); await restart() }
      try {
      await page.evaluate(([t, cut]) => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.dynx = cut !== 'x'; S.theme = t; applyTheme(); S.sel = 'all'; render(); document.querySelector('main').scrollTop = 0; scrollTo(0, 0);
        let st = document.getElementById('cut-bg'); if (st) st.remove(); if (cut === 'bg') { st = document.createElement('style'); st.id = 'cut-bg'; st.textContent = '#dynbg{display:none!important}'; document.head.append(st) } }, [t, cut]); await sleep(5000);
      if (cut === 'io') await page.evaluate(() => { if (dynLive.io) { dynLive.io.disconnect(); dynLive.io = null } });
      await page.evaluate(cut => { window.FaceDetector = cut === 'face' ? undefined : window.__fd; imgInfo = cut === 'ii' ? async u => (IIS[u] && IIS[u].v >= 5 ? IIS[u] : null) : window.__ii;
        let st = document.getElementById('cut-fade'); if (st) st.remove(); const F = { fade: '#dynbg i,.top,.dtabs,#tabs{transition:none!important}.dynfo{display:none!important}', slide: '.top,.dtabs,#tabs{transition:none!important}' }[cut]; if (F) { st = document.createElement('style'); st.id = 'cut-fade'; st.textContent = F; document.head.append(st) } }, cut);
      const r = { theme: await page.evaluate(() => document.documentElement.dataset.theme + (document.documentElement.classList.contains('dynx') ? '+dynx' : '') + ' face:' + typeof window.__fd + ' measured:' + Object.keys(IIS).length) };
      await page.evaluate(() => { const c = window.__cnt = { run: 0, fo: 0, apply: 0, hurry: 0, layerAnims: '' }; const d = document.getElementById('dynbg'); if (d && !d.__w) { d.__w = 1; d.addEventListener('transitionrun', () => window.__cnt.run++, true) }
        if (!window.__wa) { window.__wa = 1; const a = dynApply; dynApply = function () { window.__cnt.apply++; return a.apply(this, arguments) }; new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.classList && n.classList.contains('dynfo')) window.__cnt.fo++ }).observe(document.body, { childList: true, subtree: true });
          /* run 13: hn stayed 0 although 2 tint changes landed in every scroll window: a timeline of tint changes, fades and scroll events (on window, document, main) */
          const T = () => Math.round(performance.now() - window.__t0); window.__tl = [];
          const a2 = dynApply; dynApply = function (c) { window.__tl.push('A' + T() + (dynSet.sc ? '/sc-' + (Date.now() - dynSet.sc) : '')); return a2.apply(this, arguments) };
          let lw = 0, ld = 0, lm = 0; addEventListener('scroll', () => { (window.__st = window.__st || []).push(performance.now()) }, { capture: true, passive: true }); addEventListener('scroll', e => { const t = T(); if (t - lw > 150) window.__tl.push('W' + t + (e.target === document ? 'd' : e.target.tagName ? e.target.tagName[0] : '?')); lw = t }, { capture: true, passive: true });
          document.querySelector('main').addEventListener('scroll', () => { const t = T(); if (t - lm > 150) window.__tl.push('M' + t); lm = t }, { passive: true });
          document.addEventListener('scroll', () => { const t = T(); if (t - ld > 150) window.__tl.push('D' + t); ld = t }, { passive: true });
        } window.__hn0 = dynSet.hn || 0; window.__t0 = performance.now(); window.__tl = []; window.__st = [] });
      await FR(); for (let i = 0; i < 5; i++) { await swipe(.5, .8, .5, .3, 180); await sleep(gap) } r.scroll = await READ();
      /* run 14: the tint changes and fades landed in the still gaps between swipes (adb swipes come ~4 s apart), so the slow frames are split: while the page moves (within 0.3 s of a scroll event) and while it is still */
      r.split = await page.evaluate(() => { const st = window.__st || [], mv = t => st.some(x => t >= x - 20 && t <= x + 300); const lf = window.__lf || []; return { moving: lf.filter(mv).length, still: lf.filter(t => !mv(t)).length } });
      r.during = await page.evaluate(() => Object.assign(window.__cnt, { tl: window.__tl.join(' ').slice(0, 900), hurry: (dynSet.hn || 0) - window.__hn0, layerAnims: [...document.querySelectorAll('#dynbg i,.dynfo,.top,#tabs')].flatMap(e => e.getAnimations().map(a => (e.id || e.className.split(' ')[0]) + ':' + (a.transitionProperty || a.animationName || 'waapi') + ':' + a.playState)).join(' ') })); r.tintChanges = await page.evaluate(() => dynSet.t || 0);
      if (k.endsWith('1')) await shot(s, k);
      /* run 2 failed here: scrollTo left the list scrolled (the list scrolls inside main) and Playwright could not tap a card off screen. Back to the top, then a real finger tap on the first card wholly on screen */
      const at = await page.evaluate(() => { document.querySelector('main').scrollTop = 0; scrollTo(0, 0); /* run 3: the top story is the cover (a.cvlead), taller than a card: tap any story whose tap point is on screen, clear of the bars */ const c = [...document.querySelectorAll('#grid .card,#grid a.cvlead,#grid [data-href]')].find(c => { const b = c.getBoundingClientRect(); return b.top > 120 && b.top + 80 < innerHeight - 160 && b.height > 60 }); if (!c) return null; const b = c.getBoundingClientRect(); return [(b.left + b.width / 2) * devicePixelRatio, (b.top + Math.min(b.height / 2, 80)) * devicePixelRatio] });
      await sleep(1500); if (!at) throw new Error('no card wholly on screen to open');
      const t0 = Date.now(); await FR(); await sx(`input tap ${Math.round(at[0])} ${Math.round(at[1])}`); await page.waitForSelector('#rd.on', { timeout: 15000 }); r.openMs = Date.now() - t0;
      await sleep(2500); r.open = await READ(); await page.evaluate(() => { const t = document.querySelector('.tipx,[data-tip] button'); if (t) t.click() }).catch(() => {});
      await FR(); for (let i = 0; i < 2; i++) { await swipe(.85, .5, .15, .5); await sleep(1500) } r.turns = await READ();
      await back(); await sleep(1500); out[k] = r;
      } catch (e) { out[k] = { error: String(e.message || e).split('\n')[0].slice(0, 200) }; note({ themeSpeedFailed: k, error: out[k].error, closed: !page || page.isClosed() }) }
    }
    const sum = (v, f) => [out[v + '1'], out[v + '2'], out[v + '3']].filter(r => r && !r.error).reduce((a, r) => a + f(r), 0), by = f => Object.fromEntries(Object.keys(V).map(v => [v, sum(v, f)]));
    out.verdict = { movingHitches: by(r => r.split.moving), stillHitches: by(r => r.split.still), scrollHitches: by(r => r.scroll.over50), scrollFrames: by(r => r.scroll.frames), openHitches: by(r => r.open.over50), turnHitches: by(r => r.turns.over50), openMs: by(r => r.openMs / 2) };
    await page.evaluate(() => { document.getElementById('cut-bg')?.remove(); document.getElementById('cut-fade')?.remove(); imgInfo = window.__ii; window.FaceDetector = window.__fd; S.dynx = true; S.theme = 'dynamic'; applyTheme(); S.sel = 'all'; render() }); return out;
  });

  /* other screens on the same emulator: Fold cover (411x902), Fold open (884x1104), then the open Fold turned sideways */
  await step('big-text', async s => {
    try { await sx('settings put system font_scale 1.3'); await restart(); await shot(s); return await storyTour(s, 1) }
    finally { await sx('settings put system font_scale 1.0'); await restart() }
  });

  /* the magazine three ways: as shipped, with the font size one notch up at night (David's own phone), and two notches up */
  await step('magazine', async s => weTour(s));
  await step('magazine-large-night', async s => {
    try { await sx('settings put system font_scale 1.15'); await sx('cmd uimode night yes'); await restart(); return await weTour(s, '-115n') }
    finally { await sx('settings put system font_scale 1.0'); await sx('cmd uimode night no'); await restart() }
  });
  await step('magazine-xlarge', async s => {
    try { await sx('settings put system font_scale 1.3'); await restart(); return await weTour(s, '-130') }
    finally { await sx('settings put system font_scale 1.0'); await restart() }
  });

  await step('dark-phone', async s => {
    try { await sx('cmd uimode night yes'); await sleep(2500); await shot(s); return await facts() }
    finally { await sx('cmd uimode night no'); await sleep(1500) }
  });

  await step('leave-and-return', async s => {
    await openStory(); await sx('input keyevent 3'); await sleep(4000); await launch(); await sleep(2500); await shot(s);
    const f = await facts(); if (!f.reader) throw new Error('The open story was gone after leaving the app and coming back.');
    await back(); return f;
  });

  /* 'share-in' stood here until 29 Dec 2026: a share is kept without opening CyPress since 27 Dec, which 'save-from-another-app' proves */
  await step('cold-start', async s => {
    await sx(`am force-stop ${PKG}`); await sleep(1000);
    const act = (await sx(`cmd package resolve-activity --brief ${PKG}`)).split('\n').pop().trim();
    const o = await sx(`am start -W -n ${act}`); const t = Date.now();
    await attach(); await page.waitForSelector('#grid .card', { timeout: 60000 }); const cards = Date.now() - t;
    await shot(s); return { androidStartMs: +(o.match(/TotalTime:\s*(\d+)/) || [])[1] || null, cardsAfterMs: cards };
  });

  /* ---- THE ANDROID PARTS (panel hood-3, 27 Dec 2026) -----------------------------------------------
     Widgets, notices, "Save to CyPress", the backup file and the spare page live outside the web page, so no nightly check ever
     touches them. These five run by themselves whenever a push changes the Android parts (device-test.yml, STEPS=android). */
  const ui = async () => { await sx('uiautomator dump /sdcard/u.xml').catch(() => ''); const x = await sx('cat /sdcard/u.xml').catch(() => '');
    return [...x.matchAll(/<node [^>]*>/g)].map(m => { const a = k => ((m[0].match(new RegExp(' ' + k + '="([^"]*)"')) || [])[1] || '').replace(/&amp;/g, '&').replace(/&#10;/g, ' '), b = a('bounds').match(/\d+/g) || [0, 0, 0, 0];
      return { t: a('text'), d: a('content-desc'), id: a('resource-id'), c: a('class'), x: (+b[0] + +b[2]) >> 1, y: (+b[1] + +b[3]) >> 1, w: b[2] - b[0], h: b[3] - b[1] } }) };
  const find = async (re, ms = 8000) => { for (const t = Date.now(); ;) { const l = await ui(), n = l.find(n => (re.test(n.t) || re.test(n.d)) && n.w > 0 && n.h > 0); if (n) return n; if (Date.now() - t > ms) return null; await sleep(700) } };
  const tap = async (re, ms) => { const n = await find(re, ms); if (!n) throw new Error('nothing on the screen says ' + re + '; it says: ' + (await ui()).map(x => x.t || x.d).filter(Boolean).slice(0, 14).join(' | ').slice(0, 260)); await sx(`input tap ${n.x} ${n.y}`); await sleep(1200); return n };
  const inApp = async () => { await launch(); await sleep(1500); if (!page || page.isClosed()) await attach(); await page.waitForSelector('#grid', { timeout: 60000 }) };
  const picksAndroid = ONLY.includes('android');

  /* Android ends the page's engine on purpose (release exam store-4): the app must stay, come back to the story, and not loop. The tool's connection dies with
     the engine and it cannot take a second one to the same process, so what follows is judged from outside: Android's log and the words on the screen. */
  await step('engine-dies', async s => {
    const gone = async () => ((await sx('logcat -d -s CyNative')).match(/page engine gone[^\n]*/g) || []), pid = async () => (await sx(`pidof ${PKG}`)).trim();
    const kill = async n => { const up = await pid(); const c = await page.context().newCDPSession(page); c.send('Page.crash').catch(() => {});
      for (const t = Date.now(); (await gone()).length < n;) { if (Date.now() - t > 30000) throw new Error('Android never said that engine ' + n + ' had ended'); await sleep(1000) }
      await sleep(9000); const now = await pid(); if (up !== now) throw new Error('the whole app ended with its page: ' + up + ' then ' + (now || 'nothing')) };
    await sx('logcat -c'); await sx(`am force-stop ${PKG}`); await launch(); await attach(); await page.waitForSelector('#grid .card', { timeout: 60000 }); await sleep(3000);
    /* the hidden browser reads a page with no line into the app (store-1) */
    /* one page at a time: while the app itself is using it the answer is 'busy' (30 Dec 2026) */ const got = await page.evaluate(async () => { for (let i = 0; ; i++) { try { return ((await CyN().browserFetch({ url: 'https://example.com/' })) || {}).text || '' } catch (e) { if (i > 14 || !/busy/.test(String(e && e.message))) throw e; await new Promise(r => setTimeout(r, 2000)) } } }); if (!/Example Domain/.test(got)) throw new Error('the hidden browser read nothing: ' + got.slice(0, 80));
    const was = await page.evaluate(() => { openReader(cur.find(a => a.link && !a.book)); return curA.title }); await sleep(5000); await shot(s, 'before');
    await kill(1); const key = was.replace(/[^A-Za-z ]+/g, ' ').trim().split(/ +/).filter(w => w.length > 3).slice(0, 3), says = async () => (await ui()).map(x => x.t || x.d).filter(Boolean).join(' | '), inStory = t => /\bListen\b/.test(t) && key.every(w => t.includes(w));
    let t = ''; for (const t0 = Date.now(); !inStory(t = await says());) { if (Date.now() - t0 > 40000) { await shot(s, 'notback'); throw new Error('the story did not come back; wanted ' + key + '; the screen says: ' + t.slice(0, 250)) } await sleep(1500) }
    await shot(s, 'back'); s.info = { log: await gone(), story: 'same' }; await restart(); /* the next step needs a page that answers */
    return s.info;
  }, picksAndroid);

  /* second exam, tough-3: with the app out of sight Android takes the whole of it away to make room; opened again, the reader is back in the story */
  await step('app-ended', async s => {
    await page.waitForSelector('#grid .card', { timeout: 60000 });
    const was = await page.evaluate(() => { openReader(cur.find(a => a.link && !a.book)); return curA.link }); await sleep(5000); await shot(s, 'before');
    await sx('input keyevent 3'); await sleep(4000); await sx('logcat -c'); const old = (await sx(`pidof ${PKG}`)).trim(); await sx(`am kill ${PKG}`); await sleep(2500);
    const mid = (await sx(`pidof ${PKG}`)).trim(); if (mid && mid === old) return s.info = { skipped: 'Android kept the app' };
    await launch(); await attach(); await page.waitForSelector('#rd.on', { timeout: 25000 }).catch(() => {}); await sleep(1500); const now = await page.evaluate(() => ({ on: $('#rd').classList.contains('on'), link: curA && curA.link })); now.log = (await sx('logcat -d -s CyNative')).split('\n').slice(-3).join(' | ').slice(0, 300); await shot(s, 'after');
    if (!now.on || now.link !== was) throw new Error('the story did not come back: ' + JSON.stringify({ was, now })); await restart(); return s.info = { story: 'same' };
  }, picksAndroid);

  await step('save-from-another-app', async s => {
    const url = 'https://www.bbc.co.uk/news/articles/cypress-device-test';
    await sx('input keyevent 3'); await sleep(1000);
    const am = await sx(`am start -n ${PKG}/com.cypress.reader.CySaveActivity -a android.intent.action.SEND -t text/plain --es android.intent.extra.TEXT ${url} 2>&1`);
    s.shots.push('note.png'); await dev.screenshot({ path: path.join(OUT, 'note.png') }); /* at once: the note stands for two seconds */
    s.info = { am: am.slice(0, 300), kept: false };
    for (let i = 0; i < 6 && !s.info.kept; i++) { s.info.kept = (await sx(`run-as ${PKG} cat shared_prefs/cy_extras.xml`)).includes('cypress-device-test'); if (!s.info.kept) await sleep(1000) }
    if (!s.info.kept) throw new Error('the link was not kept: ' + (await sx('logcat -d -t 400')).split('\n').filter(l => /CySave|cypress/i.test(l)).slice(-6).join(' | ').slice(0, 380)); const front = await sx('dumpsys activity activities | grep -m1 -E "topResumedActivity|mResumedActivity"');
    if (front.includes(PKG)) throw new Error('saving from another app opened CyPress instead of staying where the reader was');
    await inApp(); await page.waitForFunction(u => S.saved.some(a => a.link === u), url, { timeout: 20000 }).catch(() => async () => { throw new Error('the saved link never reached Saved: ' + JSON.stringify(await page.evaluate(async () => ({ hidden: document.hidden, can: nFeat('shsave'), left: await CyX().shareSaved(), saved: S.saved.length })))) });
    await page.evaluate(u => { S.saved = S.saved.filter(a => a.link !== u); save() }, url); return Object.assign(s.info, { arrived: true });
  }, picksAndroid);

  await step('notices', async s => {
    await inApp();
    const r = await page.evaluate(async () => { const x = CyX(), d = new Date(), h = d.getHours(), t = await x.alertsTest();
      /* whichever hour the test runs at, one of the two editions' notices is due now: the week's before midday, the evening's after */
      await x.bgConfigure({ feeds: S.feeds.slice(0, 3).map(f => ({ id: f.id, url: f.url, title: f.title })), alerts: { enabled: false }, pack: { enabled: false }, paper: { enabled: false }, widget: { enabled: false }, big: { enabled: false },
        digest: { enabled: true, when: 'evening', weekly: true, weekday: d.getDay(), morningHour: 0, eveningHour: Math.max(12, Math.min(19, h)), open: '', pics: true } });
      await x.bgRunNow(); return { hour: h, alert: t.shown } });
    if (!r.alert) throw new Error('the new-stories notice was not shown');
    const DGN = /android\.title=\S+ \((The Daily is ready|Your week in review is ready)\)/; /* a notice's own title, not the name of a channel */
    let all = ''; for (let i = 0; i < 24; i++) { all = await sx('dumpsys notification --noredact').catch(() => ''); if (DGN.test(all)) break; await sleep(5000) }
    await sx('cmd statusbar expand-notifications'); await sleep(3500); await shot(s, 'shade'); await sx('cmd statusbar collapse'); await page.evaluate(() => bgSync()).catch(() => {});
    if (!/CyPress alerts are working/.test(all)) throw new Error('Android does not list the new-stories notice');
    if (!DGN.test(all)) throw new Error('the notice for a new edition did not come within two minutes');
    return r;
  }, picksAndroid);

  await step('backup', async s => {
    await inApp();
    const n = await page.evaluate(() => { window.__bk = 'waiting'; makeBackup().then(o => window.__bk = o, e => window.__bk = String(e)); return S.feeds.length });
    /* the keyboard slides in and lifts the button: a tap sent to its old place misses it, so while the button still stands there, tap again */
    await tap(/^save$/i, 15000); for (let i = 0; i < 4 && await page.evaluate(() => window.__bk) === 'waiting'; i++) { const n = await find(/^save$/i, 1500); if (n) await sx(`input tap ${n.x} ${n.y}`); await sleep(1500) } await shot(s, 'saved');
    if (await page.evaluate(() => window.__bk) !== true) throw new Error('the backup was not written: ' + await page.evaluate(() => window.__bk));
    const f = (await sx('ls -t /sdcard/Download/ | grep -m1 CyPress-backup')).trim(); if (!f) throw new Error('no backup file in Downloads');
    const txt = (await sx(`cat "/sdcard/Download/${f}"`));
    await page.evaluate(t => { S.feeds = S.feeds.slice(0, 1); save(); bkRestore(new Blob([t])) }, txt); await sleep(1500); await shot(s, 'asks');
    /* the answer that puts the file in the place of what is here */
    await page.evaluate(() => { const b = [...document.querySelectorAll('dialog[open] button')].find(b => /replace|restore/i.test(b.textContent)); if (!b) throw new Error('no Replace button'); b.click() });
    await sleep(5000); if (page.isClosed()) await attach(); await page.waitForSelector('#grid .card', { timeout: 60000 });
    const m = await page.evaluate(() => S.feeds.length); await shot(s, 'back'); if (m !== n) throw new Error('the backup brought back ' + m + ' of ' + n + ' sites'); return { file: f, sites: m };
  }, picksAndroid);

  /* 2 Jan 2027: the app's program code is slimmed. These two lean on libraries that find their parts by name, which slimming can break without a word at build time */
  await step('natural-voice', async s => {
    await inApp(); await sx('cmd netpolicy set metered-network AndroidWifi false').catch(() => ''); await sx('logcat -c');
    let v = await page.evaluate(() => CyX().ttsNeural({ tier: 'compact' })); if (!v.need && !v.compact) throw new Error('this copy has no Natural voice');
    for (let i = 0; i < 60 && !v.ready; i++) { await sleep(5000); v = await page.evaluate(i => CyX().ttsNeural(i % 6 ? {} : { tier: 'compact' }), i) }
    const log = async () => (await sx('logcat -d -s CyNeural')).split('\n').filter(l => /CyNeural/.test(l)).map(l => l.replace(/^.*?CyNeural\s*(\(\s*\d+\))?:\s*/, ''));
    if (!v.ready) throw new Error('the voice did not download: ' + JSON.stringify(v) + ' ' + (await log()).join(' | '));
    await page.evaluate(() => CyX().ttsSpeak({ id: 'dt1', text: 'They read the record yesterday, and Anthea Quillfeather will record another.', rate: 1, pitch: 1, volume: 1, pause: 0, voice: 'neural:kokoro-en' }));
    let l = []; for (let i = 0; i < 24; i++) { await sleep(5000); l = await log(); if (l.some(x => /^clip 0|failed/.test(x))) break }
    const clip = l.find(x => /^clip 0/.test(x)) || '', made = +(clip.match(/for (\d+) ms of audio/) || [])[1] || 0;
    await page.evaluate(() => CyX().ttsNeural({ tier: 'phone' }));
    /* a missing word list or tagger only leaves a note in the log: the voice would go on, pronouncing worse */
    if (made < 1000 || l.some(x => /^(en-pos|g2p-en|misaki-het|cmu-extra|synthesis failed|play):?/.test(x))) throw new Error('the Natural voice did not work: ' + l.join(' | ')); return { log: l };
  }, picksAndroid);

  await step('translate', async s => {
    await inApp();
    const r = await page.evaluate(async () => { const x = CyTR(), texts = ['El gato duerme en la casa.']; return { lang: (await x.detect({ text: 'El gobierno anunció ayer nuevas medidas para la economía del país.' })).lang, out: (await x.translate({ src: 'es', tgt: 'en', texts })).texts } });
    if (r.lang !== 'es' || !/cat/i.test(r.out[0])) throw new Error('translation did not work: ' + JSON.stringify(r)); return r;
  }, picksAndroid);

  await step('widgets-placed', async s => {
    const placed = async () => { const d = await sx('dumpsys appwidget'), i = d.search(/^\s*Widgets:/m), j = d.search(/^\s*Hosts:/m); return [...new Set((i < 0 ? '' : d.slice(i, j > i ? j : undefined)).match(/com\.cypress\.reader\.Cy\w+/g) || [])] };
    const [W, H] = (await sx('wm size')).match(/\d+/g).slice(-2).map(Number), out = {};
    for (const [name, cls] of [['Top Story', 'CyWidgetProvider'], ['Headlines', 'CyWidgetListProvider'], ['Ticker', 'CyWidgetTickerProvider'], ['Continue listening', 'CyListenWidget'], ['The Daily', 'CyDailyWidget']]) {
      try {
        await sx('input keyevent 3'); await sleep(1200); await sx('input keyevent 3'); await sleep(800);
        /* the launcher adds a home page by itself when there is no room */
        /* the free cell beside the icons first, then other spots, then the next home page: a widget placed before may stand on any of them */
        let menu = null; for (const [x, y, next] of [[.1, .67], [.5, .5], [.1, .67, -1], [.5, .6, 1], [.5, .3], [.5, .6, 1], [.5, .3]]) {
          if (next) { await sx(`input swipe ${Math.round(W * (next > 0 ? .9 : .1))} ${H >> 1} ${Math.round(W * (next > 0 ? .1 : .9))} ${H >> 1} 200`); await sleep(1200) }
          const px = Math.round(W * x), py = Math.round(H * y); await sx(`input swipe ${px} ${py} ${px} ${py} 1300`); await sleep(900);
          if ((menu = await find(/^widgets$/i, 1200))) break; if (!next) { await sx('input keyevent 4'); await sleep(500) } }
        if (!menu) throw new Error('no free spot on the home screen'); await sx(`input tap ${menu.x} ${menu.y}`); await sleep(1200);
        await sleep(1500); await tap(/search/i); await sx('input text CyPress'); await sleep(2500); await sx('input keyevent 111'); await sleep(600);
        const RE = new RegExp('^CyPress ' + name + '(?!, CyPress)', 'i'); let w = await find(RE, 2500); /* the closed list names them all in one line */
        if (!w) { await tap(/^cypress( reader)?$/i); for (let k = 0; k < 6 && !(w = await find(RE, 1500)); k++) await sx(`input swipe ${W >> 1} ${Math.round(H * .8)} ${W >> 1} ${Math.round(H * .45)} 400`) }
        if (!w) throw new Error('not in the list of widgets');
        await sx(`input tap ${w.x} ${w.y}`); await sleep(1200);
        const ADD = /^(add|add widget|add to home screen)$/i; let add = await find(ADD, 2500); if (!add) { await sx(`input tap ${w.x} ${Math.max(200, w.y - 160)}`); add = await find(ADD, 2500) }
        if (add) await sx(`input tap ${add.x} ${add.y}`); else await sx(`input draganddrop ${w.x} ${w.y - 160} ${W >> 1} ${H >> 1} 2500`);
        await sleep(5000); out[name] = (await placed()).some(c => c.endsWith('.' + cls)); await shot(s, name.toLowerCase().replace(/ /g, '-'));
      } catch (e) { out[name] = String(e.message || e).slice(0, 300); await shot(s, name.toLowerCase().replace(/ /g, '-') + '-FAILED') }
    }
    await sx('input keyevent 3'); s.info = out; const bad = Object.entries(out).filter(([, v]) => v !== true); await inApp();
    if (bad.length) throw new Error('not placed: ' + bad.map(([k, v]) => k + (v ? ' (' + v + ')' : '')).join('; ')); return out;
  }, picksAndroid);

  await step('spare', async s => {
    await inApp(); const b = await page.evaluate(() => window.__CYB || ''); if (!b) throw new Error('this copy was built without a spare page');
    /* the same app with a fault in its first line (device-test.yml builds it): two starts end in the fault, the third opens the last release's page */
    if (!fs.existsSync('cypress-broken.apk')) throw new Error('the broken copy was not built');
    const install = f => require('child_process').execFileSync('adb', ['install', '-r', f], { timeout: 180000, stdio: 'ignore' }), seen = [];
    try {
      install('cypress-broken.apk');
      for (let i = 1; i <= 3; i++) { await sx(`am force-stop ${PKG}`); await sleep(1000); await launch(); await attach(); await sleep(6000); seen.push(await page.evaluate(() => location.pathname + (document.getElementById('cyfail') ? ' (says it could not start)' : ''))); if (i !== 2) await shot(s, 'start' + i) }
      s.info = { starts: seen }; if (!/last\.html/.test(seen[2])) throw new Error('after two broken starts the spare did not open: ' + seen.join(', '));
      await page.waitForSelector('#grid .card', { timeout: 60000 }); s.info.sites = await page.evaluate(() => S.feeds.length); s.info.version = await page.evaluate(() => APP_LABEL); await shot(s, 'spare');
      if (!s.info.sites) throw new Error('the spare opened without the reader\u2019s sites');
    } finally { install('cypress-test.apk'); await launch(); await attach(); await page.evaluate(() => localStorage.removeItem('cy-boot')); await sleep(7000); /* stopped sooner, the phone had not yet written it down and the next steps ran on the spare page (2 Jan 2027) */ await restart(); if (/last\.html/.test(await page.evaluate(() => location.pathname))) note('still on the spare page after the spare step') }
    return s.info;
  }, picksAndroid);

  /* runs 17-20: the emulator itself stops (no message, no memory shortage) around the 2nd or 3rd change of screen size. So the two steps that change it run last: when it stops, only they are lost */
  await step('sizes', async s => {
    const out = {};
    try {
      for (const [name, w, h, d] of [['foldcover', 904, 1984, 352], ['foldopen', 884, 1104, 160]]) {
        await sx(`wm size ${w}x${h}`); await sx(`wm density ${d}`); await sleep(3500);
        await page.evaluate(() => scrollTo(0, 0)); await shot(s, name); out[name] = await storyTour({ name: s.name + '-' + name, shots: s.shots }, 2, 2); out[name + '2'] = await storyTour({ name: s.name + '-' + name + '-b', shots: s.shots }, 2, 3);
      }
      await sx('settings put system accelerometer_rotation 0'); await sx('settings put system user_rotation 1'); await sleep(3500);
      await shot(s, 'sideways'); out.sideways = await storyTour({ name: s.name + '-sideways', shots: s.shots }, 2);
    } finally { await sx('settings put system user_rotation 0'); await sx('wm size reset'); await sx('wm density reset'); await sleep(9000) }
    return out;
  });

  /* the open Fold, story by story: which cover each one opens with, and how long the main thread stops on its first two turns (run 8: the first turn from a whole-screen picture cover hung the app) */
  await step('covers', async s => {
    const out = [], seen = {}; s.info = out; /* kept even when a turn kills the step */
    try {
      /* runs 10 and 11: the emulator itself died at the Fold's real 1768x2208 (software drawing). Half the pixels each way at half the density gives the app the very same page size (884x1104), a quarter of the drawing work */
      /* runs 17-19: alone this step survives, after the other steps the emulator dies in it: start the app afresh so it begins with empty memory */
      await restart();
      /* run 29: the emulator's log stopped inside the resize itself, before any story: nosize leaves the screen alone */ if (!COVERFIX.includes('nosize')) { await sx('wm size 884x1104'); await sx('wm density 160'); await sleep(3500) } await page.evaluate(() => scrollTo(0, 0));
      /* run 12: three stories turned with the curl, then the emulator died again. So: a feed with large pictures (whole-screen covers need 1600px+), its first five stories turned flat first (curl off), then the same five with the curl. If only the curl half kills the emulator, the strip copies are the heavy part */
      /* run 23: this step ran in the Halcyon theme (an earlier step's restart brought back a stored theme), so no story opened with a whole-screen or sliding cover: those belong to Dynamic */ /* theme:halcyon is the control: the same stories outside Dynamic */ await page.evaluate(t => { S.theme = t; applyTheme(); render() }, (COVERFIX.find(x => x.startsWith('theme:')) || 'theme:dynamic').slice(6)); await sleep(1500); s.coverfix = COVERFIX; await page.evaluate(fx => { { const rl = fx.find(x => x.startsWith('rl:')); if (rl) { S.rl = rl.slice(3); render() } } if (fx.includes('nodynx')) { S.dynx = false; applyTheme(); render() } /* runs 28, 30, 33 all died inside one story (2000x1390 cover): nohero leaves its pictures undrawn */ if (fx.includes('nohero')) { const st = document.createElement('style'); st.textContent = '#rd img{display:none!important}'; document.head.append(st) } if (fx.includes('nowc')) { const st = document.createElement('style'); st.textContent = '#rd .cols img.hero{will-change:auto!important}'; document.head.append(st) } if (fx.includes('nosync')) new MutationObserver(() => document.querySelectorAll('#rd img.hero[decoding=sync]').forEach(i => { i.decoding = 'async' })).observe(document.getElementById('rd'), { childList: true, subtree: true }) }, COVERFIX);
      s.feedPicked = await page.evaluate(() => { const f = S.feeds.find(f => /verge/i.test(JSON.stringify(f))); if (!f) return null; S.sel = 's:' + f.id; render(); scrollTo(0, 0); return f.id }); await sleep(2500);
      /* runs 28-31: Dynamic dies at a different point each time, Halcyon survives. stages: the list alone first, 45 s with the Dynamic look off, then 45 s with it on, scrolling so the tint changes; the last mark in the report says how far it got */
      if (COVERFIX.includes('stages')) { for (const on of [false, true]) { await page.evaluate(v => { S.dynx = v; applyTheme(); render() }, on); for (let k = 0; k < 9; k++) { await page.evaluate(k => scrollTo(0, (k % 3) * 1500), k); await sleep(5000) } out.push({ stage: 'list 45 s, Dynamic look ' + (on ? 'on' : 'off') }) } await page.evaluate(() => scrollTo(0, 0)); await sleep(1000) }
      for (let n = 0; n < 10; n++) { const i = n % 5, curl = n >= 5; await page.evaluate(c => { S.curl = c }, curl);
        try { await openStory(i) } catch (e) { out.push({ i, err: String(e.message).split('\n')[0].slice(0, 120) }); if (await page.evaluate(() => !!document.querySelector('#rd.on')).catch(() => false)) await back(); continue }
        const m = await page.evaluate(() => { const h = document.querySelector('.cols>.hsf'), im = h && h.querySelector('img.hero'), t = document.querySelector('.cols .tt'); window.__lt = []; return { m: h ? h.dataset.m : '', pic: im ? im.naturalWidth + 'x' + im.naturalHeight : '', title: t ? t.textContent.slice(0, 50) : '' } });
        const o = { i, curl, ...m, turns: [] }, first = !seen[m.m + curl]; seen[m.m + curl] = 1; out.push(o);
        for (let k = 1; k <= 2; k++) {
          await swipe(.85, .5, .15, .5);
          const r = await Promise.race([page.evaluate(() => { const l = (window.__lt || []).slice(); window.__lt = []; return { pg: typeof R !== 'undefined' ? R.pg : null, stalls: l.filter(d => d >= 100), turn: typeof curlLog !== 'undefined' ? curlLog[curlLog.length - 1] : '' } }), sleep(20000).then(() => ({ hung: true }))]);
          o.turns.push(r); if (first || r.hung || /cov/.test(m.m)) await shot(s, (m.m || 'plain') + '-' + i + (curl ? '-curl' : '-flat') + '-turn' + k); if (r.hung) break;
        }
        await back();
      }
    } finally { await sx('wm size reset'); await sx('wm density reset'); await sleep(3000) }
    return out;
  });

  /* the home-screen widgets, drawn by the app itself (widgetProbe) in three themes: Halcyon keeps the widgets' own look */
  /* 1.377 report from David's Fold: a playing podcast episode has no notification. Plays a one-minute silent episode and records what Android itself shows: the notification, the media session, who holds the sound (audio focus), and whether the episode is still running after a few seconds and after Home */
  await step('podcast', async s => {
    const sys = async () => ({ notif: await sx(`dumpsys notification --noredact | grep -A6 "pkg=${PKG}" | head -40`).catch(e => 'ERR ' + e), session: await sx(`dumpsys media_session | grep -B2 -A14 "${PKG}" | head -70`).catch(e => 'ERR ' + e), focus: await sx(`dumpsys audio | grep -A12 "Audio Focus stack" | head -24`).catch(e => 'ERR ' + e), service: await sx(`dumpsys activity services ${PKG} | grep -c CyMediaService`).catch(e => 'ERR ' + e), perm: await sx(`dumpsys package ${PKG} | grep -m2 "POST_NOTIFICATIONS"`).catch(e => 'ERR ' + e) });
    const st = () => page.evaluate(() => ({ paused: EPA ? EPA.paused : null, t: EPA ? Math.round(EPA.currentTime * 10) / 10 : null, eps: typeof EPS === 'string' ? EPS : null, on: typeof epOn === 'function' ? epOn() : null, media: (() => { try { return { feat: nFeat('media'), start: !!(CyX() && CyX().mediaStart), update: !!(CyX() && CyX().mediaUpdate), mperm: S.mperm || 0, native: NATIVE } } catch (e) { return String(e) } })(), log: window.__ml || [] }));
    await page.evaluate(async () => {
      document.querySelectorAll('dialog[open]').forEach(d => d.close()); if (document.querySelector('#rd.on')) closeRd();
      const sr = 8000, n = sr * 60, ab = new ArrayBuffer(44 + n), v = new DataView(ab), ws = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)) }; ws(0, 'RIFF'); v.setUint32(4, 36 + n, true); ws(8, 'WAVE'); ws(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); ws(36, 'data'); v.setUint32(40, n, true); for (let i = 0; i < n; i++) v.setUint8(44 + i, 128 + Math.round(20 * Math.sin(i / 6)));
      const url = URL.createObjectURL(new Blob([ab], { type: 'audio/wav' }));
      const f = S.feeds[0]; const a = { feedId: f.id, title: 'Device test episode', link: 'https://device.test/ep/1', date: Date.now(), summary: 'An episode.', img: '', audio: url, dur: '1 min', html: '<p>' + 'Show notes. '.repeat(40) + '</p>' }; (items[f.id] = items[f.id] || []).unshift(a);
      /* record every call the page makes to the phone's media notification */
      window.__ml = []; try { const x = CyX(); for (const k of ['mediaStart', 'mediaUpdate', 'mediaStop']) { const o = x[k]; if (typeof o === 'function') x[k] = function (m) { window.__ml.push(k + ' ' + JSON.stringify({ playing: m && m.playing }) + ' @' + Math.round(performance.now()) + (m && m.playing === false || k === 'mediaStop' ? ' paused=' + (window.EPA ? EPA.paused : '?') + ' eps=' + (typeof EPS === 'string' ? EPS : '?') + ' via ' + (new Error().stack || '').split('\n').slice(2, 6).map(x => x.trim().replace(/\(?https?:\/\/[^ )]*\/([^\/ )]*)\)?/, '$1').replace(/^at /, '')).join(' < ').slice(0, 260) : '')); let r; try { r = o.apply(this, arguments) } catch (e) { window.__ml.push(k + ' THREW ' + e); throw e } if (r && r.catch) r.catch(e => window.__ml.push(k + ' REJECTED ' + (e && e.message || e))); return r } } } catch (e) { window.__ml.push('wrap failed ' + e) }
      try { CyX().addListener('mediaAction', r => window.__ml.push('FROM ANDROID ' + (r && r.action) + ' @' + Math.round(performance.now()))) } catch (e) {}
      await openReader(a);
      try { epInit(); for (const ev of ['play', 'pause', 'playing', 'waiting', 'error', 'ended']) EPA.addEventListener(ev, () => window.__ml.push('audio ' + ev + ' @' + Math.round(performance.now()))) } catch (e) { window.__ml.push('no epInit ' + e) }
    });
    await sleep(5000); await page.evaluate(() => document.querySelectorAll('[data-tipx]').forEach(b => b.click())).catch(() => {});
    await page.locator('#rd .cols .aud [data-ap="play"]').first().click({ timeout: 15000 });
    await sleep(6000); await shot(s, 'playing'); const a1 = await st(), s1 = await sys();
    note({ podcastAfter6s: a1.log, state: (s1.session.match(/state=\w+/) || [''])[0] });
    await sx('cmd statusbar expand-notifications'); await shot(s, 'shade'); await sx('cmd statusbar collapse');
    await sleep(6000); const a2 = await st().catch(e => ({ log: ['st failed ' + e] }));
    /* opening another story while the episode plays must not take the notification away */
    await page.evaluate(async () => { closeRd(); await new Promise(r => setTimeout(r, 800)); const o = cur.find(x => !x.audio); if (o) await openReader(o) }).catch(e => note({ otherStoryFailed: String(e).slice(0, 200) })); await sleep(4000); const a2b = await st().catch(e => ({ log: ['st failed ' + e] })), s2b = await sys();
    await sx('input keyevent 3'); await sleep(8000); const a3 = await st().catch(e => String(e)), s3 = await sys();
    await sx('cmd statusbar expand-notifications'); await shot(s, 'shade-home'); await sx('cmd statusbar collapse');
    await launch(); await sleep(2500); const a4 = await st().catch(e => String(e));
    await page.evaluate(() => { try { EPA.pause() } catch (e) {} try { closeRd() } catch (e) {} }).catch(() => {});
    note({ podcastCalls: a4.log || a2b.log });
    const playingIn = y => /state=PLAYING/.test(y.session || '');
    if (!playingIn(s1) || !playingIn(s2b) || !playingIn(s3)) throw new Error('Android does not show the episode as playing: after 6 s ' + playingIn(s1) + ', with another story open ' + playingIn(s2b) + ', at Home ' + playingIn(s3) + ' | calls: ' + (a2b.log || []).join(' ; ').slice(0, 300));
    return { after6s: a1, after12s: a2, otherStory: a2b, home8s: a3, back: a4, sys6s: s1, sysOther: s2b, sysHome: s3 };
  });

  await step('widgets', async s => {
    const out = {};
    /* each theme by day; then by night with a story that never has a photo, so the sun in its place is seen too (2 Jan 2027: a repair to it could only be read, not seen) */
    for (const t of ['halcyon', 'press', 'rosewood', 'eink', 'dynamic', 'halcyon-night', 'press-night', 'rosewood-night', 'eink-night']) {
      const r = await page.evaluate(async key => { const t = key.split('-')[0], night = key !== t; S.theme = t; applyTheme(); await new Promise(r => setTimeout(r, 600)); const x = CyX(), top = widgetList(), th = widgetTheme(), br = widgetBreaking(); /* show each new sign once: a saved lead, a new-story dot, a Breaking label */ if (top[0]) top[0].sv = true; if (top[1]) top[1].nw = true; if (br[0]) Object.assign(br[0], { brk: true, n: 4 }); if (night && br[0]) { br.unshift({ ...br[0], title: 'A story without a photo, to show the sun in its place', img: '', link: 'https://example.com/no-photo', brk: false, n: 0 }) } await x.widgetUpdate({ headlines: top, breaking: br, edition: 'Morning edition', theme: th, daily: widgetDaily() }); return { n: top.length, pics: top.filter(a => a.img).length, theme: th, shown: document.documentElement.dataset.theme, p: await x.widgetProbe({ night }) } }, t);
      out[t] = { stories: r.n, withPicture: r.pics, colors: r.theme, shown: r.shown, errors: {} };
      for (const [k, v] of Object.entries(r.p || {})) {
        if (/_error$/.test(k)) { out[t].errors[k] = v; continue }
        const f = String(++n).padStart(2, '0') + '-widgets-' + t + '-' + k + '.jpg'; fs.writeFileSync(path.join(OUT, f), Buffer.from(v, 'base64')); s.shots.push(f);
      }
      if (Object.keys(out[t].errors).length) throw new Error('widget could not be drawn: ' + JSON.stringify(out[t].errors).slice(0, 300));
    }
    await page.evaluate(() => { S.theme = 'halcyon'; applyTheme() });
    return out;
  });

  /* ---- The World Edition (issues 38, 39) ----------------------------------------------------------
     The edition is a magazine inside the app: a cover you swipe, a contents you tap, section pages, and
     stories that open as pages of the edition itself. The phone saw stubs where a desk saw bodies, and the
     cloud cannot reach a single publisher, so this is the only place the real fetch path can be watched. */
  /* run 59: a real tap cannot reach the drawer - on a phone it is off-canvas, so Playwright waits for a
     visible target and times out. The entry goes through the app's own handler all the same (a DOM click
     on the drawer row), and only falls back to setting the view if the row is not there at all. */
  const weOpen = async () => {
    let how = 'drawer-click';
    /* WELITE=1: the edition without its cover art or photographs. Run 61's render thread segfaulted on the
       emulator's software renderer right after the cover, so a lite pass separates a paint crash from a code fault. */
    if (process.env.WELITE) { how = 'lite+drawer-click'; await page.evaluate(() => { WE.lite = true; document.documentElement.classList.add('welite'); try { localStorage.setItem('welite', '1') } catch (e) {} }).catch(() => {}) }
    const did = await page.evaluate(() => { const n = document.querySelector('.nav[data-sel="we"]'); if (!n) return false; n.click(); return true });
    if (!did) { how = 'state'; await page.evaluate(() => { S.sel = 'we'; render() }) }
    try { await page.waitForSelector('.we-sc', { timeout: 40000 }) }
    catch (e) { how += '+state'; await page.evaluate(() => { S.sel = 'we'; render() }); await page.waitForSelector('.we-sc', { timeout: 40000 }) }
    await sleep(2500); return how;
  };
  /* why a story did not arrive: the app keeps its own line per try (route, time, what came back) */
  const weWatch = () => page.evaluate(() => { if (window.__weW) return; const w = window.__weW = { flips: 0 };
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('we-tn')) w.flips++ }))).observe(document.body, { childList: true, subtree: true }) }).catch(() => {});
  const weDiag = () => page.evaluate(() => ({ log: (WE.lg || []).slice(-40), tries: WE.try || {}, flips: (window.__weW || {}).flips,
    stored: WE.cur.filter(a => acHas(a.link)).length, slow: WE.slow ? WE.slow.size : 0, on: !!WE.on, online: navigator.onLine,
    conn: (navigator.connection || {}).type || '', save: !!(navigator.connection || {}).saveData, dp: typeof dpOk === 'function' ? dpOk(1) : null })).catch(e => ({ err: String(e.message).slice(0, 80) }));
  /* the ready line is the whole of item 1: watched on the real device, on the real network */
  const weReady = async (s, limit = 150) => {
    const series = []; let green = false;
    for (let t = 0; t <= limit; t += 10) {
      const r = await page.evaluate(() => { const e = document.querySelector('.we-rdy'); return { t: e ? e.textContent : '', g: !!(e && e.classList.contains('we-all')) } });
      series.push(t + 's ' + r.t); if (r.g) { green = true; break }
      /* run 61 died mid-wait and took the log with it: each poll leaves what it knows on the step itself,
         so a crash still reports how far the fetches got and why */
      s.live = { series: series.slice(), diag: await weDiag() };
      await sleep(10000);
    }
    await shot(s, green ? 'ready' : 'NOT-READY');
    return { green, series, diag: await weDiag() };
  };
  const weLeave = async () => { await page.evaluate(() => { if (typeof weExit === 'function' && S.sel === 'we') weExit() }).catch(() => {}); await sleep(1500) };
  const weFacts = () => page.evaluate(() => {
    const sc = document.querySelector('.we-sc'); if (!sc) return { err: 'no edition' };
    const two = sc.clientWidth >= 600, pw = sc.clientWidth / (two ? 2 : 1), i = Math.round(sc.scrollLeft / pw);
    const rdy = document.querySelector('.we-rdy'), pg = sc.children[i], nx = sc.children[i + 1], sp = document.querySelector('.we-sp');
    const lab = x => x ? (x.getAttribute('aria-label') || '') : null, fo = x => x && x.querySelector('.we-fo') ? x.querySelector('.we-fo').getAttribute('data-n') : null;
    return { w: innerWidth, two, pages: sc.children.length, base: WE.base, i, pw: Math.round(pw * 10) / 10,
      off: Math.round((sc.scrollLeft - i * pw) * 10) / 10, label: sc.getAttribute('aria-label') || '',
      left: lab(pg), right: two ? lab(nx) : null, folio: fo(pg), folioRight: two ? fo(nx) : null,
      ready: rdy ? rdy.textContent : '', green: !!(rdy && rdy.classList.contains('we-all')),
      photos: document.querySelectorAll('.we-fg.we-ok').length, figures: document.querySelectorAll('.we-fg').length,
      story: sp ? { /* the whole story, not its first page: an opener that is all headline and picture has its body on the facing page (run of 13 Dec failed on exactly that, with the story plainly readable in the shot) */ paras: document.querySelectorAll('.we-sp .we-bd > *').length, text: (sp.querySelector('.we-bd') || {}).textContent ? [...document.querySelectorAll('.we-sp .we-bd')].map(x => x.textContent).join(' ').replace(/\s+/g, ' ').trim().slice(0, 90) : '',
        by: (sp.querySelector('.we-by') || {}).textContent || '', deck: !!sp.querySelector('.we-ss'), quote: !!sp.querySelector('.we-pq2'), drop: !!sp.querySelector('.we-dc') } : null };
  });
  /* a story opens by a real tap on its headline; the wait is for the body, not for the page */
  const weRead1 = async (ms = 45000) => {
    await page.evaluate(() => { const a = document.querySelector('.we-pg.we-op .we-ld a[data-we]') || document.querySelector('.we-pg .we-st a[data-we]'); if (a) a.click() });
    await page.waitForFunction(() => { const b = document.querySelector('.we-sp .we-bd'); return b && !/Opening the story/.test(b.textContent) }, null, { timeout: ms }).catch(() => {});
    await sleep(1200);
  };

  await step('world', async s => {
    const how = await weOpen(); await weWatch(); await shot(s, 'cover'); const cover = await weFacts();
    const ready = await weReady(s);
    await swipe(.85, .5, .15, .5); await shot(s, 'contents'); const contents = await weFacts();
    const jumped = await page.evaluate(() => { const b = [...document.querySelectorAll('.we-toc .we-tl button')].find(x => /tech/i.test(x.textContent)); if (!b) return false; b.click(); return true });
    await sleep(2500); await shot(s, 'section'); const section = await weFacts();
    await weRead1(); await shot(s, 'story'); const story = await weFacts();
    for (let i = 1; i <= 2; i++) { await swipe(.85, .5, .15, .5); await shot(s, 'turn' + i) }
    const turned = await weFacts();
    /* two quick swipes in a row: the second used to be dropped, so only one page turned */
    const b4 = await weFacts(); await swipe(.85, .5, .15, .5, 120); await sleep(120); await swipe(.85, .5, .15, .5, 120); await sleep(3000);
    const rapid = await weFacts(); await shot(s, 'rapid');
    await sx('input keyevent 4'); await sleep(2000); await shot(s, 'back');
    const diag = await weDiag();
    const out = { how, jumped, ready, cover, contents, section, story, turned, diag,
      rapid: { from: b4.i, to: rapid.i, moved: rapid.i - b4.i }, after: await weFacts() };
    await weLeave();
    const why = JSON.stringify((diag.log || []).slice(0, 6));
    if (!ready.green) throw new Error('the ready line never went green in ' + ready.series.length * 10 + 's (' + ready.series.slice(-1) + '). Tries: ' + why);
    if (story.story && story.story.paras < 2) throw new Error('the story opened with no body on the device. Tries: ' + why);
    /* the curl is drawn by the phone itself now, not as a `.we-tn` element in the page (that name is the tinted cover): the 'curl' step photographs it. Here the question is only whether the swipes turned pages. */
    if (!(turned.i > cover.i)) throw new Error('the swipes turned no page (from ' + cover.i + ' to ' + turned.i + ')');
    if (rapid.i - b4.i < (b4.two ? 4 : 2)) throw new Error('two quick swipes moved ' + (rapid.i - b4.i) + ' page(s), not two');
    return out;
  });

  /* Issue 39: returning from a story landed on a mismatched spread at 1919 px but never at 1280. 1919 is odd,
     so each page of a spread is 959.5 px wide: this checks the landing is exact at odd and even widths.
     MJ's three: Microsoft from Tech, the rebel story from Around the world, the turkey story from Sport. */
  await step('we-widths', async s => {
    const out = {}; let bad = 0;
    try {
      for (const w of [1280, 1365, 1919, 1921]) {
        await sx(`wm size ${w}x998`); await sx('wm density 160'); await sleep(4000);
        if (!page || page.isClosed()) await restart();
        await weOpen();
        for (const sec of ['Tech', 'World', 'Sport']) {
          const went = await page.evaluate(n => { const sc = document.querySelector('.we-sc');
            const k = [...sc.children].findIndex(x => (x.getAttribute('aria-label') || '') === n); if (k < 0) return null; WE.go(k, 1); return k }, sec);
          const key = w + '-' + sec;
          if (went == null) { out[key] = 'no section page'; continue }
          await sleep(2200); const before = await weFacts();
          await weRead1(25000);
          await sx('input keyevent 4'); await sleep(2500);
          if (await page.evaluate(() => !!document.querySelector('.we-sp'))) { await page.evaluate(() => weRdClose()).catch(() => {}); await sleep(1800) }
          const after = await weFacts();
          const okLanding = Math.abs(after.off) <= 1, okPair = !after.two || after.i % 2 === 0, okSame = after.i === before.i;
          out[key] = { before: before.i, after: after.i, off: after.off, pw: after.pw, left: after.left, right: after.right, okLanding, okPair, okSame };
          if (!(okLanding && okPair && okSame)) { bad++; await shot(s, key + '-MISMATCH'); note({ spreadMismatch: { width: w, from: sec, before, after } }) }
        }
        await shot(s, 'w' + w); await weLeave();
      }
    } finally { await sx('wm size reset'); await sx('wm density reset'); await sleep(3000); if (!page || page.isClosed()) await restart().catch(() => {}) }
    if (bad) throw new Error(bad + ' return(s) landed on the wrong spread');
    return out;
  });

  R.crashes = (await sx('logcat -d -b crash -t 300').catch(() => '')).split('\n').filter(l => /cypress|FATAL|AndroidRuntime/i.test(l)).slice(0, 40);
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(R, null, 1));
  const bad = R.steps.filter(s => !s.ok).length;
  console.log(bad ? 'FAILED ' + bad + ' of ' + R.steps.length : 'all ' + R.steps.length + ' steps ok');
  await dev.close(); process.exit(bad || R.crashes.length ? 1 : 0);
})().catch(e => { console.error('FAIL device run: ' + (e && e.stack || e)); process.exit(1) });
