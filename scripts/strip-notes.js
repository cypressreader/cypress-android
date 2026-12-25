/* Leaves our own notes out of the copy that goes to readers (about a quarter of the page).
 * Every line stays on its line, so an error report still points at the right place in www/index.html.
 *   node scripts/strip-notes.js <in.html> [<out.html>]      (out = in when left out)
 * The phone build runs it on the page already copied into the Android project; www/index.html keeps every note. */
const fs = require('fs'), acorn = require('acorn');
const [src, out = src] = process.argv.slice(2), html = fs.readFileSync(src, 'utf8');
const gap = c => ' ' + '\n'.repeat((c.match(/\n/g) || []).length);
const css = c => c.replace(/("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|\/\*[\s\S]*?\*\//g, (x, s) => s ? x : gap(x));
const js = c => { const notes = []; acorn.parse(c, { ecmaVersion: 'latest', onComment: notes }); let o = '', at = 0; for (const k of notes) { o += c.slice(at, k.start) + gap(c.slice(k.start, k.end)); at = k.end; } return o + c.slice(at); };
const lean = html.replace(/<!--[\s\S]*?-->|(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2>)/g, (m, open, tag, body, close) => !tag ? gap(m) : tag === 'style' ? open + css(body) + close : / src=| type=(?!["']?(module|text\/javascript))/.test(open) ? m : open + js(body) + close);
if (lean.split('\n').length !== html.split('\n').length) { console.error('strip-notes: the lines moved, nothing written'); process.exit(1); }
fs.writeFileSync(out, lean);
console.log('strip-notes: ' + Math.round(html.length / 1024) + ' KB -> ' + Math.round(lean.length / 1024) + ' KB, ' + html.split('\n').length + ' lines in both');
