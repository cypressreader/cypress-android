// CyPress site worker, served at cypressreader.com
//   /s/<payload>   a shared story page with its own preview card (the story travels inside the link)
//   /s/<code>      the same page from a short link; needs the optional SHORT storage binding (see docs/worker/SHORT-LINKS.md)
//   POST /api/short  turns a long link's payload into a short code (stores it in SHORT; answers 501 if SHORT is not set up)
//   /get           the latest Android download
//   /feed?u=<url>  fetches a feed or article for the web app (same-site requests only, plain text out)
//   GET /api/short/<code>  the story payload behind a short code, for the Android app when a share link opens in it
//   POST /api/stats  opt-in weekly anonymous counts from the app (needs the STATS binding, see docs/worker/INSIGHTS.md)
//   POST /api/report a problem report the person wrote and sent from Settings (same STATS binding)
//   GET /api/insights everything above, for cypressreader.com/insights; needs the INSIGHTS_KEY secret as a Bearer token
//   POST /api/insights {t, st} marks one report new / ask (sent to Claude) / working / fixed (same key); {g:[{c, st, v, note, title}]} does the same for a grouped error
//   POST /api/built    no key: a phone build finished - the worker reads the build's public marks.txt and marks fixed the reports and errors it names
//   email to hello@ (Cloudflare Email Routing -> this worker): kept as a report {kind:'email'}, then forwarded to MAIL_TO
//   the web app, only for family and friends: served at the secret path FAMILY_PATH (a secret, so it is not in this public file),
//   behind the FAMILY_CODE password; /<path>/?invite=<code> lets a browser in for a year. /app/ then goes to the home page. /feed needs the same pass.
//   everything else is the CyPress site and web app, served from GitHub Pages under this address
//
// Abuse limits (E3). /feed follows at most 5 redirects itself and re-checks every hop (no private, loopback or
// link-local addresses, no localhost or *.internal names, ports 80/443 only), and stops reading a body past 8 MB.
// /feed and POST /api/short also have a per-IP limit kept in this worker's memory. That limit is best-effort:
// Cloudflare runs many copies of a worker and each keeps its own count. For a real limit, also add a rate-limiting
// rule in the Cloudflare dashboard (Security, then WAF, then Rate limiting rules), for example:
//   URI Path equals "/feed" OR starts with "/api/short", counted per IP, 120 requests per 1 minute, action Block for 1 minute.
// After changing this file, paste it into the Cloudflare worker again (Workers & Pages, the worker, Edit code, Deploy).
const PAGES = 'https://cypressreader.github.io/cypress-android/';
const APK = 'https://github.com/cypressreader/cypress-android/releases/latest/download/cypress.apk';
const MAXB = 8 * 1024 * 1024;
const SHORT_TTL = 60 * 60 * 24 * 400; // short links stay valid for about 13 months
const ALLOWED_ORIGINS = ['https://cypressreader.com', 'https://www.cypressreader.com', 'https://localhost', 'capacitor://localhost', 'http://localhost', 'https://cypressreader.github.io'];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const okUrl = (u, https) => { try { const x = new URL(String(u)); return (https ? x.protocol === 'https:' : /^https?:$/.test(x.protocol)) ? x.href : ''; } catch (e) { return ''; } };

function bytes(t) {
  t = t.replace(/-/g, '+').replace(/_/g, '/');
  while (t.length % 4) t += '=';
  const b = atob(t), u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return u;
}

async function decode(p) {
  const u = bytes(p.slice(1));
  let txt;
  if (p[0] === 'z') {
    const st = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    txt = await new Response(st).text();
  } else txt = new TextDecoder().decode(u);
  const o = JSON.parse(txt);
  return o && typeof o === 'object' ? o : null;
}

function publicHost(h) {
  h = h.toLowerCase();
  if (!h || h === 'localhost' || /\.(local|localhost|internal|lan|home|test|invalid)$/.test(h) || h.indexOf('.') < 0 && h.indexOf(':') < 0) return false;
  if (/^\[/.test(h) || h.indexOf(':') >= 0) return false;
  const m = h.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (m) { const a = +m[1], b = +m[2]; if (a === 10 || a === 127 || a === 0 || a >= 224 || (a === 169 && b === 254) || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31) || (a === 100 && b >= 64 && b <= 127)) return false; }
  else if (/^[\d.]+$/.test(h)) return false;
  return true;
}

// Best-effort per-IP limit (see the note at the top). Counts live only in this worker copy's memory.
const RL = new Map();
function limited(req, bucket, max) {
  const ip = req.headers.get('cf-connecting-ip') || 'unknown';
  const now = Date.now(), win = 60000, k = bucket + '|' + ip;
  let e = RL.get(k);
  if (!e || now - e.t > win) { e = { t: now, n: 0 }; RL.set(k, e); }
  e.n++;
  if (RL.size > 5000) { for (const [key, v] of RL) if (now - v.t > win) RL.delete(key); if (RL.size > 5000) RL.clear(); }
  return e.n > max;
}
// A limit every copy shares, when the Worker has a rate-limit binding named RATE (Cloudflare's own counter; no storage is used).
// Without the binding this answers false and only the per-copy count above applies.
async function sharedLimit(req, env, bucket) {
  if (!env.RATE || !env.RATE.limit) return false;
  try { const r = await env.RATE.limit({ key: bucket + '|' + (req.headers.get('cf-connecting-ip') || 'unknown') }); return !r.success; } catch (e) { return false; }
}
const tooMany = () => new Response('Too many requests. Try again in a minute.', { status: 429, headers: { 'content-type': 'text/plain; charset=utf-8', 'retry-after': '60', 'x-content-type-options': 'nosniff' } });

// An address the fetcher may go to: http(s), a public host name or IPv4 address, the normal ports, no user name, not this site.
function fetchable(t, self) {
  const x = okUrl(t, false);
  if (!x) return '';
  const tu = new URL(x);
  if (!publicHost(tu.hostname) || (tu.port && tu.port !== '80' && tu.port !== '443') || tu.username || tu.password) return '';
  if (tu.hostname === self || /(^|\.)cypressreader\.com$/.test(tu.hostname)) return '';
  return x;
}

// Reads at most `max` bytes; returns null when the body is larger.
async function readCapped(r, max) {
  if (!r.body) return new ArrayBuffer(0);
  const rd = r.body.getReader(), parts = [];
  let n = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    n += value.byteLength;
    if (n > max) { try { await rd.cancel(); } catch (e) { /* ignore */ } return null; }
    parts.push(value);
  }
  const out = new Uint8Array(n);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.byteLength; }
  return out.buffer;
}

async function feed(req, u) {
  const bad = (s, m) => new Response(m, { status: s, headers: { 'content-type': 'text/plain; charset=utf-8', 'x-content-type-options': 'nosniff' } });
  if (req.method !== 'GET') return bad(405, 'GET only');
  const site = req.headers.get('sec-fetch-site'), mode = req.headers.get('sec-fetch-mode');
  const ref = (req.headers.get('origin') || req.headers.get('referer') || '');
  const fromHere = ref.indexOf(u.origin + '/') === 0 || ref === u.origin;
  if (mode === 'navigate' || mode === 'nested-navigate' || !(site === 'same-origin' || fromHere)) return bad(403, 'This is the CyPress web app’s feed fetcher.');
  if (limited(req, 'feed', 120)) return tooMany();
  if (!okUrl(u.searchParams.get('u'), false)) return bad(400, 'Bad address');
  let t = fetchable(u.searchParams.get('u'), u.hostname);
  if (!t) return bad(400, 'That address can’t be fetched');
  // redirects are followed here, one hop at a time, so every new address is checked like the first one
  let r, hops = 0;
  const signal = AbortSignal.timeout(10000);
  for (;;) {
    try {
      r = await fetch(t, {
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; CyPressReader/1.0; +https://cypressreader.com)', 'accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml, text/html;q=0.9, */*;q=0.5', 'accept-language': 'en' },
        redirect: 'manual', signal, cf: { cacheTtl: 120, cacheEverything: true }
      });
    } catch (e) { return bad(502, 'Couldn’t reach that site'); }
    if (![301, 302, 303, 307, 308].includes(r.status)) break;
    const loc = r.headers.get('location');
    if (!loc) break;
    if (++hops > 5) return bad(508, 'Too many redirects');
    let next = '';
    try { next = fetchable(new URL(loc, t).href, u.hostname); } catch (e) { next = ''; }
    if (!next) return bad(400, 'That address redirects somewhere that can’t be fetched');
    try { if (r.body) await r.body.cancel(); } catch (e) { /* ignore */ }
    t = next;
  }
  if (!r.ok) return bad(r.status === 404 || r.status === 410 ? r.status : 502, 'The site answered with ' + r.status);
  const len = +r.headers.get('content-length') || 0;
  if (len > MAXB) return bad(413, 'Too large');
  let buf;
  try { buf = await readCapped(r, MAXB); } catch (e) { return bad(502, 'Couldn’t read that site'); }
  if (!buf) return bad(413, 'Too large');
  const cs = ((r.headers.get('content-type') || '').match(/charset=["']?([\w-]+)/i) || [])[1];
  return new Response(buf, {
    status: 200,
    headers: {
      'content-type': 'text/plain; charset=' + (cs || 'utf-8'),
      'x-content-type-options': 'nosniff',
      'content-security-policy': "sandbox; default-src 'none'",
      'cache-control': 'public, max-age=120'
    }
  });
}

const cors = o => ({ 'access-control-allow-origin': o, 'vary': 'origin', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' });

async function shorten(req, env) {
  const origin = req.headers.get('origin') || '';
  const okOrigin = ALLOWED_ORIGINS.indexOf(origin) >= 0;
  const h = okOrigin ? cors(origin) : {};
  const out = (s, body) => new Response(JSON.stringify(body), { status: s, headers: Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, h) });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method !== 'POST') return out(405, { error: 'POST only' });
  if (origin && !okOrigin) return out(403, { error: 'Not allowed' });
  if (!env || !env.SHORT) return out(501, { error: 'Short links are not set up' });
  const payload = (await req.text()).trim();
  if (!/^[zp][A-Za-z0-9_-]{20,4000}$/.test(payload)) return out(400, { error: 'Bad link' });
  let o = null;
  try { o = await decode(payload); } catch (e) { o = null; }
  if (!o || typeof o.t !== 'string' || !okUrl(o.l, false)) return out(400, { error: 'Bad link' });
  // the code comes from a hash of the story, so sharing the same story twice gives the same short link
  const dig = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload)));
  let b = ''; for (let i = 0; i < 12; i++) b += String.fromCharCode(dig[i]);
  const id = btoa(b).replace(/\+/g, 'x').replace(/\//g, 'y').replace(/=+$/, '');
  for (const n of [7, 9, 12]) {
    const code = id.slice(0, n);
    const have = await env.SHORT.get(code);
    if (have === payload) return out(200, { code });
    if (have === null) {
      await env.SHORT.put(code, payload, { expirationTtl: SHORT_TTL });
      return out(200, { code });
    }
  }
  return out(500, { error: 'Try again' });
}

const ERR = Symbol('storage error');
async function lookup(env, code) {
  if (!env || !env.SHORT) return null;
  // a storage error is not 'no such link': it answers ERR, and the caller says 'try again', not 'expired'
  try { return await env.SHORT.get(code); } catch (e) { return ERR; }
}

// GET /api/short/<code>: the payload behind a short link, so the Android app can open a shared story itself.
// Same allowed origins as shorten(); the payload is what the public /s/<code> page shows anyway.
async function shortPayload(req, env, code) {
  const origin = req.headers.get('origin') || '';
  const okOrigin = ALLOWED_ORIGINS.indexOf(origin) >= 0;
  const h = Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-content-type-options': 'nosniff' },
    okOrigin ? { 'access-control-allow-origin': origin, 'vary': 'origin' } : {});
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: okOrigin ? cors(origin) : {} });
  if (req.method !== 'GET') return new Response(JSON.stringify({ error: 'GET only' }), { status: 405, headers: h });
  if (origin && !okOrigin) return new Response(JSON.stringify({ error: 'Not allowed' }), { status: 403, headers: h });
  const p = await lookup(env, code);
  // only a found link may be kept by the phone: a new link can take up to a minute to show in every region, and a kept 404 made it look expired for five more
  const h0 = Object.assign({}, h, { 'cache-control': 'no-store' });
  if (p === ERR) return new Response(JSON.stringify({ error: 'Try again in a moment' }), { status: 503, headers: h0 });
  if (!p || !/^[zp][A-Za-z0-9_-]{1,4000}$/.test(p)) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: h0 });
  return new Response(JSON.stringify({ p }), { status: 200, headers: h });
}

async function story(u, payload) {
  let o = null;
  try { o = await decode(payload); } catch (e) { o = null; }
  const page = await fetch(PAGES + 's.html', { cf: { cacheTtl: 300, cacheEverything: true }, signal: AbortSignal.timeout(6000) });
  if (!page.ok) return new Response('Try again in a moment', { status: 502 });
  let html = await page.text();

  const title = (o && typeof o.t === 'string' && o.t.trim()) ? o.t.trim().slice(0, 160) : 'A story shared from CyPress Reader';
  /* the real address of the link, never the name the sender wrote */
  let source = '';
  try { source = new URL(okUrl(o && o.l)).hostname.replace(/^www\./, ''); } catch (e) {}
  const desc = (o && typeof o.x === 'string' && o.x.trim())
    ? o.x.trim().slice(0, 200)
    : 'Open it to read, and see how news looks in CyPress.';
  const img = o ? okUrl(o.i, true) : '';
  const image = img || u.origin + '/og.png?v=2';

  const tags =
    '<meta property="og:type" content="article">' +
    '<meta property="og:site_name" content="CyPress Reader' + (source ? ' · ' + esc(source) : '') + '">' +
    '<meta property="og:title" content="' + esc(title) + '">' +
    '<meta property="og:description" content="' + esc(desc) + '">' +
    '<meta property="og:image" content="' + esc(image) + '">' +
    '<meta property="og:url" content="' + esc(u.origin + u.pathname) + '">' +
    '<meta name="twitter:card" content="' + (img ? 'summary_large_image' : 'summary') + '">' +
    '<meta name="twitter:title" content="' + esc(title) + '">' +
    '<meta name="twitter:description" content="' + esc(desc) + '">' +
    '<meta name="twitter:image" content="' + esc(image) + '">' +
    '<meta name="description" content="' + esc(desc) + '">' +
    '<script>window.__CYP="' + payload + '"</script>';

  html = html
    .replace(/<meta property="og:[^>]*>\s*/g, '')
    .replace(/<meta name="description"[^>]*>\s*/g, '')
    .replace(/<title>[\s\S]*?<\/title>/, () => '<title>' + esc(title) + ' · CyPress Reader</title>')
    .replace('<head>', '<head><base href="' + u.origin + '/">')
    .replace('</head>', tags + '</head>');

  return new Response(html, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-robots-tag': 'noindex' }
  });
}

/* THE TRISTAN TIMES (David, 9 Dec 2026: 'let muse add magazines when they are ready automatically'). Muse publishes
   each new issue to one fixed address; this page shows that copy, so a new issue is live here within 5 minutes with
   nothing to commit. If Muse's site fails, the copy saved in docs/tristan-times/ is served instead. Unlisted: nothing
   links here. */
const MUSE = 'https://cymail-e026e.web.app/tristan-times.html';
async function tristan(req, u, env) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Not found', { status: 404 });
  if (u.pathname === '/tristan-times') return Response.redirect(u.origin + '/tristan-times/', 301);
  try {
    const r = await fetch((env && env.MUSE_URL) || MUSE, { cf: { cacheTtl: 300, cacheEverything: true }, signal: AbortSignal.timeout(15000) });
    const n = +(r.headers.get('content-length') || 0);
    if (r.ok && /text\/html/i.test(r.headers.get('content-type') || '') && !(n && n < 2000)) {
      return new Response(r.body, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-content-type-options': 'nosniff' } });
    }
  } catch (e) {}
  return site(req, new URL(u.origin + '/tristan-times/'));
}

// the page an expired short link opens (the same look as docs/404.html)
const EXPIRED = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>This link has expired · CyPress Reader</title>
<meta name="theme-color" content="#123524"><link rel="icon" href="https://cypressreader.com/cypress-tree-badge.png">
<style>body{margin:0;min-height:100vh;box-sizing:border-box;padding:32px 24px;display:grid;place-content:center;justify-items:center;text-align:center;background:#0a1a10;color:#f3ecdc;font:17px/1.55 system-ui,-apple-system,Roboto,sans-serif}h1{margin:20px 0 10px;font:400 clamp(30px,8vw,46px)/1.1 Georgia,'Times New Roman',serif}p{margin:0 0 26px;max-width:32em;color:#c9bd9f}a{display:inline-block;padding:13px 24px;border-radius:999px;background:#c9a24a;color:#10291b;font-weight:600;text-decoration:none}a:focus-visible{outline:3px solid #f3ecdc;outline-offset:3px}</style></head>
<body><main><img src="https://cypressreader.com/cypress-tree-badge.png" width="72" height="72" alt=""><h1>This link has expired</h1><p>Short links to a shared story stop working after a while. If it was shared a moment ago, try again in a minute. Otherwise ask whoever sent it to share the story again.</p><a href="https://cypressreader.com/">Go to CyPress Reader</a></main></body></html>`;

async function site(req, u) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Not found', { status: 404 });
  let p = u.pathname;
  if (p === '/app') return Response.redirect(u.origin + '/app/', 301);
  if (/^\/worker(\/|$)/.test(p) || p.indexOf('..') >= 0) return new Response('Not found', { status: 404 });
  // a hung answer becomes an error after 6 s, so the magazine's spare copy (edition()) is reached when Pages is slow, not only when it is down
  const r = await fetch(PAGES + p.replace(/^\//, ''), { redirect: 'manual', cf: { cacheTtl: 60, cacheEverything: true }, signal: AbortSignal.timeout(6000) });
  if (r.status >= 300 && r.status < 400) {
    const l = r.headers.get('location') || '';
    const m = l.match(/\/cypress-android(\/.*)$/);
    return m ? Response.redirect(u.origin + m[1], 301) : new Response('Not found', { status: 404 });
  }
  const h = new Headers();
  for (const k of ['content-type', 'etag', 'last-modified']) if (r.headers.get(k)) h.set(k, r.headers.get(k));
  h.set('cache-control', /^\/app\/(index\.html|sw\.js)?$/.test(p) ? 'no-cache' : 'public, max-age=300');
  h.set('x-content-type-options', 'nosniff');
  return new Response(r.body, { status: r.status, headers: h });
}

// ---- Insights (opt-in counts and problem reports). Counts and app reports store no address or ID; an email kept as a report carries its sender so the owner can reply.
const KEEP = 60 * 60 * 24 * 400; // kept about 13 months, then Cloudflare deletes it
// a report keeps its first date: changing its status leaves it only the time it had left (the arrival time is in its name, r:<time>:<code>)
const until = name => ({ expiration: Math.max(Math.floor(Date.now() / 1000) + 120, Math.floor(+name.split(':')[1] / 1000) + KEEP) });
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(36)).join('');
const jres = (o, st, h) => new Response(JSON.stringify(o), { status: st || 200, headers: Object.assign({ 'content-type': 'application/json', 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' }, h || {}) });
const word = (v, n) => String(v == null ? '' : v).replace(/[^\w .:+-]/g, '').slice(0, n || 24);
// keeps only the fields the app is known to send, so nothing else can be smuggled in; fits KV's 1024-byte metadata
function cleanStats(o) {
  const m = {};
  for (const k of ['v', 'p', 'os', 'dev', 'lang', 'th', 'sch', 'sz', 'vw', 'cv', 'fn', 'sp', 'nv', 'fd', 'sv', 'fo', 'fz', 'fu', 't1', 'tr', 'lt', 'rg', 'rt', 'nf', 'why']) if (o[k] != null && o[k] !== '') m[k] = word(o[k], 16);
  if (o.f && typeof o.f === 'object') { m.f = {}; for (const k of Object.keys(o.f).slice(0, 24)) { const n = Math.min(9999, Math.max(0, Math.round(+o.f[k] || 0))); if (n) m.f[word(k, 8)] = n; } }
  const obj = (k, n, kl, num) => { if (o[k] && typeof o[k] === 'object') { const r = {}; for (const x of Object.keys(o[k]).slice(0, n)) { const v = Math.min(9999, Math.max(0, Math.round(+o[k][x] || 0))); if (v) r[word(x, kl)] = v; } if (Object.keys(r).length) m[k] = r; } };
  obj('ef', 6, 6); obj('cf', 6, 20); obj('g', 4, 2); obj('did', 12, 8);
  m.e = Math.min(9999, Math.max(0, Math.round(+o.e || 0)));
  if (o.tp) m.tp = String(o.tp).split(' | ').slice(0, 5).map(x => x.replace(/https?:\/\/\S+/g, '<link>').slice(0, 60)); // the slowest taps: button, screen, time
  if (Array.isArray(o.em)) m.em = o.em.slice(0, 3).map(x => String(x).replace(/https?:\/\/\S+/g, '<link>').slice(0, 80));
  while (JSON.stringify(m).length > 1000 && m.tp && m.tp.length) m.tp.pop();
  while (JSON.stringify(m).length > 1000 && m.em && m.em.length) m.em.pop();
  if (JSON.stringify(m).length > 1000) delete m.rt;
  if (JSON.stringify(m).length > 1000) delete m.cf;
  if (JSON.stringify(m).length > 1000) delete m.f;
  return m;
}
async function intake(req, env, kind) {
  const origin = req.headers.get('origin') || '';
  const h = ALLOWED_ORIGINS.indexOf(origin) >= 0 ? cors(origin) : {};
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (!env.STATS) return jres({ error: 'Insights are not set up' }, 501, h);
  // GET /api/report?id=a,b: the app asks how its own sent reports are doing (only the random codes it got back; answers new / working / fixed)
  if (kind === 'report' && req.method === 'GET') {
    if (limited(req, 'rps', 20)) return tooMany();
    const ids = (new URL(req.url).searchParams.get('id') || '').split(',').filter(x => /^\d{10,15}:[0-9a-z]{6,24}$/.test(x)).slice(0, 10), st = {};
    for (const id of ids) { try { const r = JSON.parse(await env.STATS.get('r:' + id) || 'null'); if (r) st[id] = r.st || 'new'; } catch (e) {} }
    return jres({ st }, 200, h);
  }
  if (req.method !== 'POST') return jres({ error: 'POST only' }, 405, h);
  if (limited(req, kind, kind === 'report' ? 5 : 10) || await sharedLimit(req, env, kind)) return tooMany();
  // the size is refused from the header first, before the body is read into memory
  const big = kind === 'report' ? 3000000 : 8000;
  if (+(req.headers.get('content-length') || 0) > big * 1.02) return jres({ error: 'Too big' }, 413, h);
  const t = await req.text();
  // a tester's 'Send a messy story' carries the page and what the app kept (cl), so reports may be up to 3 MB (HTML grows when packed; the big parts are cut to size below); anything else stays small
  if (t.length > (kind === 'report' ? 3000000 : 8000)) return jres({ error: 'Too big' }, 413, h);
  let o; try { o = JSON.parse(t); } catch (e) { return jres({ error: 'Bad data' }, 400, h); }
  if (!o || typeof o !== 'object') return jres({ error: 'Bad data' }, 400, h);
  if (!o.cl && t.length > 20000) return jres({ error: 'Too big' }, 413, h);
  const day = new Date().toISOString().slice(0, 10);
  try {
  // the large form (a whole page) is rare from real phones: more than 25 in about three hours is not a reader, and is turned away (ids start with the time)
  if (o.cl && (await env.STATS.list({ prefix: 'c:' + String(Date.now()).slice(0, 6), limit: 26 })).keys.length > 25) return tooMany();
  if (kind === 'stats') await env.STATS.put('s:' + day + ':' + rid(), '1', { expirationTtl: KEEP, metadata: cleanStats(o) });
  else {
    const msg = String(o.msg || '').slice(0, 2000).trim();
    if (!msg) return jres({ error: 'Empty report' }, 400, h);
    const id = Date.now() + ':' + rid();
    const cl = o.cl && typeof o.cl === 'object';
    await env.STATS.put('r:' + id, JSON.stringify({ msg, info: String(o.info || '').slice(0, 15000), v: word(o.v, 16), ...(cl ? { kind: 'messy' } : {}) }), { expirationTtl: KEEP });
    // the big part (page, kept text, fetch log) sits under its own key: the Insights list stays light; read it with /api/insights?messy=<t>
    if (cl) await env.STATS.put('c:' + id, JSON.stringify({ u: String(o.cl.u || '').slice(0, 2000), t: String(o.cl.t || '').slice(0, 500), raw: String(o.cl.raw || '').slice(0, 1000000), kept: String(o.cl.kept || '').slice(0, 300000), lg: Array.isArray(o.cl.lg) ? o.cl.lg.slice(-60).map(x => String(x).slice(0, 300)) : [] }), { expirationTtl: KEEP });
    return jres({ ok: true, id }, 200, h);
  }
  } catch (e) { return jres({ error: 'Storage is busy. Try again later.' }, 503, h); }
  return jres({ ok: true }, 200, h);
}
async function listAll(kv, prefix, cap) {
  const out = []; let cursor;
  do { const r = await kv.list({ prefix, cursor, limit: 1000 }); out.push(...r.keys); cursor = r.list_complete ? null : r.cursor; } while (cursor && out.length < cap);
  return out;
}
// The counts, newest month first: when the store grows past the cap it is the oldest days that fall outside it, not the newest.
async function listStats(kv, cap, months) {
  const out = [], d = new Date(); let empty = 0;
  for (let i = 0; i < (months || 14) && out.length < cap && empty < 2; i++) {
    const m = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1)).toISOString().slice(0, 7);
    const l = await listAll(kv, 's:' + m, cap - out.length); empty = l.length ? 0 : empty + 1; out.push(...l); }
  return out.sort((a, b) => (a.name < b.name ? -1 : 1));
}
async function insights(req, env) {
  const key = env.INSIGHTS_KEY || '', got = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!env.STATS || !key) return jres({ error: 'Insights are not set up' }, 501);
  if (limited(req, 'ins', 20)) return tooMany();
  const a = new TextEncoder().encode(key), b = new TextEncoder().encode(got);
  let diff = a.length ^ b.length; for (let i = 0; i < a.length; i++) diff |= a[i] ^ (b[i] || 0);
  // INSIGHTS_COUNT_KEY, a second key that opens the counts only: how many problem reports stand in each state, and nothing anyone wrote. The morning page on GitHub uses it.
  if (diff && env.INSIGHTS_COUNT_KEY && env.INSIGHTS_COUNT_KEY !== key && req.method === 'GET') {
    const c = new TextEncoder().encode(env.INSIGHTS_COUNT_KEY); let d2 = c.length ^ b.length; for (let i = 0; i < c.length; i++) d2 |= c[i] ^ (b[i] || 0);
    if (!d2) { const out = []; for (const k of await listAll(env.STATS, 'r:', 5000)) { try { out.push({ st: (JSON.parse(await env.STATS.get(k.name)) || {}).st || 'new' }); } catch (e) {} } return jres({ reports: out }); }
  }
  if (diff) return jres({ error: 'Wrong key' }, 401);
  // POST {t, st}: mark one problem report New, Working or Fixed (kept inside the report itself), or st 'delete' removes it
  if (req.method === 'POST') {
    let o; try { o = JSON.parse(await req.text()); } catch (e) { return jres({ error: 'Bad data' }, 400); }
    // POST {g: [{c, st, v, note, title}]}: the state of a grouped error on the Insights page's "To fix" list, by its short code.
    // st: ask (sent to Claude) / working / fixed (v = the version that fixed it) / new (forget it). Kept in one small entry so every browser and Claude see the same marks.
    if (o && Array.isArray(o.g)) {
      const G = await groupState(env);
      for (const x of o.g.slice(0, 60)) { if (!x || !/^[a-z0-9]{4,8}$/.test(String(x.c)) || !['ask', 'working', 'fixed', 'new'].includes(x.st)) continue;
        if (x.st === 'new') { delete G[x.c]; continue; }
        const was = G[x.c] || {}; G[x.c] = { st: x.st, at: Date.now(), v: word(x.v != null ? x.v : was.v, 12), note: String(x.note != null ? x.note : was.note || '').replace(/[<>]/g, '').slice(0, 240), title: String(x.title != null ? x.title : was.title || '').replace(/https?:\/\/\S+/g, '<link>').replace(/[<>]/g, ' ').slice(0, 140) }; }
      await env.STATS.put('g:state', JSON.stringify(G), { expirationTtl: KEEP });
      return jres({ ok: true, g: G }, 200);
    }
    if (!o || !/^\d{10,15}$/.test(String(o.t)) || !['new', 'ask', 'working', 'fixed', 'delete'].includes(o.st)) return jres({ error: 'Bad data' }, 400);
    const k = (await env.STATS.list({ prefix: 'r:' + o.t + ':', limit: 1 })).keys[0];
    if (!k) return jres({ error: 'No such report' }, 404);
    if (o.st === 'delete') { await env.STATS.delete(k.name); await env.STATS.delete('c:' + k.name.slice(2)); return jres({ ok: true }, 200); }
    const r = JSON.parse(await env.STATS.get(k.name) || '{}'); r.st = o.st; r.stT = Date.now();
    await env.STATS.put(k.name, JSON.stringify(r), until(k.name));
    return jres({ ok: true }, 200);
  }
  const sum = !!new URL(req.url).searchParams.get('sum');
  const st = await listStats(env.STATS, 20000, sum ? 3 : 14); // the daily summary reads about the last 60 days
  // ?messy=<t>: one tester-sent messy story in full (page, kept text, fetch log); ?messy=list lists them
  const ms = new URL(req.url).searchParams.get('messy');
  if (ms === 'list') return jres({ messy: (await listAll(env.STATS, 'c:', 2000)).map(k => +k.name.split(':')[1]).sort((x, y) => y - x) });
  if (ms && /^\d{10,15}$/.test(ms)) { const k = (await env.STATS.list({ prefix: 'c:' + ms + ':', limit: 1 })).keys[0]; return k ? new Response(await env.STATS.get(k.name), { headers: { 'content-type': 'application/json' } }) : jres({ error: 'Not found' }, 404); }
  // ?sum=1: a short per-version summary (for the daily check): phones, unexpected closes, typical speed, error codes, failing built-in sites, give-ups, new reports.
  // From 1.496 the app also checks in when it is updated (why: 'update', counts for the version it was on), and e counts the app's own errors only: sites that could not be reached are nf (nfRate), devs counts check-ins by device type
  if (new URL(req.url).searchParams.get('sum')) {
    const by = {}, med = a => a.length ? a.sort((x, y) => x - y)[a.length >> 1] : null, add = (o, src) => { for (const k in src || {}) o[k] = (o[k] || 0) + src[k]; };
    for (const k of st) { const m = k.metadata || {}, v = m.v || '?', b = by[v] = by[v] || { n: 0, first: k.name.split(':')[1], last: '', fz: 0, err: 0, nf: 0, rg: 0, devs: {}, t1: [], tr: [], lt: [], ef: {}, efx: {}, cf: {}, g: {} };
      b.n++; b.last = b.last > k.name.split(':')[1] ? b.last : k.name.split(':')[1]; if (b.first > k.name.split(':')[1]) b.first = k.name.split(':')[1];
      b.fz += +m.fz || 0; b.err += +m.e || 0; b.nf += +m.nf || 0; add(b.devs, { [m.dev || '?']: 1 }); b.rg += +m.rg || 0; for (const x of ['t1', 'tr', 'lt']) if (m[x] !== undefined && m[x] !== '' && !isNaN(+m[x])) b[x].push(+m[x]);
      add(b.ef, m.ef); add(b.cf, m.cf); add(b.g, m.g); for (const e of m.em || []) { const c = String(e).split(' ')[0]; if (!b.efx[c]) b.efx[c] = String(e).slice(c.length + 1); } }
    for (const v in by) { const b = by[v]; b.t1 = med(b.t1); b.tr = med(b.tr); b.lt = med(b.lt); b.fzRate = +(b.fz / b.n).toFixed(2); b.errRate = +(b.err / b.n).toFixed(2); b.nfRate = +(b.nf / b.n).toFixed(2); }
    const rs = (await listAll(env.STATS, 'r:', 20000)), newer = [];
    for (const k of rs.sort((x, y) => (x.name < y.name ? 1 : -1)).slice(0, 20)) { try { const r = JSON.parse(await env.STATS.get(k.name)); if (!r.st || r.st === 'new') newer.push({ t: +k.name.split(':')[1], v: r.v, kind: r.kind || 'app', msg: String(r.msg).slice(0, 300) }); } catch (e) {} }
    return jres({ versions: by, newReports: newer });
  }
  const rk = (await listAll(env.STATS, 'r:', 20000)).sort((x, y) => (x.name < y.name ? 1 : -1)).slice(0, 60);
  const reports = await Promise.all(rk.map(async k => { try { return Object.assign({ t: +k.name.split(':')[1] }, JSON.parse(await env.STATS.get(k.name))); } catch (e) { return null; } }));
  return jres({ stats: st.map(k => Object.assign({ d: k.name.split(':')[1] }, k.metadata || {})), reports: reports.filter(Boolean), g: await groupState(env) });
}
async function groupState(env) { try { return JSON.parse(await env.STATS.get('g:state') || '{}') || {}; } catch (e) { return {}; } }
// POST /api/built (no key): "a phone build just finished". The worker itself reads one PUBLIC file the build writes, marks.txt on the repository's
// `build-marks` branch: lines "<version> Reports: <t numbers>" and "<version> Fixes: <codes>", taken by the build from the commits it contains.
// Those reports, and those grouped errors, are marked fixed in that version. Nothing the caller sends is used, so calling it can only record what a
// build really published. (GitHub's API refuses Cloudflare's shared addresses, so this reads the plain file instead.)
let BUILT_LAST = '';
async function built(req, env) {
  if (req.method !== 'POST') return jres({ error: 'POST only' }, 405);
  if (!env.STATS) return jres({ error: 'Insights are not set up' }, 501);
  if (limited(req, 'blt', 6) || await sharedLimit(req, env, 'blt')) return tooMany();
  let txt = '';
  try { const r = await fetch('https://raw.githubusercontent.com/cypressreader/cypress-android/build-marks/marks.txt?' + Date.now(), { headers: { 'user-agent': 'cypress-share-worker' }, signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error('the marks file answered ' + r.status); txt = (await r.text()).slice(0, 60000); } catch (e) { return jres({ error: String(e.message || e) }, 503); }
  const ts = new Map(), codes = new Map(); let ver = '';
  for (const l of txt.split('\n')) { const m = /^(\d+\.\d+) (Reports|Fixes):([ a-z0-9,]+)$/.exec(l.trim()); if (!m) continue; ver = m[1];
    if (m[2] === 'Reports') for (const t of m[3].match(/\d{10,15}/g) || []) ts.set(t, m[1]);
    else for (const k of m[3].match(/[a-z0-9]{4,8}/g) || []) codes.set(k, m[1]); }
  // A call that brings nothing new costs one read: the numbers and codes already handled are remembered under one key (b:done), and this
  // copy remembers the last file it finished. At most 12 reports a call, newest first, so one call stays far below the storage operations
  // a single request may make; `more` says there is a rest, and the next call (the daily check makes one) takes it.
  if (txt === BUILT_LAST) return jres({ ok: true, version: ver, reports: 0, errors: 0, same: true }, 200);
  let seen; try { seen = new Set(JSON.parse(await env.STATS.get('b:done') || '[]')); } catch (e) { seen = new Set(); }
  const todoT = [...ts].filter(([t]) => !seen.has(t)), todoC = [...codes].filter(([c]) => !seen.has(c));
  if (!todoT.length && !todoC.length) { BUILT_LAST = txt; return jres({ ok: true, version: ver, reports: 0, errors: 0, same: true }, 200); }
  let nr = 0, ng = 0;
  for (const [t, v] of todoT.slice(-12).reverse()) { const k = (await env.STATS.list({ prefix: 'r:' + t + ':', limit: 1 })).keys[0]; seen.add(t); if (!k) continue;
    const r = JSON.parse(await env.STATS.get(k.name) || '{}'); if (r.st === 'fixed') continue; r.st = 'fixed'; r.stT = Date.now(); r.stV = v; await env.STATS.put(k.name, JSON.stringify(r), until(k.name)); nr++; }
  if (todoC.length) { const G = await groupState(env);
    for (const [c, v] of todoC) { seen.add(c); if (G[c] && G[c].st === 'fixed') continue; G[c] = Object.assign({ title: '', note: '' }, G[c], { st: 'fixed', v, at: Date.now() }); ng++; }
    if (ng) await env.STATS.put('g:state', JSON.stringify(G), { expirationTtl: KEEP }); }
  await env.STATS.put('b:done', JSON.stringify([...seen].slice(-600)), { expirationTtl: KEEP });
  const more = todoT.length > 12; if (!more) BUILT_LAST = txt;
  return jres({ ok: true, version: ver, reports: nr, errors: ng, ...(more ? { more: true } : {}) }, 200);
}

// ---- Family access to the web app (CyPress is an Android app; the web version is only for family and friends)
async function famToken(code) { const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('cyfam:' + code))); return Array.from(d, b => b.toString(16).padStart(2, '0')).join(''); }
async function familyOk(req, env, strict) {
  if (!env.FAMILY_CODE) return !strict; // not set up: the web app's pages stay open, but the fetcher (strict) stays shut, so a lost secret never turns it into an open relay
  const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)cyfam=([0-9a-f]{64})/);
  return !!m && m[1] === await famToken(env.FAMILY_CODE);
}
async function familyGate(req, env, u, base) {
  const inv = (u.searchParams.get('invite') || '').trim();
  if (inv) {
    if (limited(req, 'fam', 10)) return tooMany();
    if (inv.toLowerCase() === String(env.FAMILY_CODE).toLowerCase()) return new Response(null, { status: 302, headers: { location: base, 'set-cookie': 'cyfam=' + await famToken(env.FAMILY_CODE) + '; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Lax', 'cache-control': 'no-store' } });
  }
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>CyPress Reader</title><link rel="stylesheet" href="/fonts.css"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f3ecdc;color:#123524;font:16px/1.5 Inter,system-ui,sans-serif;padding:16px}main{max-width:380px}h1{font:600 2.4rem/1 "Cormorant Garamond",Georgia,serif;margin:0 0 12px}label{display:block;font-weight:600;margin:20px 0 6px}input{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #c9bfa8;border-radius:10px;font:inherit;background:#fbf7ee;color:inherit}button{margin-top:12px;border:0;border-radius:999px;background:#123524;color:#f3ecdc;padding:10px 20px;font:inherit;min-height:44px;cursor:pointer}.err{color:#9a3412}a{color:inherit}@media (prefers-color-scheme:dark){body{background:#0c2619;color:#f3ecdc}input{background:#123524;border-color:#24503a}button{background:#f3ecdc;color:#123524}.err{color:#fb923c}}</style></head><body><main><h1>CyPress Reader</h1><p>CyPress is an Android app. The web version is open only to family and friends.</p><form method="get" action="' + base + '"><label for="invite">Password</label><input id="invite" name="invite" autocomplete="off" autocapitalize="none" required>' + (inv ? '<p class="err" role="alert">That password isn\u2019t right. Check it and try again.</p>' : '') + '<button type="submit">Open the web version</button></form><p><a href="/">About CyPress Reader</a></p></main></body></html>';
  return new Response(html, { status: 403, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
}

// Mail sent to hello@: the readable text of the message is kept as a problem report (subject, sender for a reply, body),
// then the message goes on to the owner's inbox (MAIL_TO, a verified Email Routing address). Attachments are not kept, only named.
function mailText(raw, depth) {
  const i = raw.search(/\r?\n\r?\n/); if (i < 0) return '';
  const head = raw.slice(0, i), body = raw.slice(i).replace(/^\r?\n\r?\n/, '');
  const bm = head.match(/boundary="?([^";\r\n]+)"?/i);
  if (bm && (depth || 0) < 4) {
    const parts = body.split('--' + bm[1]).slice(1).filter(p => !/^--/.test(p));
    const hd = p => p.slice(0, p.search(/\r?\n\r?\n/) + 1 || 400), pick = re => parts.find(p => re.test(hd(p)) && !/content-disposition:\s*attachment/i.test(hd(p)));
    const p = pick(/content-type:\s*text\/plain/i) || pick(/content-type:\s*multipart\//i) || pick(/content-type:\s*text\/html/i) || parts[0];
    const files = parts.filter(p => /filename=/i.test(hd(p))).map(p => (p.match(/filename="?([^";\r\n]+)"?/i) || [])[1]).filter(Boolean);
    return (p ? mailText(p.replace(/^\r?\n/, ''), (depth || 0) + 1) : '') + (files.length ? '\n[attachments: ' + files.join(', ') + ']' : '');
  }
  if (/content-disposition:\s*attachment/i.test(head) || /^content-type:\s*(?!text\/)\w/im.test(head)) return '';
  // bounded work: at most 400 KB of a part is decoded, in one pass, honoring the part's charset
  const cs = (head.match(/charset="?([\w.:-]+)/i) || [])[1], dec = s => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); try { return new TextDecoder(cs || 'utf-8').decode(b); } catch (e) { return new TextDecoder().decode(b); } };
  let t = body;
  try {
    if (/transfer-encoding:\s*quoted-printable/i.test(head)) t = dec(t.slice(0, 4e5).replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (m, h) => String.fromCharCode(parseInt(h, 16))));
    else if (/transfer-encoding:\s*base64/i.test(head)) t = dec(atob(t.replace(/\s+/g, '').slice(0, 4e5)));
  } catch (e) {}
  t = t.slice(0, 4e5);
  if (/content-type:\s*text\/html/i.test(head)) t = t.replace(/<(style|script)[\s\S]*?<\/\1>/gi, '').replace(/<br\s*\/?>|<\/p>|<\/div>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  return t.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
// encoded words in headers (=?UTF-8?B?...?=) become readable text
const ew = s => String(s).replace(/\?=\s+=\?/g, '?==?').replace(/=\?([\w-]+)(?:\*[\w-]+)?\?([bq])\?([^?]*)\?=/gi, (m, cs, e, x) => { try { const r = e.toLowerCase() === 'b' ? atob(x) : x.replace(/_/g, ' ').replace(/=([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))); const b = Uint8Array.from(r, c => c.charCodeAt(0)); try { return new TextDecoder(cs).decode(b); } catch (_) { return new TextDecoder().decode(b); } } catch (_) { return m; } });
// true when the mail was kept as a report; bulk mail (newsletters, auto-replies) is forwarded but not kept
async function mailIn(message, env) {
  try {
    if (!env.STATS) return false;
    const hh = message.headers; if (hh.get('list-unsubscribe') || /^(bulk|list|junk)$/i.test(hh.get('precedence') || '') || /^auto-(?!.*\bno\b)/i.test(hh.get('auto-submitted') || '')) return false;
    const subj = ew(hh.get('subject') || '(no subject)').replace(/\s+/g, ' ').trim();
    const from = ew(hh.get('reply-to') || hh.get('from') || message.from || '').replace(/\s+/g, ' ').slice(0, 300);
    // at most ~6 MB is read, so a phone screenshot placed before the text does not push the text out of the window; parts are still decoded 400 KB at most
    let raw = '', text = ''; try { const rd = message.raw.getReader(), d = new TextDecoder(); while (raw.length < 6e6) { const { done, value } = await rd.read(); if (done) break; raw += d.decode(value, { stream: true }); } rd.cancel().catch(() => {}); } catch (e) {}
    try { text = mailText(raw, 0); } catch (e) { text = '(could not read the message text)'; }
    const v = (text.match(/\bnative (1\.\d+) \(\d+\)/) || [])[1] || '';
    const id = Date.now() + ':' + rid();
    await env.STATS.put('r:' + id, JSON.stringify({ msg: ('Email: ' + subj).slice(0, 2000), info: ('from ' + from + '\n' + text).slice(0, 15000), v: word(v, 16), kind: 'email' }), { expirationTtl: KEEP });
    return true;
  } catch (e) { return false; }
}
// THE SPARE COPY OF THE EDITION (David, 30 Nov 2026: 'and then spare copy. Give it a list so it doesn't fill our
// space and deleted after it's no longer needed'). The issue lives on GitHub Pages; if Pages is down or slow the app
// would get nothing. Every good answer from Pages is also kept in the EDITION store under 'latest', and the copy it
// replaces moves to 'prev' - two copies, never more, and each deletes itself 14 days after it was written, so an
// abandoned store empties on its own. When Pages fails, 'latest' is served instead (marked x-cypress-spare: 1).
// Written once per new `rev` (each worker copy remembers the last one it saw), so the store is written a few times a
// day, not on every request. Without the EDITION binding this is the old pass-through.
let EDREV = '';
async function edition(req, u, env, ctx) {
  const head = { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=120' };
  let txt = null, d = null, status = 502;
  try { const r = await site(req, u); status = r.status; if (r.ok) { txt = await r.text(); d = JSON.parse(txt); if (!d || !Array.isArray(d.editions) || !d.editions.length) txt = null } } catch (e) { txt = null }
  if (txt) {
    const rev = String(d.rev || d.date || '');
    if (env.EDITION && rev && rev !== EDREV) { EDREV = rev; const keep = (async () => {
      const cur = await env.EDITION.getWithMetadata('latest');
      if (cur && cur.metadata && cur.metadata.rev === rev) return;
      const ttl = { expirationTtl: 14 * 86400 };
      if (cur && cur.value) await env.EDITION.put('prev', cur.value, { ...ttl, metadata: cur.metadata || {} });
      await env.EDITION.put('latest', txt, { ...ttl, metadata: { rev, at: new Date().toISOString() } });
    })().catch(() => {}); if (ctx && ctx.waitUntil) ctx.waitUntil(keep); }
    return new Response(txt, { status: 200, headers: head });
  }
  const spare = env.EDITION ? await env.EDITION.get('latest').catch(() => null) : null;
  if (spare) return new Response(spare, { status: 200, headers: { ...head, 'cache-control': 'public, max-age=60', 'x-cypress-spare': '1' } });
  return new Response('', { status: status >= 400 ? status : 502, headers: { 'access-control-allow-origin': '*' } });
}

export default {
  async email(message, env) {
    // forward first (the inbox copy matters most), keep a report either way, and only refuse the mail when it was kept nowhere
    let err = env.MAIL_TO ? null : new Error('MAIL_TO is not set');
    if (!err) try { await message.forward(env.MAIL_TO); } catch (e) { err = e; }
    if (!(await mailIn(message, env)) && err) throw err;
  },
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    // THE EDITION IS PUBLIC, AND THE APP COULD NEVER FETCH IT (found 2026-11-28).
    // The Android app asks for /app/world-edition.json and its drawings in /app/we-art/. Both rules below sent
    // everything under /app/ to the home page (or the family gate), so the app got a web page where it expected
    // an edition and kept the copy it was installed with - for good. No production phone ever received one.
    // These two paths are not the private web app: they are the magazine, already public on the Pages site.
    // The app asks from its own origin, so the answer also has to say any origin may read it.
    if (u.pathname === '/app/world-edition.json') return edition(req, u, env, ctx);
    if (/^\/app\/(world-edition\.json|we-art\/[\w.-]+)$/.test(u.pathname)) {
      const r = await site(req, u), h = new Headers(r.headers);
      h.set('access-control-allow-origin', '*');
      // a painting never changes once it is printed: the phone keeps it two weeks instead of asking again every two minutes (30 Dec 2026)
      h.set('cache-control', r.status === 200 && /we-art/.test(u.pathname) ? 'public, max-age=1209600' : 'public, max-age=120');
      return new Response(r.body, { status: r.status, headers: h });
    }
    const fp = String(env.FAMILY_PATH || '').replace(/[^\w-]/g, '');
    if (fp) {
      const fm = u.pathname.match(new RegExp('^/' + fp + '(/.*)?$', 'i'));
      if (fm) {
        if (!fm[1]) return Response.redirect(u.origin + '/' + fp + '/', 301);
        if (!(await familyOk(req, env))) return familyGate(req, env, u, '/' + fp + '/');
        const a = new URL(u); a.pathname = '/app' + fm[1];
        return site(req, a);
      }
      if (/^\/app(\/|$)/.test(u.pathname)) return Response.redirect(u.origin + '/', 302);
    } else if (/^\/app(\/|$)/.test(u.pathname) && !(await familyOk(req, env))) return familyGate(req, env, u, '/app/');
    if (u.pathname === '/feed') return (await familyOk(req, env, true)) ? feed(req, u) : new Response('Family access only', { status: 403 });
    if (u.pathname === '/get') return Response.redirect(APK, 302);
    if (u.pathname === '/api/short') {
      if (req.method === 'POST' && limited(req, 'short', 30)) return tooMany();
      return shorten(req, env);
    }
    if (u.pathname === '/api/stats') return intake(req, env, 'stats');
    if (u.pathname === '/api/report') return intake(req, env, 'report');
    if (u.pathname === '/api/insights') return insights(req, env);
    if (u.pathname === '/api/built') return built(req, env);
    const sp = u.pathname.match(/^\/api\/short\/([A-Za-z0-9_-]{6,12})$/);
    if (sp) return shortPayload(req, env, sp[1]);
    // a short link: /s/<6 to 12 letters or digits>, looked up in storage
    const sc = u.pathname.match(/^\/s\/([A-Za-z0-9_-]{6,12})$/);
    if (sc) {
      const p = await lookup(env, sc[1]);
      if (p === ERR) return new Response('This link could not be looked up just now. Try again in a moment.', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'retry-after': '5' } });
      if (p && /^[zp][A-Za-z0-9_-]{1,4000}$/.test(p)) return story(u, p);
      return new Response(EXPIRED, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; img-src https://cypressreader.com" } });
    }
    const m = u.pathname.match(/^\/s\/([zp][A-Za-z0-9_-]{1,4000})$/);
    if (m) return story(u, m[1]);
    if (/^\/s(\/|$)/.test(u.pathname)) return new Response('Not found', { status: 404 });
    if (/^\/tristan-times(\/|\/index\.html)?$/.test(u.pathname)) return tristan(req, u, env);
    return site(req, u);
  }
};
