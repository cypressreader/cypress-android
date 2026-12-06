/* THE NIGHTLY CATALOG CHECK (AI-PLAN step 1, item 3; 6 Dec 2026). The app ships a list of sites a reader can add with one tap
   (`CAT` in www/index.html). Addresses die and move, and nobody looks. This reads every address the way the app would and says
   which are DEAD (no answer, gone, or an answer that is not a list of stories), MOVED (answered from somewhere else for good:
   a 301/308), or STALE (newest story older than 60 days). A plain script - no model. It changes nothing: it prints a report and,
   with --json <file>, writes one. A site is only called dead when two tries a few seconds apart both fail.
     node scripts/edition/catalog-check.js [--json out.json] [--only Tech] */
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.resolve(__dirname, '../../www/index.html'), 'utf8');
const a = src.indexOf('\nconst CAT=['), b = src.indexOf('\n];', a);
if (a < 0 || b < 0) { console.error('CAT not found in www/index.html'); process.exit(2) }
const CAT = eval(src.slice(a + '\nconst CAT='.length, b + 2));
/* THE LARGER LIST TOO (David, 6 Dec 2026: 'Yes'): the app has two built-in lists - CAT, the short starter one, and CATY, [group, name, address, ...],
   the big one the search and the weekly task use. Until now only CAT was read here, so a dead address in CATY could wait a week. */
let CATY = []; { const y = src.indexOf('\nconst CATY=['), e = src.indexOf(']];', y); if (y >= 0 && e > y) try { CATY = eval(src.slice(y + '\nconst CATY='.length, e + 2)) } catch (err) { console.error('CATY could not be read: ' + err.message) } }
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null }, only = arg('--only');
const UA = 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* one hop at a time, so a permanent move (301/308) can be told from a temporary one (302/307) */
/* THE SECOND TRY COMES AS A PLAIN FEED READER (6 Dec 2026): ESPN (202, empty) and New Scientist (406) turn a browser-looking visitor from a data centre away and
   hand the same list to anything that says it is a reader. Both were reported dead and were not. */
const UA2 = 'CyPressCatalogCheck/1.0 (feed reader)';
async function get(url, ua) {
  let u = url, perm = null;
  for (let hop = 0; hop < 6; hop++) {
    const r = await fetch(u, { redirect: 'manual', headers: { 'user-agent': ua || UA, accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, application/json, */*' }, signal: AbortSignal.timeout(20000) });
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { const to = new URL(r.headers.get('location'), u).href; if (r.status === 301 || r.status === 308) perm = to; else perm = perm ? to : null; u = to; continue }
    return { status: r.status, text: r.ok ? (await r.text()).slice(0, 400000) : '', final: u, perm };
  }
  return { status: 0, text: '', final: u, perm, why: 'too many redirects' };
}
function read(t) {
  if (/^\s*\{/.test(t)) { try { const j = JSON.parse(t), it = j.items || []; return { n: it.length, newest: Math.max(0, ...it.map(x => Date.parse(x.date_published || x.date_modified || '') || 0)) } } catch (e) { return null } }
  if (!/<(rss|feed|rdf:RDF)[\s>]/i.test(t)) return null;
  const n = (t.match(/<(item|entry)[\s>]/gi) || []).length;
  const ds = [...t.matchAll(/<(?:pubDate|published|updated|dc:date)>([^<]+)</gi)].map(m => Date.parse(m[1].trim()) || 0);
  return { n, newest: Math.max(0, ...ds) };
}
async function check(name, url) {
  let last = null;
  for (let go = 0; go < 2; go++) {
    try {
      const r = await get(url, go ? UA2 : UA), f = r.status >= 200 && r.status < 300 ? read(r.text) : null;
      if (f && f.n) { const days = f.newest ? Math.round((Date.now() - f.newest) / 864e5) : null;
        return { name, url, state: r.perm && r.perm !== url ? 'moved' : days != null && days > 60 ? 'stale' : 'ok', to: r.perm && r.perm !== url ? r.final : undefined, stories: f.n, days } }
      last = r.status === 202 ? 'HTTP 202' /* 'come back later': a bot wall, not a list */ : r.status >= 200 && r.status < 300 ? (f ? 'a list with no stories' : 'answered, but not with a list of stories') : (r.why || 'HTTP ' + r.status);
    } catch (e) { last = e.name === 'TimeoutError' ? 'no answer in 20 s' : String((e.cause && e.cause.code) || e.message || e).slice(0, 80) }
    await sleep(4000);
  }
  /* 401/403/429 is a site (or the network this runs on) turning a machine away, not a dead address: the reader's phone may well get in.
     Reported apart, and never acted on. */
  return { name, url, state: /^HTTP (202|401|403|406|429)$/.test(last) ? 'refused' : 'dead', why: last };
}
(async () => {
  const todo = []; for (const c of CAT) if (!only || c.n === only) for (const [name, url] of c.f) todo.push({ cat: c.n, name, url });
  { const have = new Set(todo.map(t => t.url)); for (const y of CATY) if (Array.isArray(y) && /^https?:/.test(y[2] || '') && (!only || y[0] === only) && !have.has(y[2])) { have.add(y[2]); todo.push({ cat: y[0], name: y[1], url: y[2] }) } }
  const seen = new Map(), out = []; let i = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { while (i < todo.length) { const t = todo[i++]; if (!seen.has(t.url)) seen.set(t.url, check(t.name, t.url)); out.push(Object.assign({ cat: t.cat }, await seen.get(t.url), { name: t.name })) } }));
  const by = s => out.filter(x => x.state === s);
  console.log('catalog: ' + out.length + ' sites (both built-in lists) - ' + by('ok').length + ' fine, ' + by('dead').length + ' dead, ' + by('moved').length + ' moved, ' + by('stale').length + ' stale, ' + by('refused').length + ' turned this machine away (not judged)\n');
  for (const x of by('dead')) console.log('DEAD   ' + x.cat + ' / ' + x.name + '  ' + x.url + '  (' + x.why + ')');
  for (const x of by('moved')) console.log('MOVED  ' + x.cat + ' / ' + x.name + '  ' + x.url + '  ->  ' + x.to);
  for (const x of by('stale')) console.log('STALE  ' + x.cat + ' / ' + x.name + '  ' + x.url + '  (newest story ' + x.days + ' days old)');
  const j = arg('--json'); if (j) fs.writeFileSync(j, JSON.stringify({ at: new Date().toISOString(), sites: out }, null, 1));
})();
