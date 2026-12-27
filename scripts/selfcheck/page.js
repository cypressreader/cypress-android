/* THE NIGHTLY SELF-CHECK, PART 3: THE PAGE DAVID READS.
 *
 * Adds tonight's run to the nights already kept (KEEP=folder, a checkout of the `self-check` branch), drops
 * nights older than a week, and writes README.md there: the week in plain English, worst first, each fault
 * with the situation it was seen in and its photograph. Tonight's photographs are all kept; older nights keep
 * only the photographs that show a fault.
 *
 *   KEEP=self-check-page node scripts/selfcheck/page.js
 */
const fs=require('fs'),path=require('path');
const R=path.resolve(__dirname,'../..'),OUT=path.resolve(process.env.OUT||R+'/selfcheck-out'),KEEP=path.resolve(process.env.KEEP||R+'/self-check-page');
const run=JSON.parse(fs.readFileSync(path.join(OUT,'run.json'),'utf8'));
const date=new Date(run.at).toLocaleDateString('en-CA',{timeZone:'America/Los_Angeles'}),ND=path.join(KEEP,'nights');
fs.rmSync(path.join(ND,date),{recursive:true,force:true});fs.mkdirSync(path.join(ND,date),{recursive:true});
for(const f of fs.readdirSync(OUT))if(/\.(jpg|json)$/.test(f))fs.copyFileSync(path.join(OUT,f),path.join(ND,date,f));
const nights=fs.readdirSync(ND).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)).sort().reverse();
nights.splice(7).forEach(d=>fs.rmSync(path.join(ND,d),{recursive:true,force:true}));
const faults=r=>r.shots.flatMap(x=>[...x.found.map(w=>({how_bad:'broken',what:w,x,measured:1})),...(x.seen||[]).map(f=>({...f,x}))]);
const all=nights.map((d,i)=>{const r=JSON.parse(fs.readFileSync(path.join(ND,d,'run.json'),'utf8')),fl=faults(r),bad=new Set(fl.map(f=>f.x.file));
 if(i>0)for(const f of fs.readdirSync(path.join(ND,d)))if(f.endsWith('.jpg')&&!bad.has(f))fs.rmSync(path.join(ND,d,f));
 return{d,r,fl,errs:r.situations.flatMap(s=>s.errors.map(e=>({e,s})))}});
const n=(k,w)=>k+' '+w+(k===1?'':'s'),nice=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
const RANK={broken:0,ugly:1,small:2},WORD={broken:'Broken',ugly:'Looks wrong',small:'Small detail'};
const tot=k=>all.reduce((a,x)=>a+x.fl.filter(f=>f.how_bad===k).length,0),errs=all.reduce((a,x)=>a+x.errs.length,0),screens=all.reduce((a,x)=>a+x.r.shots.length,0);
const unseen=all.filter(x=>!x.r.looked||!x.r.looked.screens).length,cost=all.reduce((a,x)=>a+((x.r.looked&&x.r.looked.cost)||0),0);
let md=`# CyPress Reader: the app's own check-up\n\nEvery night the app is opened in eight awkward situations (small screens, larger text, night, different themes, "Smoother scrolling" on and off, one site, no sites, no connection), every main screen is photographed, and the photographs are looked over for anything broken or ugly. This page is the last seven nights. It only reports; nothing is changed in the app.\n\n`;
md+=`**The week so far:** ${n(all.length,'night')} checked, ${n(screens,'screen')} photographed. **${tot('broken')} broken, ${tot('ugly')} that look wrong, ${n(tot('small'),'small detail')}**${errs?', and '+n(errs,'error')+' while walking through the app':''}.`;
if(unseen)md+=` On ${n(unseen,'night')} the photographs were only measured by a script, not looked at (no key for the model in that run).`;
if(cost)md+=` Looking at the photographs has cost about $${cost.toFixed(2)} this week.`;
md+='\n';
/* every test, once a night (scripts/selfcheck/tests.js) */
try{const t=JSON.parse(fs.readFileSync(path.join(KEEP,'tests.json'),'utf8')),age=(Date.now()-t.at)/36e5,at=md.indexOf('**The week so far:**');
 let x=age>40?`**The nightly tests did not finish last night.** The last full run was ${Math.round(age/24)} days ago.\n\n`:t.bad.length?`## ${n(t.bad.length,'test')} of ${t.n} failed last night\n\n`:`**All ${t.n} tests passed last night.**\n\n`;
 if(age<=40)for(const b of t.bad)x+=`- **${b.t}**: ${b.why.replace(/[\r\n]+/g,' ')}  \n  ${b.after.length?'Changed since it last passed: '+b.after.join('; '):b.since?'Nothing in the app changed since it last passed.':'It has not passed on this page yet.'}\n`;
 md=md.slice(0,at)+x+(t.bad.length&&age<=40?'\n':'')+md.slice(at)}catch(e){}
/* the Android parts, tried on a pretend phone whenever they change (tests/device/run.js; its results stand on the device-results branch) */
try{const D=process.env.DEVICE,rp=path.join(D,'report.json'),r=JSON.parse(fs.readFileSync(rp,'utf8')),SAY={'save-from-another-app':'Saving a page from another app',notices:'The two notices',backup:'Making and restoring a backup','widgets-placed':'Placing each widget',widgets:'Drawing each widget',spare:'A broken version hands over to the spare one'};
 const st=(r.steps||[]).filter(x=>SAY[x.name]),bad=st.filter(x=>!x.ok),cr=(r.crashes||[]).length,to=path.join(KEEP,'android');fs.rmSync(to,{recursive:true,force:true});
 if(st.length){fs.mkdirSync(to,{recursive:true});const when=require('child_process').execFileSync('git',['log','-1','--format=%cI'],{cwd:D,encoding:'utf8'}).trim();
  md+=`\n## The Android parts: ${bad.length||cr?n(bad.length,'part')+' of '+st.length+' failed'+(cr?', and the app closed by itself':''):'all '+st.length+' work'}\n\nTried on a pretend Android phone on ${nice(new Date(when).toLocaleDateString('en-CA',{timeZone:'America/Los_Angeles'}))}, app version ${r.app||'?'}. It runs again whenever these parts change.\n\n`;
  for(const x of [...bad,...st.filter(x=>x.ok)]){const ph=(x.shots||[]).filter(f=>fs.existsSync(path.join(D,f)));ph.forEach(f=>fs.copyFileSync(path.join(D,f),path.join(to,f)));md+=`- **${x.ok?'Works':'Failed'}** - ${SAY[x.name]}.${x.ok?'':' '+String(x.error||'').replace(/[\r\n]+/g,' ')}${ph.length?' '+ph.map((f,i)=>`[Photograph${ph.length>1?' '+(i+1):''}](android/${f})`).join(', '):''}\n`}}
}catch(e){}
for(const {d,r,fl,errs} of all){
 md+=`\n## ${nice(d)} - app ${r.app||r.web}\n\n`;
 if(!fl.length&&!errs.length){md+=`Nothing wrong found on ${n(r.shots.length,'screen')}.\n`;continue}
 for(const {e,s} of errs)md+=`- **Error** while walking through the app (${s.says}): ${e}\n`;
 for(const f of fl.sort((a,b)=>RANK[a.how_bad]-RANK[b.how_bad])){const s=r.situations.find(s=>s.n===f.x.situation);
  md+=`- **${WORD[f.how_bad]}** - ${f.x.screen}. ${f.what}${f.measured?' (measured by the script)':''}  \n  Seen on ${s?s.says:'?'}. [Photograph](nights/${d}/${f.x.file})\n`}
}
md+=`\n---\nTonight's photographs, all of them: [nights/${nights[0]}](nights/${nights[0]}). The situations change every night, so a fault can come and go with the screen, text size or theme it needs.\n`;
fs.writeFileSync(path.join(KEEP,'README.md'),md);
console.log('page: '+all.length+' nights on the page, tonight '+all[0].fl.length+' faults and '+all[0].errs.length+' errors -> '+path.join(KEEP,'README.md'));
