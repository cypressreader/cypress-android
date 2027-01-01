/* The speed limit (David 2026-12-04, e6): 'a build that is slower does not go out'.
   25 Dec 2026: it compares the new app with the LAST RELEASE, both timed on this same machine in alternating pairs. Fixed
   ceilings let a slow slide through and tripped on a slow machine. A build stops only when the middle result is more than
   15% (and 25 ms) slower AND at least five of seven pairs agree. limits.json keeps the old ceilings as a last-resort roof.
   `node tools/perf/limit.js` ; OLD=file compares with that copy; PAIRS=n; VW=fold for the open Fold. */
const {execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const R=path.resolve(__dirname,'../..'),VW=process.env.VW||'phone',N=+(process.env.PAIRS||7),ROOF=JSON.parse(fs.readFileSync(path.join(__dirname,'limits.json'),'utf8'))[VW]||{};
const PICK={'eight stories, new':['ms','eight stories, each opened for the first time'],'eight stories, again':['ms','the same eight, opened again'],'cold start (stored stories)':['firstCardMs','the first story card'],'Daily: scroll down':['slowFrames','slow frames, scrolling The Daily'],'switch to All Stories':['ms','switching to All Stories'],'switch to All Stories, not ready':['ms','switching to All Stories before it is ready'],'All Stories: scroll down':['slowFrames','slow frames, scrolling All Stories'],'switch back to Daily':['ms','switching back to The Daily'],'open a story (first time)':['textShownMs','opening a story'],'open the same story again':['textShownMs','opening it again'],'next story (swipe to next)':['textShownMs','the next story'],'close the story':['ms','closing a story']};
function run(app){const out=execFileSync('node',[path.join(__dirname,'perf.js')],{encoding:'utf8',env:{...process.env,APP:app,VW,FLOWS:process.env.FLOWS||'boot,scroll,many,open,close,reopen',OLD:''},maxBuffer:1<<26,timeout:6*6e4}),m={};
 for(const l of out.split('\n')){const x=l.match(/^== (.+?) (\{.*\})\s*$/);if(!x||!PICK[x[1]])continue;try{const v=JSON.parse(x[2])[PICK[x[1]][0]];if(typeof v==='number')m[x[1]]=v}catch(e){}}return m}
let old=process.env.OLD;
if(!old){old=path.join(os.tmpdir(),'last-release.html');fs.writeFileSync(old,execFileSync('node',[R+'/scripts/last-page.js'],{encoding:'utf8',maxBuffer:1<<27}));console.log('comparing with the last release')}
const now=process.env.APP||R+'/www/index.html',A=[],B=[];
for(let i=0;i<N;i++){const one=i%2?[[now,B],[old,A]]:[[old,A],[now,B]];for(const [f,L] of one)L.push(run(f));console.log('pair '+(i+1)+' of '+N+' done')}
const mid=l=>{const s=l.slice().sort((x,y)=>x-y);return s.length%2?s[s.length>>1]:(s[s.length/2-1]+s[s.length/2])/2};let bad=0;
for(const k in PICK){const p=A.map((a,i)=>[a[k],B[i][k]]).filter(x=>x[0]!=null&&x[1]!=null),ms=PICK[k][0]!=='slowFrames',u=ms?' ms':'';
 if(!p.length&&process.env.FLOWS)continue;if(p.length<N-1){console.log('FAIL '+PICK[k][1]+': not measured');bad++;continue}
 const o=mid(p.map(x=>x[0])),n=mid(p.map(x=>x[1])),worse=x=>x[1]>x[0]*1.15&&x[1]-x[0]>(ms?25:4),agree=p.filter(worse).length;
 const slow=worse([o,n])&&agree>=Math.ceil(N*.7),roof=ROOF[k+' / '+PICK[k][0]],over=roof&&n>roof*2;if(slow||over)bad++;
 console.log((slow||over?'FAIL ':'ok   ')+PICK[k][1]+': '+Math.round(n)+u+', was '+Math.round(o)+u+(slow?' (slower in '+agree+' of '+p.length+' pairs)':over?' (far over the ceiling)':''))}
console.log(bad?'This build is slower than the last one, so it does not go out.':'No slower than the last release.');process.exit(bad?1:0);
