// Search keeps the keyboard (David's Fold, 26 Dec 2026): while the keyboard comes up Android can make the page too short for a moment and then
// right again; the search box took that for the keyboard closing and let go of it. It must let go only when the full height is back.
const { APP } = require('./env'), { mock, PW } = require('./mock'), { chromium } = require(PW);
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
(async () => {
  const b = await chromium.launch();
  await Promise.all([[884, 982, 330], [982, 884, 330], [412, 915, 330]].map(async ([w, h, k]) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true })).newPage(); const n = w + 'x' + h + ': ';
    await mock(p, { n: 2 }); await p.goto('file://' + APP); await p.waitForTimeout(1500);
    await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.sel = 'today'; render(); openSearch(true); document.querySelector('#q').blur(); });
    await p.waitForTimeout(400); await p.tap('#q');
    const size = async y => { await p.setViewportSize({ width: w, height: y }); await p.waitForTimeout(60); }, held = () => p.evaluate(() => document.activeElement.id === 'q');
    for (const f of [.6, 1.9, 1]) await size(Math.round(h - k * f)); await p.waitForTimeout(900);
    ok(await held(), n + 'the keyboard overshoots on its way up and the box keeps it');
    await p.keyboard.type('har'); ok(await p.evaluate(() => document.querySelector('#q').value === 'har'), n + 'what you type arrives');
    await size(h - k - 60); await size(h - k); await p.waitForTimeout(900); ok(await held(), n + 'a taller key row coming and going changes nothing');
    await size(h); await p.waitForTimeout(900); ok(!(await held()), n + 'the keyboard closed: the box lets go');
  }));
  await b.close(); console.log(bad ? bad + ' failed' : 'all good'); process.exit(bad ? 1 : 0);
})();
