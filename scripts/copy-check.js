/* THE READER'S-VOICE CHECK ON RELEASE NOTES (AI-PLAN new idea, David 6 Dec 2026). The notes in whats-new.txt are read by
 * people, on the phone, under "What's new". CLAUDE.md's copy rules: plain language, no jargon (never "RSS" or "rail"),
 * US spelling, no "free" or ads promises, the product is "CyPress Reader". This reads the NEWEST section and fails on a
 * word that breaks one of them. A plain script, so it can be a gate: the phone build runs it.
 *   node scripts/copy-check.js [--all]      (--all reads every section, for a one-time sweep; it only reports)
 */
const fs=require('fs'),path=require('path');
const t=fs.readFileSync(path.resolve(__dirname,'../whats-new.txt'),'utf8'),ALL=process.argv.includes('--all');
const secs=[];let cur=null;for(const l of t.split('\n')){if(/^\d+\.\d+\s*$/.test(l)){cur={v:l.trim(),lines:[]};secs.push(cur)}else if(cur&&l.trim())cur.lines.push(l)}
const RULES=[
 ['jargon',/\b(rss|rail|cache[sd]?|caching|render(s|ed|ing)?|api|ui|ux|json|css|html|javascript|dom|viewport|regex|endpoint|payload|refactor\w*|backend|frontend|async|webview|heuristics?|parser?s?|selectors?|boolean|commit(s|ted)?|repo(sitory)?|debounc\w+|throttl\w+|reflow\w*|repaint\w*|paginat\w+|lazy[- ]load\w*|service worker|localstorage|timeout|fallback|whitelist|blacklist|metadata|thumbnail cache)\b/i],
 ['British spelling',/\b(colou?red|colour\w*|favourit\w+|centre[sd]?|catalogue[sd]?|grey\w*|organis\w+|behaviour\w*|licen[c]e[sd]?\b(?! plate)|recognis\w+|customis\w+|summaris\w+|travell\w+|cancell\w+|programme[sd]?)\b/i],
 ['a promise we do not make',/(?<![-\w])free(?!\s+(of|from|up)\b|[-\w])|\bad-?free\b|\bno ads\b|\bwithout ads\b/i],
 ['the product name',/\bhalcyon reader\b/i]];
let bad=0;for(const s of ALL?secs:secs.slice(-1))for(const l of s.lines)for(const[k,re]of RULES){const m=l.match(re);if(m&&!(k==='British spelling'&&/^colou?red$/i.test(m[0])&&!/colour/i.test(m[0]))){bad++;console.log('FAIL '+s.v+': '+k+' - "'+m[0]+'" in: '+l.trim().slice(0,110))}}
/* every 'Settings, Page' direction in the app names a page that exists (25 Dec 2026: a tip sent people to one that was gone) */
{const app=fs.readFileSync(path.resolve(__dirname,'../www/index.html'),'utf8').replace(/&amp;/g,'&'),pages=[...app.matchAll(/\{id:'[a-z]+',t:'([^']+)'|M\.t='([^']+)'/g)].map(m=>m[1]||m[2]);
 /* the whole name is compared: 'About CyPress' is two words */for(const m of app.matchAll(/Settings, ([A-Z][A-Za-z]+(?: & [a-z]+)?)([^'"<]{0,40})/g))if(!pages.some(p=>(m[1]+m[2]).startsWith(p)&&!/^\w/.test((m[1]+m[2]).slice(p.length)))){bad++;console.log('FAIL Settings has no page called '+m[1])}}
console.log(bad?'copy-check: '+bad+' to reword':'copy-check: the notes for '+(ALL?secs.length+' versions':secs.length?secs[secs.length-1].v:'?')+' read plainly');process.exit(bad&&!ALL?1:0);
