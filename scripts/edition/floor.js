/* THE FLOOR (David picked it, 25 Dec 2026): an issue far thinner or barer than usual does not replace a full one.
 * An issue waits when either edition has under 20 stories, or fewer than half the pictures the last seven issues usually had.
 * The issue already up stays up. cover.js runs this at its end (exit 4), so the editor cannot miss it.
 *   node scripts/edition/floor.js [--edition file]      node scripts/edition/floor.js --selfcheck                            */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const R=path.resolve(__dirname,'../..'),F='docs/app/world-edition.json',FEW=20;
const count=d=>(d.editions||[]).map(e=>{const l=(e.sections||[]).flatMap(s=>s.stories||[]);return{name:e.name||e.id,n:l.length,p:l.filter(s=>(s.photo&&s.photo.url)||(s.art&&s.art.url)).length}});
const mid=l=>{const s=l.slice().sort((a,b)=>a-b);return s.length?s[s.length>>1]:0};
/* the last seven issues that went live, one per issue number, newest first; `all`: every build of them, since one number can go out more than once a day */
function past(all){const git=(...a)=>execFileSync('git',a,{cwd:R,encoding:'utf8',maxBuffer:1<<27,stdio:['ignore','pipe','ignore']}),seen=new Set(),out=[];
 try{for(const h of git('log','-40','--format=%h','--',F).split('\n').filter(Boolean)){if(out.length>=7)break;try{const d=JSON.parse(git('show',h+':'+F));const k=d.date+'|'+d.issue;if(all||!seen.has(k)){seen.add(k);out.push(d)}}catch(e){}}}catch(e){}return out}
/* [] when it may go out, else one plain sentence per thing that is short */
function short(d,before){const say=[];count(d).forEach((e,i)=>{if(e.n<FEW)say.push('the '+e.name+' has '+e.n+' stories, and the fewest allowed is '+FEW);
 const u=mid(before.map(b=>(count(b)[i]||{}).p).filter(x=>x!=null));if(u>=6&&e.p<u/2)say.push('the '+e.name+' has '+e.p+' pictures, and it usually has '+u)});
 /* its two news pages (David's pick, 27 Dec 2026): under three stories the issue waits, but never so long that the one already up is over a day old */
 const up=before[0]&&Date.parse(before[0].rev);if(up&&Date.parse(d.rev)-up<18*36e5)for(const e of d.editions||[])for(const s of e.sections||[]){const n=(s.stories||[]).length;if(['Home','World','Around the world'].includes(s.name)&&n<3)say.push('the '+e.name+' has '+n+' '+(n===1?'story':'stories')+' on its '+s.name+' page, and the fewest allowed is 3')}
 return say}
module.exports={short,past,count};
if(require.main===module){
 if(process.argv.includes('--selfcheck')){const mk=(n,p)=>({editions:[0,1].map(()=>({name:'E',sections:[{stories:Array.from({length:n},(_,i)=>i<p?{art:{url:'x'}}:{})}]}))}),B=Array(7).fill(mk(30,24));let bad=0;
  for(const [n,p,w] of [[30,24,0],[22,18,0],[15,14,1],[30,1,1],[30,10,1],[24,12,0]])if(!!short(mk(n,p),B).length!==!!w){bad++;console.log('wrong: '+n+' stories, '+p+' pictures')}
  {const n=k=>({rev:'2026-12-27T12:00:00Z',editions:[{name:'E',sections:[{name:'Home',stories:Array(k).fill({})},{name:'Tech',stories:Array(25).fill({})}]}]}),old=h=>[{rev:new Date(Date.parse('2026-12-27T12:00:00Z')-h*36e5).toISOString(),editions:[]}];for(const [k,h,w] of [[3,12,0],[1,12,1],[1,24,0]])if(!!short(n(k),old(h)).length!==!!w){bad++;console.log('wrong: Home '+k+', last issue '+h+' h old')}}
  console.log(bad?bad+' case(s) wrong':'every case behaved');process.exit(bad?1:0)}
 const i=process.argv.indexOf('--edition'),s=short(JSON.parse(fs.readFileSync(i>0?process.argv[i+1]:path.join(R,F),'utf8')),past());
 console.log(s.length?'HOLD THIS ISSUE BACK: '+s.join('; ')+'.':'full enough to go out');process.exit(s.length?4:0)}
