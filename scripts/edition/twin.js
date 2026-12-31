/* THE TWO COPIES OF AN ISSUE, AND WHY THEY MUST NEVER PART.
 *
 * An issue lives in two files: `www/world-edition.json` (what the page checks and the local app read) and
 * `docs/app/world-edition.json` (the deployed copy, and the one a review works on). Every pass that edits an
 * issue in place used to decide for itself which of the two it was writing, and they drifted. Three accidents,
 * each of which this file exists to prevent:
 *
 *   - 27 Nov 2026: a test run of clear.js with a four-story fixture wrote itself over the live 33-story
 *     deployed copy, and only the uncommitted-changes hook caught it before it was pushed.
 *     SO: a path that is NEITHER live copy never touches either of them.
 *   - 28 Nov 2026: a pass told to work on the deployed copy wrote that one only; the next pass read the www
 *     copy, mirrored it back, and silently undid a whole reading pass.
 *     SO: writing either live copy writes both.
 *   - 30 Nov 2026 (found by the reviewer itself, in its own note): it deleted a drawing it had rejected from
 *     the deployed copy by hand, then the plates pass read the STALE www copy and put the rejected drawing
 *     back into the issue. Six page problems, caught only because the page check runs last.
 *     SO: a pass that was given no edition reads the copy a review edits - the deployed one.
 *
 * `live()` is the copy to read when the caller named none; `write()` keeps the pair identical.
 */
const fs = require('fs'), path = require('path');

const DOCS = path.resolve(__dirname, '../../docs/app/world-edition.json');
const WWW = path.resolve(__dirname, '../../www/world-edition.json');

/* is this path one of the two live copies? A fixture is not. */
const isLive = p => { const r = path.resolve(p); return r === DOCS || r === WWW };

/* the copy to work on when none was named: the deployed one, because that is what a review edits by hand */
const live = () => fs.existsSync(DOCS) ? DOCS : WWW;

/* Write one file. If it is a live copy, its twin gets the same bytes. A fixture touches neither live copy. */
const write = (p, obj) => {
 /* the lines a site repeats in every story travel with the issue (scripts/rules/lines.json; the app's cleaner reads them), so a new one reaches every phone without a new app */
 if (isLive(p) && obj && obj.editions) try { obj.lines = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../rules/lines.json'), 'utf8')) } catch (e) {}
 const s = JSON.stringify(obj, null, 1);
 fs.writeFileSync(p, s);
 if (!isLive(p)) return;
 for (const t of [DOCS, WWW]) if (path.resolve(p) !== t && fs.existsSync(path.dirname(t))) fs.writeFileSync(t, s);
};

module.exports = { DOCS, WWW, isLive, live, write };
