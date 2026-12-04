/* The speed limit (David 2026-12-04, e6): 'a build that is slower does not go out'.
   Runs the timing tool on the slowed-down phone and compares what a reader feels - how long until the first
   story card, until a story's words show, until a story closes, the worst frame while turning a page -
   with the ceilings in limits.json. A breach is measured a second time before it counts, because one run
   on a shared build machine can be unlucky. `node tools/perf/limit.js` ; `--set` prints fresh ceilings
   (measured x 1.6) to paste into limits.json after a deliberate change. */
const {execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
const LIM=JSON.parse(fs.readFileSync(path.join(__dirname,'limits.json'),'utf8'));
const PICK={'cold start (stored stories)':['firstCardMs'],'open a story (first time)':['textShownMs'],'open the same story again':['textShownMs'],'next story (swipe to next)':['textShownMs'],'close the story':['ms'],'switch back to Daily':['ms'],'turn page 1':['maxFrameMs'],'turn page 2':['maxFrameMs'],'turn page 3':['maxFrameMs']};
function run(){const out=execFileSync('node',[path.join(__dirname,'perf.js')],{encoding:'utf8',env:Object.assign({},process.env,{VW:'phone'}),maxBuffer:1<<26,timeout:15*6e4});const m={};
 for(const l of out.split('\n')){const x=l.match(/^== (.+?) (\{.*\})\s*$/);if(!x||!PICK[x[1]])continue;let o;try{o=JSON.parse(x[2])}catch(e){continue}for(const k of PICK[x[1]])if(typeof o[k]==='number')m[x[1]+' / '+k]=o[k]}return m}
const over=m=>Object.keys(LIM).filter(k=>!(k in m)||m[k]>LIM[k]);
let m=run();
if(process.argv.includes('--set')){const o={};for(const k in m)o[k]=Math.ceil(m[k]*1.6/10)*10;console.log(JSON.stringify(o,null,1));process.exit(0)}
let bad=over(m);if(bad.length){console.log('over the limit, measuring again: '+bad.join('; '));const m2=run();for(const k in m2)m[k]=Math.min(m[k]==null?1e9:m[k],m2[k]);bad=over(m)}
for(const k in LIM)console.log((bad.includes(k)?'FAIL ':'ok   ')+k+': '+(k in m?m[k]:'not measured')+' ms (limit '+LIM[k]+')');
process.exit(bad.length?1:0);
