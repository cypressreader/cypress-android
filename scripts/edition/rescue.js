/* ONE REFUSED PAGE DROPS ITS SECTION, NOT THE WHOLE ISSUE (David, 2 Dec 2026: 'Yes build A,B,C').
 *
 * The layout check looks at every page and it is right to refuse a bad one. But the workflow then refused the
 * ISSUE: in the first six days of self-publishing the editor's build failed four times, every time at this
 * check, three of them on a single Long read page - and each time the magazine either stayed stale or went out
 * unread with no pictures. The stylebook already says a section running short is a normal day, and the editor
 * has had `edit.js --drop-section` for the same situation since 28 Nov; this gives the BUILD the same move.
 *
 * It reads the check's report. If every failure belongs to a page of a named section, those sections are
 * emptied (edit.js does it, with its own floor of ten stories) and the workflow checks the issue again. If any
 * failure is somewhere a section cannot answer for - the cover, the contents, a page turn, a script error - or
 * more than two sections are at fault, it stops and the issue is refused exactly as before.
 *
 *   node scripts/edition/rescue.js --report <dir>/report.json [--edition f.json]
 * Exit 0: sections dropped, check again. Exit 1: cannot be rescued. Prints what it did, for the run's summary.
 */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const arg=k=>{const i=process.argv.indexOf(k);return i>0?process.argv[i+1]:''};
const REPORT=arg('--report'),GIVEN=arg('--edition'),ROOT=path.resolve(__dirname,'../..');
const EDITION=GIVEN||require('./twin').live();/* the deployed copy, the one a review edits (twin.js) */
let rep,ed;
try{rep=JSON.parse(fs.readFileSync(REPORT,'utf8'));ed=JSON.parse(fs.readFileSync(EDITION,'utf8'))}
catch(e){console.log('RESCUE: cannot read the check\'s report or the issue ('+e.message+'). The issue is refused.');process.exit(1)}
const fails=(rep.failures||[]).filter(f=>f&&f.kind!=='note');
if(!fails.length){console.log('RESCUE: the check found nothing to rescue.');process.exit(0)}
const names=new Set();for(const e of ed.editions||[])for(const sc of e.sections||[])if((sc.stories||[]).length)names.add(sc.name);
/* a section's pages are labelled with its name, or its name and ', continued' */
const sectionOf=f=>{const n=String(f.pageName||'').replace(/,\s*continued$/i,'').trim();return names.has(n)?n:''};
const at=new Map(),lost=[];
for(const f of fails){const n=sectionOf(f);if(n)at.set(n,(at.get(n)||[]).concat(f));else lost.push(f)}
const say=f=>(f.kind||'problem')+' on '+(f.pageName||'page '+(f.page||'?'))+(f.what?': '+String(f.what).slice(0,90):'');
if(lost.length){console.log('RESCUE: not possible. '+lost.length+' problem'+(lost.length===1?' is':'s are')+' not on a section\'s own page ('+say(lost[0])+'). The issue is refused.');process.exit(1)}
if(at.size>2){console.log('RESCUE: not attempted. '+at.size+' sections are at fault ('+[...at.keys()].join(', ')+'); more than two means something larger is wrong. The issue is refused.');process.exit(1)}
for(const [n,fs_] of at){
 try{execFileSync(process.execPath,[path.join(__dirname,'edit.js')].concat(GIVEN?['--edition',GIVEN]:[],['--drop-section',n,'--write']),{stdio:'pipe'})}
 catch(e){console.log('RESCUE: "'+n+'" could not be dropped ('+String((e.stderr||e.message)||'').trim().split('\n').pop()+'). The issue is refused.');process.exit(1)}
 console.log('PUBLISHED WITHOUT '+n+': the layout check refused '+(fs_.length===1?'a page':fs_.length+' pages')+' of it ('+say(fs_[0])+').');
}
process.exit(0);
