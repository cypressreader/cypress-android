/* EVERY LINE ON THE COVER IS LEGIBLE OVER ANY PHOTOGRAPH (David, 1 Dec 2026: "make sure the text will
 * always be legible", on the full-bleed cover he picked).
 *
 * The cover lays its type over the picture, so a fixed darkening cannot promise anything: it is set against
 * an average photograph and the next one is a snowfield, a white building or a bright sky. This drives the
 * WORST CASE - a pure white photograph - and then measures the real pixels behind every line, rather than
 * trusting the gradient to be enough.
 *
 * It reads what is actually rendered: the glyphs are made transparent (NOT hidden - `visibility:hidden`
 * also removes an element's own background, which on the first run reported the caption and the Contents
 * link as failing because it had hidden the very panels put there to carry them), the page is photographed,
 * and each line's own colour is compared with the average of what sits behind it.
 *
 *   node tests/we_cover_legible.js
 */
const zlib = require('zlib');
const { openApp } = require('../scripts/edition/app');

/* Playwright hands back an 8-bit RGBA PNG; undo the per-row filters and read it. No dependencies, so this
   runs the same here and on the build machine. */
function pngPixels(buf) {
  let p = 8, w = 0, h = 0, bpp = 4; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8);
    if (type === 'IHDR') { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12);
      const depth = buf[p + 16], colour = buf[p + 17];
      bpp = colour === 2 ? 3 : colour === 6 ? 4 : 0;   /* RGB or RGBA; anything else is not worth guessing at */
      if (depth !== 8 || !bpp || buf[p + 20] !== 0) throw new Error('unexpected PNG format: depth ' + depth + ', colour type ' + colour) }
    else if (type === 'IDAT') idat.push(buf.subarray(p + 8, p + 8 + len));
    else if (type === 'IEND') break;
    p += len + 12;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat)), out = Buffer.alloc(w * h * bpp), stride = w * bpp;
  for (let y = 0, q = 0; y < h; y++) {
    const f = raw[q++], row = y * stride, prev = row - stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[row + x - bpp] : 0, b = y ? out[prev + x] : 0, c = (x >= bpp && y) ? out[prev + x - bpp] : 0;
      let v = raw[q + x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c) }
      out[row + x] = v & 255;
    }
    q += stride;
  }
  return { w, h, out, bpp };
}
/* a plain white PNG, made here: a white SVG prints, but the browser does not paint it onto the canvas the melt
   blurs, so the wash under the phone's story rows went unmeasured (12 Dec 2026, caught by weakening it on purpose) */
function whitePng(w, h) {
  const crc = b => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)) } return ~c >>> 0 };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]) };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  const row = Buffer.alloc(1 + w * 3, 255); row[0] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(Buffer.concat(Array(h).fill(row)))), chunk('IEND', Buffer.alloc(0))]);
}
const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4) };
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);

(async () => {
  let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m) };
  /* TWO COVERS: the Fold's spread, and the phone's (12 Dec 2026, 1.493: the phone photo now runs edge to edge
     behind the masthead and melts into a blurred wash, so its type sits on the picture too). */
  for (const phone of [false, true]) {
  const where = phone ? 'phone: ' : 'Fold: ', CV = phone ? '.we-cv.we-np' : '.we-cv.we-csp';
  const app = await openApp({ viewport: phone ? { width: 412, height: 915 } : { width: 859, height: 847 }, wake: false });
  const p = app.page;
  /* the phone's melt is drawn FROM the photograph (the blurred wash is the picture itself), so painting a frame
     white would not reach it: every outside picture is served as a white one instead, and the check below
     refuses to pass when none was printed */
  if (phone) await p.route(u => !/^(127\.0\.0\.1|localhost)$/.test(u.hostname), r => r.request().resourceType() === 'image'
    ? r.fulfill({ status: 200, contentType: 'image/png', body: whitePng(1600, 1100) }) : r.fallback());
  try {
    await p.waitForTimeout(1200);
    await p.click('text=Get started', { timeout: 1500 }).catch(() => {});
    await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); S.sel = 'we'; render() });
    await p.waitForSelector('.we-sc .we-pg', { timeout: 30000 });
    await p.waitForTimeout(3000);

    /* THE WORST GROUND CREAM TYPE CAN BE ASKED TO SIT ON. Serving a white image instead was the first
       attempt and it proved nothing: the stand-in failed to load, the app removed the figure as it is meant
       to, and the test then measured the plain cover colour and passed with no scrim at all. Painting the
       picture's own frame white cannot fail that way - it is the picture area, white, with the real
       gradient over it. */
    /* THE DAY'S ISSUE DOES NOT ALWAYS HAVE THIS KIND OF COVER (2 Dec 2026: the issue that arrived that morning led on a drawing, this check threw 'proves
       nothing', and a phone build that had not touched the cover was refused). The check is about the full-bleed photograph, so when the issue on screen has
       none it is GIVEN one - the cover's own story, a stand-in photograph the app will print - and the real cover code lays it out. */
    if (phone) {
      /* 16 Dec 2026: the stand-in is the size of the white picture actually served (1600x1100) - declared under 900px tall the app rightly frames it (.we-sq) and this threw 'proves nothing' on issue No. 22 */
      /* 12 Dec 2026: the issue in the checkout opened on a drawn cover, so the phone had no photograph to melt and this threw 'proves nothing' -
         given a stand-in photograph the same way as the Fold below (every outside picture is already served white) */
      if (!(await p.evaluate(() => { const f = document.querySelector('.we-cv .we-cf img'); return !!(f && f.naturalWidth && document.querySelector('.we-cv.we-np:not(.we-sq)')) }))) {/* nor a photograph too small to fill the page, which is framed (No. 28) */
        await p.evaluate(() => { const e = weEd(WE.d);
          e.cover = Object.assign({}, e.cover, { photo: { url: 'https://cover.test/c.png', credit: 'A stand-in for the check', w: 1600, h: 1100, clear: WE_CLEAR.slice(), people: false }, frame: 0, draw: null, art: null, mood: 'ordinary' });
          WE.cvl = null; WE.sig = ''; render() });
        await p.waitForFunction(() => { const f = document.querySelector('.we-cv .we-cf img'); return f && f.naturalWidth }, null, { timeout: 15000 }).catch(() => {});
        await p.waitForTimeout(1500);
      }
      /* the subject placed high, where the melt always finds room (a low one can fall back to the framed cover, which proves nothing here) */
      const n = await p.evaluate(() => { const f = document.querySelector('.we-cv .we-cf img'); if (!f || !f.naturalWidth) return 0;
        /* 13 Dec 2026: the phone cover no longer melts through weMelt - the picture runs to the top edge (.we-np) and the type sits on its lower part */
        return document.querySelectorAll('.we-cv.we-np:not(.we-sq) .we-cf img').length });
      if (!n) throw new Error('no picture cover (.we-np) on the phone, so this proves nothing');
      await p.waitForTimeout(800);
    }
    else {
    if (!(await p.evaluate(() => document.querySelectorAll('.we-cv.we-csp .we-csf').length))) {
      await app.ctx.route('https://cover.test/**', r => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1920"><rect width="100%" height="100%" fill="#fff"/></svg>' }));
      await p.evaluate(() => { const e = weEd(WE.d);
        e.cover = Object.assign({}, e.cover, { photo: { url: 'https://cover.test/c.svg', credit: 'A stand-in for the check', w: 2400, h: 1920, clear: WE_CLEAR.slice(), people: false }, frame: 0, draw: null, art: null, mood: 'ordinary' });
        WE.cvl = null; WE.sig = ''; render() });
      await p.waitForSelector('.we-cv.we-csp .we-csf', { timeout: 15000, state: 'attached' }).catch(() => {});
      await p.waitForTimeout(2500);
    }
    const painted = await p.evaluate(() => {
      const f = [...document.querySelectorAll('.we-cv.we-csp .we-csf')];
      f.forEach(x => { x.style.background = '#fff'; const im = x.querySelector('img'); if (im) im.style.visibility = 'hidden' });
      return f.length;
    });
    if (!painted) throw new Error('no full-bleed cover picture on screen, so this proves nothing');
    }

    const lines = await p.evaluate(CV => {
      const out = [];
      for (const cv of document.querySelectorAll(CV)) {
        const sel = '.we-m, .we-m small, .we-dl, .we-k, .we-h, .we-o, figcaption, .we-ex, .we-cls b, .we-cls span, .we-sw, .we-cdk';
        for (const el of cv.querySelectorAll(sel)) {
          const t = (el.textContent || '').trim(); if (!t) continue;
          const b = el.getBoundingClientRect(); if (b.width < 4 || b.height < 4) continue;
          const cs = getComputedStyle(el), m = (cs.color || '').match(/\d+/g) || [255, 255, 255];
          out.push({ what: t.replace(/\s+/g, ' ').slice(0, 36), col: [+m[0], +m[1], +m[2]],
            size: parseFloat(cs.fontSize) || 16, weight: +cs.fontWeight || 400,
            /* the box inside the borders: a line's own rule (the 2px accent under 'Lead story') is not what the words sit on, and with a bright accent it read as background (9 Dec 2026: 4.49:1 measured, 5.2:1 real) */
            ...(bt => ({ x: Math.round(b.x + bt[3]), y: Math.round(b.y + bt[0]), w: Math.round(b.width - bt[1] - bt[3]), h: Math.round(b.height - bt[0] - bt[2]) }))(['Top', 'Right', 'Bottom', 'Left'].map(k => parseFloat(cs['border' + k + 'Width']) || 0)) });
        }
      }
      /* transparent, not hidden: an element's own background has to stay */
      for (const el of document.querySelectorAll(CV + ' *')) {
        el.style.color = 'transparent'; el.style.textShadow = 'none';
        try { el.style.setProperty('-webkit-text-fill-color', 'transparent') } catch (e) {}
      }
      return out;
    }, CV);
    if (lines.length < 8) throw new Error('only ' + lines.length + ' lines found on the cover, so this proves nothing');

    await p.waitForTimeout(300);
    const { w, h, out, bpp } = pngPixels(await p.screenshot());
    let worst = 99, worstWhat = '';
    for (const L of lines) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let y = Math.max(0, L.y); y < Math.min(h, L.y + L.h); y++)
        for (let x = Math.max(0, L.x); x < Math.min(w, L.x + L.w); x++) {
          const i = (y * w + x) * bpp; r += out[i]; g += out[i + 1]; b += out[i + 2]; n++;
        }
      if (!n) continue;
      const back = lum(r / n, g / n, b / n), fore = lum(...L.col);
      const c = (Math.max(fore, back) + 0.05) / (Math.min(fore, back) + 0.05);
      /* WCAG: 3:1 for large text (24px, or 18.66px bold), 4.5:1 for the rest */
      const large = L.size >= 24 || (L.size >= 18.66 && L.weight >= 700), need = large ? 3 : 4.5;
      if (c < need) bad(where + '"' + L.what + '" is ' + c.toFixed(1) + ':1 on a white photograph, under the ' + need + ':1 it needs');
      if (c < worst) { worst = c; worstWhat = L.what }
    }
    if (!fails) console.log('ok   ' + where + 'every line on the cover holds over a pure white photograph (worst '
      + worst.toFixed(1) + ':1, "' + worstWhat + '", across ' + lines.length + ' lines)');
  } catch (e) { bad(where + 'we_cover_legible threw: ' + (e && e.message || e)) }
  await app.close();
  }
  console.log(fails ? '\n' + fails + ' FAIL' + (fails > 1 ? 'S' : '') : '\nall ok');
  process.exit(fails ? 1 : 0);
})();
