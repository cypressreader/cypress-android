/* AWKWARD ISSUES - the shapes a real edition takes that a tidy one never shows.
 *
 * 28 November 2026: every layout check passed on the day's issue, and the first REVIEWED issue was refused,
 * because reviewing makes an issue thin and pictured and the checks had only ever met a full one with few
 * pictures. The app was right and the check was wrong that time; the next time it may be the app. So the
 * live issue is bent into each hard shape on purpose and every one is checked (tests/layout/grid.js).
 *
 *   node tests/layout/issues.js --out dir     # writes one world-edition json per shape into dir
 *   require('./issues').shapes(edition)       # { name: edition }
 *
 * Nothing here is published. Add a shape when a real issue breaks a page in a way none of these would have.
 */
const fs = require('fs'), path = require('path');
const clone = o => JSON.parse(JSON.stringify(o));
const PH = { url: 'https://images.example.org/standin-1600.jpg', credit: 'Stand-in Agency', w: 1600, h: 1000, clear: ['logo', 'text', 'child', 'body', 'grief', 'mugshot'], by: 'tests/layout/issues.js', people: false };
const each = (f, fn) => { for (const e of f.editions || []) { e.sections = (e.sections || []).filter(s => (s.stories || []).length); fn(e) } return f };
/* A REAL picture, so the rows are measured on a real file - but made editorially neutral like PH before it is
   copied onto EVERY story. The borrowed one keeps whatever `people` that day's reviewer happened to set, and
   the app refuses a photograph on a story that names someone accused unless the picture says `people:false`.
   On 1 Dec 2026 the borrowed photo had no `people` and the day's issue carried "Ex-president Duterte pleads
   not guilty": the app rightly refused it on three widths and the row failed on the news of the day rather
   than on anything about the layout, which is the one thing this fixture must never do. */
const photoOf = f => { for (const e of f.editions || []) for (const s of e.sections || []) for (const t of s.stories || []) if (t.photo && t.photo.url) return Object.assign({}, t.photo, { clear: PH.clear, people: false }); return PH };
/* bare = every PICTURE missing (photos, paintings, inline pictures: what a phone can fail to download). A plate is set in type
   (scripts/edition/plate.js) and ships inside the issue, so it cannot go missing; stripping it too (8 Dec) made a page no reader can
   see - on 10 Dec a lone Long read story whose only visual was a number plate, which the build had passed because of that plate. */
const bare = t => { delete t.photo; delete t.art; delete t.inline; return t };
const fixLead = e => { if (e.cover) e.cover.lead = [0, 0] };
const SHAPES = {
  /* what a reviewed issue looks like: few stories, most sections one deep, and the leads pictured */
  thin(f) { const ph = photoOf(f); let k = 0; return each(f, e => { e.sections = e.sections.filter((s, i) => i % 2 === 0 || i < 3);
    for (const s of e.sections) { s.stories = s.stories.slice(0, k++ % 3 === 0 ? 2 : 1); s.stories[0].photo = Object.assign({}, ph, k % 2 ? {} : { credit: s.stories[0].o }) } fixLead(e) }) },
  /* a build nobody has reviewed: not one picture anywhere, and no cover picture */
  bare(f) { return each(f, e => { for (const s of e.sections) s.stories.forEach(bare); if (e.cover) { delete e.cover.photo; delete e.cover.art; delete e.cover.draw; delete e.cover.frame } }) },
  /* the opposite: every story has a photograph, and every other credit is a long caption */
  pictures(f) { const ph = photoOf(f); let k = 0; return each(f, e => { for (const s of e.sections) for (const t of s.stories) { delete t.art;
    t.photo = Object.assign({}, ph, k++ % 2 ? { credit: 'A long line of description that a publisher filed where the credit belongs, naming the place, the day and the agency that took it' } : {}) }
    if (e.cover) { e.cover.photo = Object.assign({}, ph, { w: 1600, h: 1000 }); delete e.cover.frame } }) },
  /* very long words in a small issue (30 Dec 2026: 'underestimati-ng' at the largest text size, on an opened story) */
  words(f) { const T = ['You are underestimating your “self”', 'Telecommunications regulators warn of misunderstandings', 'Internationalization, explained', 'Disproportionately expensive']; let k = 0; return each(f, e => { e.sections = e.sections.slice(0, 3); for (const s of e.sections) { s.stories = s.stories.slice(0, 2); for (const t of s.stories) t.t = T[k++ % 4] } }) },
  /* headlines and summary lines as long as publishers really write them */
  long(f) { const more = ' as ministers, regulators and the companies involved argue over who should pay for it and how soon'; return each(f, e => { for (const s of e.sections) for (const t of s.stories) {
    t.t = String(t.t || '') + more; t.dek = (t.dek ? t.dek + ' ' : '') + 'A second sentence follows the first, and a third after that, because some desks file a whole paragraph where one line was asked for.' } }) },
  /* THE EDITING DESK'S LINES (6 Dec 2026): every story carries a 40-word line written by the desk and its label, the
     longest the checker lets through, where many feed summaries are half that; a few carry 'the story so far' */
  lines(f) { let k = 0; return each(f, e => { for (const s of e.sections) for (const t of s.stories) {
    t.sum = 'Ministers from fourteen countries agreed in Geneva on Saturday to share the cost of rebuilding the flooded rail line, after two days of talks that regulators, unions and the three companies involved had each warned could still fail.';
    t.sumN = 2 + k++ % 50; if (k % 4 === 0) t.sofar = ['The line closed after the floods.', 'Talks opened in Geneva.'] } }) },
  /* every section exactly one story, pictured and not, in turn: the one-opener-across-both-pages form on every spread */
  single(f) { const ph = photoOf(f); let k = 0; return each(f, e => { for (const s of e.sections) { s.stories = s.stories.slice(0, 1); bare(s.stories[0]); if (k++ % 2 === 0) s.stories[0].photo = Object.assign({}, ph) } fixLead(e) }) },
  /* A STORY THAT CARRIES ITS OWN PICTURES (1 Dec 2026). Nothing here ever set `inline`, so the pages that
     hold pictures INSIDE a story had never been laid out by any check - which is how the three-picture cap
     could be lifted with no row able to see it. The gallery is the sharp case: twelve pictures one caption
     apart, in a section that used to be allowed none. Two ordinary stories get three each, because the rule
     now runs in every section and a news page with pictures in its body is new too. */
  carried(f) { const ph = photoOf(f); let k = 0;
    const inl = (t, n, step) => { t.inline = Array.from({ length: n }, (_, i) => Object.assign({}, ph,
      { after: 1 + i * step, credit: i % 2 ? 'A caption the publisher filed under the picture, naming the place, the day and the agency whose photographer took it' : 'Stand-in Agency' })); return t };
    return each(f, e => { for (const s of e.sections) for (const t of s.stories) {
      if (s.name === 'In pictures') inl(t, 12, 1);
      else if (k++ % 4 === 0) inl(t, 3, 2) } fixLead(e) }) },
  /* the full book of 29 November 2026: eighteen sections and thirty-three stories and more, so the Contents has to
     carry sixteen-plus rows in the room eleven took. Sections that do not exist yet are made from the ones that do. */
  full(f) { const WANT = [['Home', 5], ['World', 5], ['Around the world', 7], ['America', 3], ['Business', 3], ['Science & Health', 3], ['Tech', 3], ['Culture', 3], ['Review', 1], ['Explainer', 1], ['Sport', 1], ['Food', 1], ['Nature & Environment', 2], ['Life', 1], ['In pictures', 1], ['From the archive', 1], ['Obituary', 1], ['Long read', 1], ['Ideas', 1], ['Back page', 1]];
    let k = 0; return each(f, e => { const have = new Map(e.sections.map(s => [s.name, s])), pool = e.sections.flatMap(s => s.stories), us = have.has('Home') || !have.has('Around the world');
      e.sections = WANT.filter(([n]) => (us ? n !== 'Around the world' && n !== 'America' : n !== 'Home' && n !== 'World')).map(([n, c]) => { const s = have.get(n) || { name: n, stories: [] };
        while (s.stories.length < c) { const t = clone(pool[k % pool.length]); t.l = t.l + '#full' + (k++); if (s.stories.length) bare(t); s.stories.push(t) } s.stories = s.stories.slice(0, c); return s }); fixLead(e) }) },
};
const shapes = edition => Object.fromEntries(Object.entries(SHAPES).map(([n, fn]) => { const f = fn(clone(edition)); f.rev = new Date().toISOString(); return [n, f] }));
module.exports = { shapes, names: Object.keys(SHAPES) };
if (require.main === module) {
  const i = process.argv.indexOf('--out'), out = i > 0 ? process.argv[i + 1] : null;
  if (!out) { console.log('need --out <dir>'); process.exit(1) }
  const src = path.resolve(__dirname, '../../www/world-edition.json'), ed = JSON.parse(fs.readFileSync(src, 'utf8'));
  fs.mkdirSync(out, { recursive: true });
  for (const [n, f] of Object.entries(shapes(ed))) { fs.writeFileSync(path.join(out, n + '.json'), JSON.stringify(f));
    console.log(n.padEnd(9), (f.editions || []).map(e => (e.sections || []).reduce((a, s) => a + s.stories.length, 0) + ' stories').join(' / ')) }
}
