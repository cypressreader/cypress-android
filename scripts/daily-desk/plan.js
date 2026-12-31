/* marks -> an issue: only what a phone could do by itself. TRIAL, not used by the app: node scripts/daily-desk/plan.js marks.json pool.json (pool: {all:[{i,l,s,t,img,h}]}, never committed) */
const fs=require('fs');module.exports=(file,poolFile)=>{const pool=JSON.parse(fs.readFileSync(poolFile)).all,M=JSON.parse(fs.readFileSync(file));
const all=pool.filter(a=>M[a.i]).map(a=>{const m=M[a.i];return{...a,...{sub:m.s,w0:+m.w||0,e:m.e||'',k:m.k,d:m.d===''||m.d==null?null:+m.d,g:+m.g||0,y:m.y||''}}}),by=new Map(all.map(a=>[a.i,a]));
const root=a=>{const seen=new Set;while(a.d!=null&&by.get(a.d)&&!seen.has(a.i)){seen.add(a.i);a=by.get(a.d)}return a};
const ok=all.filter(a=>root(a)===a&&!['promo','video'].includes(a.k));
for(const a of ok)a.v=a.w0-(a.k==='news'?0:a.k==='analysis'?.6:a.k==='roundup'?1.5:a.k==='service'?1:.4)-Math.max(0,a.h-12)*.03;
const S=(a,b)=>b.v-a.v,ev=new Map;for(const a of [...ok].sort(S)){const k=a.e||'#'+a.i;ev.has(k)?ev.get(k).push(a):ev.set(k,[a])}
const E=[...ev.values()].map(L=>({L,v:L[0].v+Math.min(1,.15*new Set(L.map(x=>x.s)).size)})).sort((a,b)=>b.v-a.v);
const pic=(L,s=1)=>L.find(a=>a.img&&L[0].v-a.v<=s)||L[0],used=new Set,use=a=>(used.add(a.i),a);
const lead=use(pic(E[0].L)),evs=E[0].L.filter(a=>!used.has(a.i)).slice(0,8).map(use);
const good=[...ok].filter(a=>a.g>=6&&!used.has(a.i)).sort((a,b)=>(b.g-b.h*.03)-(a.g-a.h*.03))[0];if(good)use(good);
const top=E.slice(1,6).map(c=>{const L=c.L.filter(a=>!used.has(a.i));return L.length?{a:use(pic(L)),m:L}:0}).filter(Boolean).map(t=>({a:t.a,m:t.m.filter(x=>!used.has(x.i)&&x.v>=3).slice(0,1).map(use)}));
const blocks=(L)=>{const o=[],[f,...r]=L;o.push([f.img?'edh':'exmd',[f]]);const p=r.filter(a=>a.img).slice(-1)[0],t=r.filter(a=>a!==p||r.length<3);if(t.length<=4)t.length&&o.push(['edl',t]);else o.push(['edl',t.slice(0,3)],['edl',t.slice(3)]);if(p&&!t.includes(p))o.push(['edw',[p]]);return o};
const fb=[];top.forEach((t,i)=>{if(!i||t.a.img){fb.push([t.a.img?(i?'edw':'edh'):'exmd',[t.a]]);if(t.m.length)fb.push(['more',t.m])}else{const l=fb[fb.length-1];l[0]==='edl'?l[1].push(t.a,...t.m):fb.push(['edl',[t.a,...t.m]])}});
const secs=[['front','Also Today',fb]];
for(const [id,t,subs] of [['world','World',['world']],['us','U.S.',['us']],['biz','Business',['biz']],['tech','Technology',['tech']],['sci','Science & Nature',['sci']],['cult','Culture & Life',['cult','life','sport']]]){
 const n={},en={},L=[];for(const a of ok.filter(a=>subs.includes(a.sub)&&!used.has(a.i)).sort(S)){if(L.length>=6||(L.length>=4&&a.v<2.5))break;if((n[a.s]||0)>=2&&a.v<5||a.e&&en[a.e]>=2)continue;n[a.s]=(n[a.s]||0)+1;if(a.e)en[a.e]=(en[a.e]||0)+1;L.push(a)}
 if(L.length<3)continue;const f=pic(L);const R=L.filter(a=>a!==f);/* the same event stands together */R.sort((a,b)=>{const q=x=>x.e?R.findIndex(y=>y.e===x.e):R.indexOf(x);return 0});L.forEach(use);secs.push([id,t,blocks([f,...R])])}
return{lead,ev:evs,good,secs,why:Object.fromEntries(all.filter(a=>a.y).map(a=>[a.l,a.y]))}};
if(require.main===module){const P=module.exports(process.argv[2],process.argv[3]),f=a=>`   ${a.i} ${a.v.toFixed(1)} ${a.k} [${a.s.slice(0,8)}]${a.img?'*':''} ${a.t.slice(0,80)} ~ ${a.y}`;console.log('LEAD\n'+f(P.lead)+'\nMORE\n'+P.ev.map(f).join('\n'));for(const s of P.secs){console.log('## '+s[1]);for(const b of s[2])console.log('  '+b[0]+'\n'+b[1].map(f).join('\n'))}console.log('GOOD\n'+(P.good?f(P.good):'none'))}
