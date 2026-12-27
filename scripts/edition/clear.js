/* World Edition, pass 4c: write the clearance an eye has given, into the edition.
 *
 * David, 2026-11-27: "Can't we develop an AI or rules that do the eye picking for us? I mean if muse can do it
 * and it's an AI why can't we make something similar?" He is right, and most of it was already built: photos.js
 * lays every candidate out as a numbered contact sheet so the looking is one glance instead of forty, and the
 * twice-daily task is already a session that opens drawings and rejects them by written rules. The only piece
 * missing was the one that takes a verdict and writes it down. This is that piece.
 *
 * THE SIX MARKS AND WHAT THEY MEAN ARE AT THE TOP OF photos.js. Read them there; they are not repeated here,
 * because a rule written twice is a rule that drifts.
 *
 * HOW IT IS MEANT TO BE USED, and the order matters:
 *   1. photos.js writes photos.json (numbered candidates) and contact.png (the sheet).
 *   2. An eye - a session, MJ, David - OPENS contact.png and looks at every numbered picture.
 *   3. That eye writes a verdicts file: { "3": {"ok": true, "people": false},
 *                                         "7": {"ok": false, "why": "a crying relative at a graveside"} }
 *      `ok` means all six marks pass. Anything uncertain is `ok: false` with a reason - the bias is written
 *      into photos.js and it is not symmetric: a bare page is the correct outcome when in doubt.
 *   4. This writes the cleared ones into the edition and says what it did. A candidate marked `inline` by
 *      photos.js joins the story's `inline` list (the pictures inside a long read) instead of becoming its
 *      opener; the whole list is rewritten each run, so clearing the same picture twice cannot double it.
 *
 * IT REPORTS BY DEFAULT AND WRITES ONLY WITH --write. The first rounds are meant to be read by a person before
 * anything is written, which is how the drawings were introduced.
 *
 * WHAT IT REFUSES TO DO, so that a mistake upstream cannot become a published face:
 *   - no verdict for a number, or `ok` is not exactly true  -> not cleared;
 *   - a verdict for a number that is not in photos.json     -> an error, nothing is written;
 *   - a candidate whose story is not in the edition         -> skipped and named;
 *   - a candidate with no credit, or under 600px            -> not cleared, because the app would refuse it
 *     anyway and a mark that does nothing is a lie in the file.
 *
 *   node scripts/edition/clear.js --photos tmp/photos/photos.json --verdicts v.json
 *   node scripts/edition/clear.js --photos tmp/photos/photos.json --verdicts v.json --write
 */
const fs = require('fs'), path = require('path'), ED = require('./twin');

const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null };
const WRITE = process.argv.includes('--write');
const GIVEN = arg('--edition');
const EDITION = GIVEN || ED.live();
const PHOTOS = arg('--photos'), VERDICTS = arg('--verdicts');
const BY = arg('--by') || 'Claude, looked at each one';
const MARKS = ['logo', 'text', 'child', 'body', 'grief', 'mugshot'];
const SM = 600;

/* --recheck: IS EVERY CLEARED PICTURE STILL THERE? (review of 2026-11-27.) A picture is shown from the
   publisher's own address and never copied, so one that was looked at and cleared in the morning can be moved
   or deleted by the afternoon, and the page silently goes bare with a credit under nothing. This asks each
   address again and takes the picture off the story when it no longer answers with an image; the app then
   falls back to a drawing, a plate or type, exactly as if it had never had one. Reports by default, like
   everything else here; --write to act. It needs neither --photos nor --verdicts. */
if (process.argv.includes('--recheck')) {
  (async () => {
    const d = JSON.parse(fs.readFileSync(EDITION, 'utf8')); let gone = 0, seen = 0;
    /* ONLY A DEFINITE 'NOT THERE' REMOVES A PICTURE. The first cut treated anything but a clean image reply as
       gone, and reported two live BBC photographs missing: the BBC's picture host answers 403 to a data centre
       and serves the same file to a phone without complaint. A refusal, a rate limit, a timeout or a server
       error all mean 'could not tell from here', and a picture nobody could check stays exactly where it is.
       404 and 410 are the publisher saying it is gone. */
    const alive = async u => { for (const method of ['HEAD', 'GET']) { try {
      const r = await fetch(u, { method, redirect: 'follow', signal: AbortSignal.timeout(12000), headers: { 'user-agent': 'Mozilla/5.0', accept: 'image/*,*/*' } });
      if (r.status === 404 || r.status === 410) return false;
      if (r.ok) return true } catch (e) {} } return true };
    for (const e of d.editions || [d]) {
      for (const sec of e.sections || []) for (const st of sec.stories || []) {
        if (st.photo && st.photo.url) { seen++; if (!await alive(st.photo.url)) { gone++; console.log('  gone  ' + String(st.t).slice(0, 60)); if (WRITE) delete st.photo } }
        if (Array.isArray(st.inline)) { const keep = []; for (const ph of st.inline) { seen++; if (await alive(ph.url)) keep.push(ph); else { gone++; console.log('  gone  (inside) ' + String(st.t).slice(0, 52)) } } if (WRITE) { if (keep.length) st.inline = keep; else delete st.inline } }
      }
      if (e.cover && e.cover.photo && e.cover.photo.url) { seen++; if (!await alive(e.cover.photo.url)) { gone++; console.log('  gone  the cover photograph'); if (WRITE) e.cover.photo = null } }
    }
    console.log(seen + ' cleared picture' + (seen === 1 ? '' : 's') + ' asked for again, ' + gone + ' no longer there');
    if (WRITE && gone) { d.rev = new Date().toISOString(); ED.write(EDITION, d); /* the pair never parts, and a fixture touches neither live copy: scripts/edition/twin.js */ console.log('written, issue stamped ' + d.rev) }
    else if (gone) console.log('nothing written (no --write)');
  })(); return }
if (!PHOTOS || !VERDICTS) { console.error('need --photos photos.json and --verdicts v.json'); process.exit(1) }
const pj = JSON.parse(fs.readFileSync(PHOTOS, 'utf8'));
const vs = JSON.parse(fs.readFileSync(VERDICTS, 'utf8'));
const cands = new Map((pj.photos || []).map(p => [String(p.no), p]));

/* a verdict about a picture that is not on the sheet means the sheet and the looking have come apart: stop */
const stray = Object.keys(vs).filter(k => !cands.has(String(k)));
if (stray.length) { console.error('verdicts for pictures that are not in photos.json: ' + stray.join(', ') + ' - nothing written'); process.exit(1) }

const d = JSON.parse(fs.readFileSync(EDITION, 'utf8'));
const byLink = new Map();
for (const e of (d.editions || [d])) for (const s of (e.sections || [])) for (const st of (s.stories || [])) {
  if (!byLink.has(st.l)) byLink.set(st.l, []);
  byLink.get(st.l).push(st);
}

let cleared = 0, refused = 0, skipped = 0;
/* the pictures inside a story are collected first and written as one list, so a second run replaces that
   list rather than adding the same picture to it again */
const inside = new Map(), okNo = new Set(), goneNo = new Set();
for (const [no, c] of cands) {
  const v = vs[no] || vs[String(no)];
  const name = '#' + no + ' ' + String(c.title || '').slice(0, 44);
  if (!v || v.ok !== true) { refused++; console.log('  --  ' + name + ': ' + ((v && v.why) || 'no verdict')); continue }
  /* not a photograph of this story (photos.js, "one question before the six"): refused whatever `ok` says, so a
     verdict that passed the six marks but noted a stock image or a render cannot slip through */
  if (v.photo === false) { refused++; console.log('  --  ' + name + ': not a photograph of this story' + (v.why ? ' (' + v.why + ')' : '')); continue }
  /* A CREDIT THAT IS NOT A CREDIT. Issue No. 4 printed "Photo: CHER ON A GRAY BACKGROUND" and "Photo: RIPPLED TAN
     SAND AND ROCK ON THE SLOPE OF MOUNT SHARP ON MARS" - the picture's description - and one that was the
     story's own headline. A credit names who made or supplied the picture. One that reads like a description
     (a long lower-case phrase with no name in it) or repeats the headline falls back to the outlet's name,
     which is at least true: the publisher supplied it. */
  { const cr = String(c.credit || '').trim(), low = x => String(x || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const looksLikeCaption = cr.split(/\s+/).length > 7 || low(cr) === low(c.title) || (low(c.title).length > 20 && low(cr).startsWith(low(c.title).slice(0, 20))) || /^(a|an|the)\s/i.test(cr) || /\b(on a|in front of|depicting|showing|illustration of)\b/i.test(cr);
    if (looksLikeCaption && !/\b(getty|reuters|ap photo|afp|epa|shutterstock|alamy|nasa|esa|courtesy|\u00a9|cc by|via)\b/i.test(cr)) c.credit = String(c.outlet || c.o || '').trim() || cr; }
  /* a news agency's photograph never prints (cover.js AGENCY; photos.js already leaves them off the sheet - this
     catches an old photos.json): clearing one would only be a mark the app ignores */
  if (require('./cover').agency({ credit: c.credit, url: c.url })) { refused++; console.log('  --  ' + name + ': a news agency\'s photograph (' + String(c.credit).slice(0, 50) + '), which the app never prints'); continue }
  if (!String(c.credit || '').trim()) { refused++; console.log('  --  ' + name + ': cleared, but it has no credit, so the app would refuse it'); continue }
  if (Math.max(+c.w || 0, +c.h || 0) < SM) { refused++; console.log('  --  ' + name + ': cleared, but it is only ' + c.w + 'x' + c.h); continue }
  const sts = byLink.get(c.link);
  if (!sts || !sts.length) { skipped++; goneNo.add(no); console.log('  ??  ' + name + ': its story is not in the edition any more'); continue }
  const photo = { url: c.url, credit: String(c.credit).trim(), w: +c.w, h: +c.h, clear: MARKS.slice(), by: BY, ...(+c.kb ? { kb: +c.kb } : {}) };
  if (v.people === false) photo.people = false;
  /* the eye's score and its word on the cover (photos.js, 'THE SCORE AND THE COVER'); cover.js reads both */
  if (Number.isInteger(v.q) && v.q >= 1 && v.q <= 5) photo.q = v.q;
  if (v.cover === false || c.uncredited) photo.cover = false;/* nobody is named under it on the publisher's page (credit.js): it may print inside, never on the cover */
  /* where the subject is, in percent from the left and the top (photos.js, 'WHERE TO CROP'): the app crops around it; left out, it keeps the upper middle */
  if (Array.isArray(v.focus) && v.focus.length === 2 && v.focus.every(n => typeof n === 'number' && n >= 0 && n <= 100)) photo.focus = v.focus.map(Math.round);
  /* every face in the frame, as boxes in percent [left, top, right, bottom] (photos.js, 'EVERY FACE'): the cover melt keeps them all whole and clear of words, or keeps the framed cover. A bad box drops the lot rather than half of them, since a missing face is the one that ends up under a headline */
  if (Array.isArray(v.faces) && v.faces.length) {
    const ok = v.faces.length <= 6 && v.faces.every(b => Array.isArray(b) && b.length === 4 && b.every(n => typeof n === 'number' && n >= 0 && n <= 100) && b[2] > b[0] && b[3] > b[1]);
    if (ok) photo.faces = v.faces.map(b => b.map(Math.round)); else console.log('  !!  ' + name + ': its faces were not four numbers 0-100 each (left, top, right, bottom), so none were written');
  }
  if (c.kind === 'inline') {
    photo.after = +c.after || 0;
    if (!inside.has(c.link)) inside.set(c.link, []);
    inside.get(c.link).push(photo);
  } else sts.forEach(st => { st.photo = photo });
  cleared++; okNo.add(no);
  console.log('  ok  ' + name + (c.kind === 'inline' ? '  (inside the story, after paragraph ' + photo.after + ')' : '')
    + (v.people === false ? '  (nobody identifiable)' : ''));
}

for (const [link, list] of inside) (byLink.get(link) || []).forEach(st => { st.inline = list });

console.log('\n' + cleared + ' cleared, ' + refused + ' not cleared' + (skipped ? ', ' + skipped + ' whose story has gone' : ''));
/* EACH OUTLET'S RUNNING TALLY (expert review x15, 12 Dec 2026): of the pictures looked at, how many cleared. pick.js
   reads it: when two outlets on the same desk carry the same story, the one whose photographs usually clear is
   printed, so fewer pages end up drawn. Halved once an outlet passes 40 looks, so it follows a newsroom that changes. */
const TALLY = arg('--tally') || path.resolve(__dirname, '../../.github/edition/photo-tally.json');
let tally = {}; try { tally = JSON.parse(fs.readFileSync(TALLY, 'utf8')) } catch (e) {}
for (const [no, c] of cands) {
  const o = String(c.outlet || c.o || '').trim();
  if (!o || goneNo.has(no) || !(vs[no] || vs[String(no)])) continue;
  const t = tally[o] || (tally[o] = [0, 0]);
  t[0]++; if (okNo.has(no)) t[1]++;
  if (t[0] > 40) { t[0] = Math.round(t[0] / 2); t[1] = Math.round(t[1] / 2) }
}
if (WRITE && (!GIVEN || arg('--tally'))) { try { fs.writeFileSync(TALLY, JSON.stringify(tally, null, 0).replace(/\],/g, '],\n')) } catch (e) { console.log('could not write the photo tally (' + e.message + ')') } }

if (!WRITE) { console.log('nothing written (pass --write)'); process.exit(0) }
if (!cleared) { console.log('nothing to write'); process.exit(0) }
/* the rev stamp, or the correction never travels to a phone that already holds today's issue */
d.rev = new Date().toISOString();
ED.write(EDITION, d);/* the pair never parts, and a fixture touches neither live copy: scripts/edition/twin.js */
console.log('written, issue stamped ' + d.rev);
