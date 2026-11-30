/* THE VOICE'S WORD LIST FOR ONE ISSUE (David, 30 Nov 2026: 'are we making sure to teach the TTS the right way to
 * pronounce words and phrases while also giving it the right prosody?' - then 'Yes do both').
 *
 * The phone reads a story with one of two voices, and both pass every line through the same swap list first: the
 * reader's own "Fix how words are said" entries, and - from this - the issue's own. Two kinds of entry, each a pair
 * [as printed, as said]:
 *   say  - names, places, foreign words and brand names the voices do not know: ["Feijóo", "fay-HOH-oh"]
 *   read - text the reading rules get wrong:           ["$83.5M", "83.5 million dollars"], ["27.04", "twenty-seven oh four"]
 * The editor writes them while reading (STYLEBOOK.md section 8); this checks them and writes them into the issue.
 * The reader's own entries always win over the issue's.
 *
 *   node scripts/edition/say.js --edition docs/app/world-edition.json --list say.json [--gathered got.json]           # check
 *   node scripts/edition/say.js --edition docs/app/world-edition.json --list say.json [--gathered got.json] --write   # write
 *   node scripts/edition/say.js --selfcheck
 *
 * RULES (a pair that breaks one is refused and named; the rest are written):
 *   - the printed side must appear in this issue - a headline, a summary line, or (with --gathered) a story's text;
 *     a list is about this issue, not a dictionary;
 *   - printed side 1-40 characters, said side 1-80, no tabs or line breaks; the said side is plain words: letters,
 *     digits, spaces, hyphens, apostrophes and . , only - no markup, no phonetic alphabet;
 *   - at most 120 'say' and 60 'read' entries; the same printed word twice keeps the first.
 */
const fs = require('fs'), path = require('path');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null };
const DOCS = path.resolve(__dirname, '../../docs/app/world-edition.json'), WWW = path.resolve(__dirname, '../../www/world-edition.json');
const LIM = { say: 120, read: 60 };
const SAID = /^[\p{L}\p{N} '’.,-]+$/u;

function check(f, list, text) {
  const hay = [String(text || '')];
  for (const e of f.editions || []) for (const s of e.sections || []) for (const st of s.stories || []) hay.push(st.t || '', st.h || '', st.dek || '');
  const all = hay.join('\n').toLowerCase(), out = { say: [], read: [] }, refused = [], seen = new Set();
  for (const k of ['say', 'read']) {
    for (const p of (list && list[k]) || []) {
      const w = Array.isArray(p) ? String(p[0] || '').trim() : '', s = Array.isArray(p) ? String(p[1] || '').trim() : '';
      const why = !w || !s ? 'empty' : /[\t\n]/.test(w + s) ? 'a tab or line break' : w.length > 40 ? 'printed side over 40 characters'
        : s.length > 80 ? 'said side over 80 characters' : !SAID.test(s) ? 'said side is not plain words'
        : seen.has(w.toLowerCase()) ? 'listed twice' : !all.includes(w.toLowerCase()) ? 'not in this issue'
        : out[k].length >= LIM[k] ? 'over the ' + LIM[k] + ' limit' : w.toLowerCase() === s.toLowerCase() ? 'said the same as printed' : '';
      if (why) { refused.push({ k, w, s, why }); continue }
      seen.add(w.toLowerCase()); out[k].push([w, s]);
    }
  }
  return { out, refused };
}

if (process.argv.includes('--selfcheck')) {
  let bad = 0; const t = (n, ok) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FAIL ') + n) };
  const f = { editions: [{ sections: [{ stories: [{ t: "Spain's Feijóo leads as polls close", dek: 'The film took $83.5M over the weekend.' }] }] }] };
  const r = check(f, { say: [['Feijóo', 'fay-HOH-oh'], ['Kulthum', 'kul-THOOM'], ['Feijóo', 'again'], ['Spain', '<b>x</b>']], read: [['$83.5M', '83.5 million dollars']] }, 'Fairuz and Umm Kulthum');
  t('a name in the issue is kept', r.out.say.some(p => p[0] === 'Feijóo'));
  t('a name found only in the gathered text is kept', r.out.say.some(p => p[0] === 'Kulthum'));
  t('a word listed twice keeps the first', r.out.say.filter(p => p[0] === 'Feijóo').length === 1 && r.refused.some(x => x.why === 'listed twice'));
  t('markup on the said side is refused', r.refused.some(x => x.w === 'Spain' && x.why === 'said side is not plain words'));
  t('a reading hint is kept', r.out.read.length === 1 && r.out.read[0][1] === '83.5 million dollars');
  t('a word that is not in the issue is refused', check(f, { say: [['Nguyen', 'win']] }, '').refused[0].why === 'not in this issue');
  console.log(bad ? bad + ' case(s) wrong' : 'every case behaved'); process.exit(bad ? 1 : 0);
}

const ED = arg('--edition') || WWW, LIST = arg('--list'), GOT = arg('--gathered'), WRITE = process.argv.includes('--write');
if (!LIST) { console.error('need --list say.json  ({"say":[["Feijóo","fay-HOH-oh"]],"read":[["$83.5M","83.5 million dollars"]]})'); process.exit(1) }
const f = JSON.parse(fs.readFileSync(ED, 'utf8')), list = JSON.parse(fs.readFileSync(LIST, 'utf8'));
let text = '';
if (GOT) try { text = (JSON.parse(fs.readFileSync(GOT, 'utf8')).kept || []).map(k => k.text || '').join('\n') } catch (e) { console.error('could not read ' + GOT + ' - checking against headlines and summaries only') }
const { out, refused } = check(f, list, text);
for (const x of refused) console.log('  --  [' + x.k + '] ' + x.w + ' -> ' + x.s + '  -  ' + x.why);
console.log('kept ' + out.say.length + ' pronunciations and ' + out.read.length + ' reading hints, refused ' + refused.length);
if (!WRITE) { console.log('(nothing written - add --write)'); process.exit(0) }
f.say = out.say; f.read = out.read; f.rev = new Date().toISOString();
const s = JSON.stringify(f, null, 1);
fs.writeFileSync(ED, s);
/* the two copies never part (see edit.js): writing either one writes its twin */
for (const twin of [DOCS, WWW]) if (path.resolve(ED) !== twin && (path.resolve(ED) === DOCS || path.resolve(ED) === WWW)) fs.writeFileSync(twin, s);
console.log('written, rev ' + f.rev);
