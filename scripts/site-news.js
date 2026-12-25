/* The website's What's New page (docs/whats-new.html) and the quiet version line under the home page's download button.
 *   node scripts/site-news.js 1.509       after that version is out: the phone build runs this itself, so the site never
 *                                         names a version nobody can download yet
 * The words come from whats-new.txt (the notes the app shows); a version's date is the day this first ran for it, kept on the page. */
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..'), PAGE = R + '/docs/whats-new.html', HOME = R + '/docs/index.html', label = process.argv[2];
const L = fs.readFileSync(R + '/whats-new.txt', 'utf8').split('\n'), secs = [];
for (const l of L) { const v = l.trim().match(/^(\d+\.\d+[a-z]?)$/), b = l.match(/^-\s+(.*\S)\s*$/); if (v) secs.push({ v: v[1], b: [] }); else if (b && secs.length) secs[secs.length - 1].b.push(b[1]); }
const at = secs.findIndex(s => s.v === label); if (at < 0) { console.error('whats-new.txt has no section "' + label + '"'); process.exit(1); }
const dates = {}; try { for (const m of fs.readFileSync(PAGE, 'utf8').matchAll(/data-v="([^"]+)" data-d="([^"]+)"/g)) dates[m[1]] = m[2]; } catch (e) {}
dates[label] = dates[label] || new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"([^"]*)"/g, '“$1”').replace(/'/g, '’');
const day = (d, y) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', ...(y ? { year: 'numeric' } : {}), timeZone: 'UTC' });
const ten = secs.slice(0, at + 1).filter(s => s.b.length).slice(-10).reverse();
/* the page wears the Help page's clothes */
const help = fs.readFileSync(R + '/docs/help.html', 'utf8'), head = help.slice(0, help.indexOf('<h1>')), foot = help.slice(help.indexOf('</div></main>'));
fs.writeFileSync(PAGE, head.replace(/<title>[^<]*/, '<title>What’s New | CyPress Reader').replace(/(name="description" content=")[^"]*/, '$1What changed in the latest versions of CyPress Reader.')
  + '<h1>What’s New</h1>\n<p class="lede">The last ten versions, newest first. Updates arrive inside the app.</p>\n'
  + ten.map(s => `<section data-v="${s.v}" data-d="${dates[s.v] || ''}"><h2>${s.v}${dates[s.v] ? ` <span class="small">${day(dates[s.v], 1)}</span>` : ''}</h2>\n<ul>\n${s.b.map(b => '<li>' + esc(b) + '</li>').join('\n')}\n</ul></section>`).join('\n') + '\n' + foot);
const h = fs.readFileSync(HOME, 'utf8'), n = h.replace(/<!--V-->[\s\S]*?<!--\/V-->/, `<!--V-->Version ${label}, ${day(dates[label])}. <a href="whats-new.html">See what’s new</a>.<!--/V-->`);
if (!n.includes('Version ' + label)) { console.error('the home page has no place for the version line'); process.exit(1); }
fs.writeFileSync(HOME, n); console.log('site-news: ' + label + ', ' + ten.length + ' versions on the page');
