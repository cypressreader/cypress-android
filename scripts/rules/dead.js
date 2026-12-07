/* DEAD SITE SWEEP (monthly): which sites in the app's hand-checked lists have gone quiet, moved or broken.
 *   step 1 (no model)  fetch every feed once (8 at a time, 20 s, one retry on a network error); record status, feed or not,
 *                      item count, newest date, final host, three newest titles. Verdicts: BROKEN, EMPTY, QUIET, MOVED, OK,
 *                      and TURNED AWAY (202/401/403/406/429: the site refuses a robot, which says nothing about the app).
 *   step 2 (optional)  with a key or --reply: OK sites that have a one-line description are shown their three newest titles and
 *                      a model says which no longer match it at all (sold, spam, other language). They become CHANGED?.
 *   written            a page for a person (--md) and --json. It changes nothing in the app.
 * node scripts/rules/dead.js [--only N] [--json o.json] [--md o.md] [--quiet-days N] [--no-model] [--reply r.json] [--selfcheck] */
const fs=require('fs'),path=require('path'),{ask}=require('../ai/ask');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null},has=n=>process.argv.includes(n);
const DAY=864e5,QDAYS=+arg('--quiet-days')||90;
function newest(x){let m=0;for(const r of x.matchAll(/<(pubDate|updated|published|dc:date)[^>]*>([^<]+)</gi)){const t=Date.parse(r[2].replace(/<!\[CDATA\[|\]\]>/g,'').trim());if(t>m)m=t}return m||null}
function verdict(r,days,now){if([202,401,403,406,429].includes(r.status))return'TURNED AWAY';if(r.status==='no answer'||r.status>=400||!r.feed)return'BROKEN';if(!r.items)return'EMPTY';
 if(r.newest&&now-r.newest>days*DAY)return'QUIET';if(r.moved)return'MOVED';return'OK'}
function gate(r,max){const out=[],seen=new Set();
 for(const c of (r&&r.changed)||[]){const why=String(c&&c.why||'').replace(/\s+/g,' ').trim();
  if(!Number.isInteger(c&&c.n)||c.n<0||c.n>=max||seen.has(c.n)||why.length<8||why.length>120)continue;seen.add(c.n);out.push({n:c.n,why})}
 return out.length>15?[]:out}
const titles=x=>[...x.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi)].map(m=>{const t=/<title[^>]*>([\s\S]*?)<\/title>/i.exec(m[0]);const d=/<(?:pubDate|updated|published|dc:date)[^>]*>([^<]+)</i.exec(m[0]);
 return{d:d?Date.parse(d[1])||0:0,t:t?t[1].replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim().slice(0,120):''}})
 .filter(o=>o.t).sort((a,b)=>b.d-a.d).slice(0,3).map(o=>o.t);
if(has('--selfcheck')){let bad=0;const t=(n,g,w)=>{if(JSON.stringify(g)!==JSON.stringify(w)){bad++;console.log('FAIL '+n+': '+JSON.stringify(g)+' not '+JSON.stringify(w))}};
 const now=Date.parse('2026-12-01'),ok={status:200,feed:true,items:5,newest:now-DAY};
 t('fine is OK',verdict(ok,90,now),'OK');t('404 is BROKEN',verdict({...ok,status:404},90,now),'BROKEN');
 t('403 is TURNED AWAY',verdict({...ok,status:403},90,now),'TURNED AWAY');t('429 is TURNED AWAY',verdict({status:429,feed:false},90,now),'TURNED AWAY');
 t('no answer is BROKEN',verdict({status:'no answer'},90,now),'BROKEN');t('not a feed is BROKEN',verdict({...ok,feed:false},90,now),'BROKEN');
 t('no items is EMPTY',verdict({...ok,items:0},90,now),'EMPTY');t('old is QUIET',verdict({...ok,newest:now-100*DAY},90,now),'QUIET');
 t('old but wider limit is OK',verdict({...ok,newest:now-100*DAY},200,now),'OK');t('moved is MOVED',verdict({...ok,moved:'a.org'},90,now),'MOVED');
 t('quiet beats moved',verdict({...ok,moved:'a.org',newest:now-100*DAY},90,now),'QUIET');
 t('newest date is the max',newest('<pubDate>Mon, 02 Mar 2026 10:00:00 GMT</pubDate><updated>2026-03-14T00:00:00Z</updated><pubDate>nonsense</pubDate>'),Date.parse('2026-03-14T00:00:00Z'));
 t('no date is null',newest('<rss></rss>'),null);
 t('titles are cleaned',titles('<item><title><![CDATA[Hi <b>there</b>]]></title></item>'),['Hi there']);
 t('gate keeps good',gate({changed:[{n:1,why:'now a casino spam blog'}]},5),[{n:1,why:'now a casino spam blog'}]);
 t('gate drops bad n, repeats, short and long why',gate({changed:[{n:9,why:'now a casino spam blog'},{n:1,why:'now a casino spam blog'},{n:1,why:'now a casino spam blog'},{n:2,why:'short'},{n:3,why:'x'.repeat(121)}]},5).length,1);
 t('gate drops a batch of 16',gate({changed:Array.from({length:16},(_,i)=>({n:i,why:'sold and now spam content'}))},50),[]);
 t('gate survives null',gate(null,5),[]);
 console.log(bad?'dead selfcheck: '+bad+' failed':'dead selfcheck: all passed');process.exit(bad?1:0)}
const src=fs.readFileSync(path.resolve(__dirname,'../../www/index.html'),'utf8');
const grab=(n,end)=>{const a=src.indexOf('\nconst '+n+'='),b=src.indexOf(end,a);if(a<0||b<0)return null;try{return eval('('+src.slice(a+('\nconst '+n+'=').length,b+end.length-1)+')')}catch(e){return null}};
const BL=grab('BLURB','};')||{},sites=new Map(),add=(name,url)=>{if(typeof url==='string'&&/^https?:/.test(url)&&!/news\.google\.com/.test(url)&&!sites.has(url))sites.set(url,{name,url})};
for(const g of grab('CAT','\n];')||[])for(const f of g.f)add(f[0],f[1]);
for(const n of ['CATX','EXT','CATY'])for(const r of grab(n,']];')||[])add(r[1],r[2]);
let list=[...sites.values()];if(arg('--only'))list=list.slice(0,+arg('--only'));
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return''}};
async function check(s){let res=null;
 for(let i=0;i<2&&!res;i++)try{res=await fetch(s.url,{redirect:'follow',signal:AbortSignal.timeout(20000),headers:{'user-agent':'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36','accept':'application/rss+xml,application/atom+xml,application/xml;q=0.9,*/*;q=0.8','accept-language':'en-US,en;q=0.9'}})}catch(e){}
 if(!res)return{...s,status:'no answer',feed:false,items:0,newest:null,titles:[]};
 let body='';try{body=await res.text()}catch(e){}
 const fh=host(res.url||s.url);
 return{...s,status:res.status,feed:/<rss|<feed|<rdf:RDF/i.test(body),items:(body.match(/<(item|entry)[\s>]/gi)||[]).length,newest:newest(body),moved:fh&&fh!==host(s.url)?fh:null,titles:titles(body)}}
const fmt=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
(async()=>{const now=Date.now(),recs=new Array(list.length);let next=0;
 await Promise.all(Array.from({length:8},async()=>{while(next<list.length){const i=next++;recs[i]=await check(list[i])}}));
 for(const r of recs){r.verdict=verdict(r,QDAYS,now);r.detail={BROKEN:r.status==='no answer'?'no answer':r.status>=400?'HTTP '+r.status:'not a feed',EMPTY:'feed has no stories',
  QUIET:'newest story '+(r.newest?fmt(r.newest):''),MOVED:'now answers from '+r.moved,'TURNED AWAY':'refused the checker (HTTP '+r.status+'); probably fine in the app',OK:''}[r.verdict]}
 if(!has('--no-model')&&(process.env.ANTHROPIC_API_KEY||arg('--reply'))){
  const cand=recs.map((r,i)=>({r,i})).filter(x=>x.r.verdict==='OK'&&BL[x.r.name]&&x.r.titles.length);
  for(let b=0;b<cand.length;b+=200){const part=cand.slice(b,b+200);
   const reply=arg('--reply')?JSON.parse(fs.readFileSync(arg('--reply'),'utf8')):await ask('dead',
    'You check a reading app\'s list of publications. Each has a one-line description and its three newest headlines. Say which ones NO LONGER MATCH their description at all: the site was sold, turned into a casino, SEO or crypto spam blog, or switched language. Be strict: a slow or off-topic week is not a mismatch. Return {changed:[{n, why}]}, why one plain line.',
    {type:'object',additionalProperties:false,required:['changed'],properties:{changed:{type:'array',items:{type:'object',additionalProperties:false,required:['n','why'],properties:{n:{type:'integer'},why:{type:'string'}}}}}},
    part.map((x,k)=>({n:k,name:x.r.name,about:BL[x.r.name],titles:x.r.titles})),{max:8000});
   for(const c of gate(reply,part.length)){const r=part[c.n].r;r.verdict='CHANGED?';r.detail=c.why}}
 }else console.log('dead: no Claude key and no --reply, so the description check is skipped.');
 const cnt=v=>recs.filter(r=>r.verdict===v).length,V=['OK','BROKEN','EMPTY','CHANGED?','MOVED','QUIET','TURNED AWAY'];
 const line='dead: '+recs.length+' sites checked - '+cnt('OK')+' OK, '+cnt('QUIET')+' QUIET, '+cnt('BROKEN')+' BROKEN, '+cnt('EMPTY')+' EMPTY, '+cnt('MOVED')+' MOVED, '+cnt('CHANGED?')+' CHANGED?, '+cnt('TURNED AWAY')+' TURNED AWAY';
 console.log(line);
 if(arg('--json'))fs.writeFileSync(arg('--json'),JSON.stringify(recs.map(({name,url,status,feed,items,newest,moved,titles,verdict,detail})=>({name,url,status,feed,items,newest,moved,titles,verdict,detail})),null,1));
 if(arg('--md')){const e=s=>String(s).replace(/\|/g,'\\|');
  fs.writeFileSync(arg('--md'),'# Sites in the app\'s lists that need a look\n\n'+new Date(now).toISOString().slice(0,10)+': '+V.map(v=>cnt(v)+' '+v).join(', ')+'.\n\n| Site | Verdict | Detail |\n|---|---|---|\n'+
   recs.filter(r=>r.verdict!=='OK').sort((a,b)=>V.indexOf(a.verdict)-V.indexOf(b.verdict)).map(r=>'| '+e(r.name)+' | '+r.verdict+' | '+e(r.detail)+' |').join('\n')+'\n')}
})();
