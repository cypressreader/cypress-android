/* The speed limit (David 2026-12-04, e6): 'a build that is slower does not go out'.
   Runs the timing tool on the slowed-down phone AND the unfolded Fold (expert review x17) and compares what a reader
   feels - how long until the first story card, until a story's words show, until a story closes, the worst frame while
   turning a page - with each screen's own ceilings in limits.json (measured + 25%). A breach is measured a second time
   before it counts, because one run on a shared build machine can be unlucky. A screen listed in `report_only` prints
   its result but cannot fail the build. `node tools/perf/limit.js` ; `--set` prints fresh ceilings (measured x 1.25)
   for both screens to paste into limits.json after a deliberate change. `VWS=phone` times one screen only. */
const {execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
const LIM=JSON.parse(fs.readFileSync(path.join(__dirname,'limits.json'),'utf8'));
const PICK={'cold start (stored stories)':['firstCardMs'],'open a story (first time)':['textShownMs'],'open the same story again':['textShownMs'],'next story (swipe to next)':['textShownMs'],'close the story':['ms'],'switch back to Daily':['ms'],'turn page 1':['maxFrameMs'],'turn page 2':['maxFrameMs'],'turn page 3':['maxFrameMs']};
function run(vw){const out=execFileSync('node',[path.join(__dirname,'perf.js')],{encoding:'utf8',env:Object.assign({},process.env,{VW:vw}),maxBuffer:1<<26,timeout:15*6e4});const m={};
 for(const l of out.split('\n')){const x=l.match(/^== (.+?) (\{.*\})\s*$/);if(!x||!PICK[x[1]])continue;let o;try{o=JSON.parse(x[2])}catch(e){continue}for(const k of PICK[x[1]])if(typeof o[k]==='number')m[x[1]+' / '+k]=o[k]}return m}
const VWS=(process.env.VWS||'phone,fold').split(',').filter(v=>LIM[v]),SET=process.argv.includes('--set');
let failed=0;const fresh={};
for(const vw of VWS){
 const L=LIM[vw],over=m=>Object.keys(L).filter(k=>!(k in m)||m[k]>L[k]);
 let m=run(vw);
 if(SET){fresh[vw]={};for(const k in m)fresh[vw][k]=Math.ceil(m[k]*1.25/10)*10;continue}
 let bad=over(m);if(bad.length){console.log(vw+': over the limit, measuring again: '+bad.join('; '));const m2=run(vw);for(const k in m2)m[k]=Math.min(m[k]==null?1e9:m[k],m2[k]);bad=over(m)}
 const soft=(LIM.report_only||[]).includes(vw);
 for(const k in L)console.log((bad.includes(k)?(soft?'SLOW ':'FAIL '):'ok   ')+vw+' / '+k+': '+(k in m?m[k]:'not measured')+' ms (limit '+L[k]+')');
 if(bad.length&&!soft)failed++;
}
if(SET){console.log(JSON.stringify(fresh,null,1));process.exit(0)}
process.exit(failed?1:0);
