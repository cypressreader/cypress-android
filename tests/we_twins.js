/* THE TWO COPIES OF AN ISSUE NEVER PART (the reviewer's own note, 30 Nov 2026).
 *
 * An issue lives in www/world-edition.json and docs/app/world-edition.json. The reviewer deleted a drawing it
 * had rejected from the deployed copy by hand; the plates pass then read the stale www copy and put the
 * rejected drawing back into the magazine. Six page problems, caught only because the page check runs last.
 * Twice before that, the same class of fault cost a whole reading pass (28 Nov) and very nearly published a
 * four-story test fixture as the live issue (27 Nov).
 *
 * This guards the rule rather than the one page: every pass reads the copy a review edits, writing either live
 * copy writes both, and a fixture path touches neither. The last check is the one that stops the fault coming
 * back a fourth time in a new script - it fails if any pass writes an issue without going through twin.js.
 *
 *   node tests/we_twins.js
 */
const fs = require('fs'), path = require('path');
const ED = require('../scripts/edition/twin');

let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m) }, ok = m => console.log('ok   ' + m);
const read = p => fs.readFileSync(p, 'utf8');

/* the live pair is put back exactly as it was, whatever happens below */
const had = [ED.DOCS, ED.WWW].filter(fs.existsSync).map(p => [p, read(p)]);
const restore = () => { for (const [p, s] of had) fs.writeFileSync(p, s) };
process.on('exit', restore);

try {
  /* 1. the copy a pass works on when it was given none is the DEPLOYED one - the copy a review hand-edits */
  if (fs.existsSync(ED.DOCS) && path.resolve(ED.live()) !== ED.DOCS) bad('a pass given no edition would read ' + ED.live() + ', not the deployed copy');
  else ok('a pass given no edition reads the deployed copy');

  /* 2. writing either live copy writes its twin, both directions */
  if (had.length === 2) {
    for (const [name, target, other] of [['deployed', ED.DOCS, ED.WWW], ['www', ED.WWW, ED.DOCS]]) {
      const mark = 'twin-guard-' + name + '-' + Date.now();
      ED.write(target, { issue: 0, mark });
      const a = read(target), b = read(other);
      if (a !== b) bad('writing the ' + name + ' copy left the two copies different');
      else if (!a.includes(mark)) bad('writing the ' + name + ' copy did not write what it was given');
      else ok('writing the ' + name + ' copy wrote its twin');
      restore();
    }
  } else bad('only ' + had.length + ' of the two live copies exist, so the pair could not be checked');

  /* 3. a fixture touches NEITHER live copy (the 27 Nov accident) */
  const fix = path.join(require('os').tmpdir(), 'we-twin-fixture-' + process.pid + '.json');
  const before = had.map(([p]) => read(p));
  ED.write(fix, { issue: 999, stories: ['a four-story test fixture'] });
  const after = had.map(([p]) => read(p));
  if (!read(fix).includes('999')) bad('a fixture path was not written at all');
  else if (String(before) !== String(after)) bad('writing a fixture changed a live copy - the 27 Nov accident');
  else ok('writing a fixture left both live copies alone');
  fs.unlinkSync(fix);

  /* 4. NO PASS WRITES AN ISSUE BY ITSELF. This is what stops the fault returning in a script written later:
        every write of an edition file must go through twin.js, which holds the rule. compose.js is the one
        exception - it is the pass that creates the pair in the first place, from the picking. */
  const dir = path.resolve(__dirname, '../scripts/edition');
  const offenders = [];
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.js') || f === 'twin.js' || f === 'compose.js') continue;
    const src = read(path.join(dir, f)).replace(/\/\*[\s\S]*?\*\//g, '');
    /* a pass that works out a path to an issue for itself, instead of asking twin.js, is the fault waiting to
       happen again - whatever it then does with it */
    const READERS = ['gather.js', 'pick.js', 'floor.js'];   /* these only READ an issue (they write their own output file) */
    if (/world-edition\.json/.test(src) && !/require\(['"]\.\/twin['"]\)/.test(src) && !READERS.includes(f))
      offenders.push(f + ': works out an issue path for itself instead of asking twin.js');
    for (const line of src.split('\n'))
      if (/fs\.writeFileSync\(\s*(EDITION|ED|DOCS|WWW|TWIN\.DOCS|TWIN\.WWW|_d|_w|docs|www|twin)\b/.test(line))
        offenders.push(f + ': ' + line.trim().slice(0, 90));
  }
  if (offenders.length) { bad(offenders.length + ' pass(es) write an issue without going through twin.js:'); for (const o of offenders) console.log('       ' + o) }
  else ok('every pass writes an issue through twin.js');
} catch (e) { bad('threw ' + (e && e.message || e)) }

console.log(fails ? '\n' + fails + ' FAIL' + (fails > 1 ? 'S' : '') : '\nall ok');
process.exit(fails ? 1 : 0);
