/* THE GRID - every page, on purpose, in the situations a tidy check never tries.
 *
 * tests/layout/check.js walks one issue at standard text in daylight. Every layout bug David found on
 * 28 November 2026 lived somewhere else: larger text on the phone, a short fold screen, a thin reviewed
 * issue, night. This runs the same check across those situations and across the awkward issues of
 * tests/layout/issues.js. It is not the full product of everything (that would take half a day); each row
 * pairs an issue shape with the text size, light and screens most likely to break it. A situation a real
 * bug came from gets a row here - that is the rule (CLAUDE.md section 3).
 *
 *   node tests/layout/grid.js                 # every row, two at a time (about an hour)
 *   node tests/layout/grid.js --jobs 1        # one at a time
 *   node tests/layout/grid.js --row thin      # only rows whose name contains "thin"
 *   node tests/layout/grid.js --list          # the rows as JSON (the phone build's matrix reads this)
 *
 * Exit 0 only if every row found 0 problems. Screenshots of each row land in layout-out/<row>/.
 */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const { shapes } = require('./issues');
const ROWS = [
  { name: 'live-standard-day',  issue: 'live',     zoom: 1,    night: 0, widths: 'cover,phone,fold' },
  { name: 'live-large-night',   issue: 'live',     zoom: 1.15, night: 1, widths: 'phone,fold' },
  { name: 'words-double-day',   issue: 'words',    zoom: 2,    night: 0, widths: 'small,phone' },
  { name: 'words-xlarge-day',   issue: 'words',    zoom: 1.3,  night: 0, widths: 'foldshort' },
  { name: 'live-xlarge-day',    issue: 'live',     zoom: 1.3,  night: 0, widths: 'phone,foldshort' },
  { name: 'live-double-day',    issue: 'live',     zoom: 2,    night: 0, widths: 'phone' },/* the largest size Android offers (22 Dec 2026) */
  { name: 'thin-large-day',     issue: 'thin',     zoom: 1.15, night: 0, widths: 'cover,phone,fold,foldshort' },
  { name: 'bare-standard-night',issue: 'bare',     zoom: 1,    night: 1, widths: 'cover,fold' },
  { name: 'pictures-large-day', issue: 'pictures', zoom: 1.15, night: 0, widths: 'small,phone,fold' },
  { name: 'long-xlarge-night',  issue: 'long',     zoom: 1.3,  night: 1, widths: 'cover,phone' },
  { name: 'single-standard-day',issue: 'single',   zoom: 1,    night: 0, widths: 'phone,fold,foldshort' },
  { name: 'full-large-day',     issue: 'full',     zoom: 1.15, night: 0, widths: 'small,phone,fold,foldshort' },
  { name: 'carried-large-day',  issue: 'carried',  zoom: 1.15, night: 0, widths: 'small,phone,fold,foldshort' },
  { name: 'live-sideways-day',  issue: 'live',     zoom: 1,    night: 0, widths: 'sideways' },/* a tablet held sideways: list pages were shrunk to 58% (25 Dec 2026) */
  { name: 'full-sideways-large',issue: 'full',     zoom: 1.15, night: 1, widths: 'sideways' },
  { name: 'lines-large-day',    issue: 'lines',    zoom: 1.15, night: 0, widths: 'small,phone,fold,foldshort' },
];
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null };
if (process.argv.includes('--list')) { console.log(JSON.stringify(ROWS.map(r => r.name))); process.exit(0) }
const only = arg('--row'), jobs = Math.max(1, +(arg('--jobs') || 2)), rows = ROWS.filter(r => !only || r.name.includes(only));
if (!rows.length) { console.log('no row matches "' + only + '"'); process.exit(1) }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'we-grid-'));
const live = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../www/world-edition.json'), 'utf8')), all = Object.assign({ live }, shapes(live));
for (const [n, f] of Object.entries(all)) fs.writeFileSync(path.join(tmp, n + '.json'), JSON.stringify(f));
const run = r => new Promise(res => { const out = path.resolve('layout-out', r.name), log = path.join(tmp, r.name + '.log');
  const env = Object.assign({}, process.env, { EDITION: path.join(tmp, r.issue + '.json'), TEXTZOOM: String(r.zoom), NIGHT: r.night ? '1' : '', WIDTHS: r.widths, OUT: out });
  const t0 = Date.now(), p = spawn(process.execPath, [path.join(__dirname, 'check.js')], { env }); let buf = '';
  p.stdout.on('data', d => buf += d); p.stderr.on('data', d => buf += d);
  p.on('close', code => { fs.writeFileSync(log, buf); const probs = buf.split('\n').filter(l => /^- \*\*/.test(l) && !/^- \*\*note\*\*/.test(l))/* a note is not a fault: check.js passes a page with notes (a picture the app rightly refused, a story the harness could not open) and so does the grid (9 Dec 2026: 1.482's build stopped on seven rows of notes alone) */, ran = /\d+ pages/.test(buf);
    res({ r, code, probs, ran, mins: ((Date.now() - t0) / 6e4).toFixed(1), log }) }) });
(async () => { const q = rows.slice(), done = []; console.log('the grid: ' + rows.length + ' row(s), ' + jobs + ' at a time\n');
  await Promise.all(Array.from({ length: jobs }, async () => { for (let r; (r = q.shift());) { const x = await run(r); done.push(x);
    console.log((x.ran && !x.probs.length ? 'ok   ' : 'FAIL ') + r.name.padEnd(22) + (x.ran ? x.probs.length + ' problem(s)' : 'DID NOT RUN (exit ' + x.code + ')') + '  ' + x.mins + ' min');
    for (const l of x.probs.slice(0, 12)) console.log('       ' + l.slice(0, 230)); if (x.probs.length) { const t = fs.readFileSync(x.log, 'utf8'), i = t.indexOf('PICTURE TRAFFIC'); if (i >= 0) console.log(t.slice(i, i + 9000)) } if (!x.ran) console.log('       see ' + x.log) } }));
  const bad = done.filter(x => !x.ran || x.probs.length);
  console.log('\n' + (bad.length ? bad.length + ' of ' + done.length + ' rows FAILED: ' + bad.map(x => x.r.name).join(', ') : 'all ' + done.length + ' rows clean'));
  process.exit(bad.length ? 1 : 0) })();
