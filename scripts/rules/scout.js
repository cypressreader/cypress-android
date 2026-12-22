/* THE SCOUT: WHICH GOOD SITES ARE NOT IN THE APP'S LISTS YET? (AI-PLAN.md "later" list; David, 6 Dec 2026: "scout that finds new sites")
 *
 * The app ships lists of sites a reader can add with one tap (CAT, EXT, CATY, and the swept list CATW). They were collected by
 * hand and only ever shrink as addresses die. This looks for what is missing, once a week:
 *
 *   1. WHO IS BEING READ. Google News publishes a list of the day's stories for each subject (world, business, technology,
 *      science, health, sports, entertainment...), and each story names the site it is from. The scout reads those lists
 *      and counts how often each site appears. A site that keeps appearing is one people actually read.
 *   2. WHAT WE ALREADY HAVE. Any site already in those lists is dropped (by address, by name, or because it is followed through a search of the news lists).
 *   3. CAN THE APP FOLLOW IT. For the most-seen newcomers it looks for the site's own list of stories (the address the
 *      app would follow), and checks it answers, has at least five stories and a story from the last week.
 *   4. CAN THE APP READ IT. It opens the newest story with the app's own reader (scripts/rules/sample.js --urls).
 *
 * It keeps a running count between weeks (--tally), so a site seen a little every week rises, and it remembers what it has
 * already proposed. IT ADDS NOTHING TO THE APP: it writes a page of proposals. A site goes into the lists only when David
 * says so, and only with the next build.
 * A plain script: no model, no cost. (A model could later vet the proposals - is this a real newsroom, which shelf does it
 * belong on - but the counting has to be trusted first.)
 *
 *   node scripts/rules/scout.js [--top 25] [--tally tally.json] [--md out.md] [--json out.json] [--no-read]
 */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const R=path.resolve(__dirname,'../..'),src=fs.readFileSync(R+'/www/index.html','utf8');
const TOP=+(arg('--top')||25),TALLY=arg('--tally');
const UA='Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';
const TOPICS={'Top stories':'','World':'WORLD','US':'NATION','Business':'BUSINESS','Technology':'TECHNOLOGY','Entertainment':'ENTERTAINMENT','Sports':'SPORTS','Science':'SCIENCE','Health':'HEALTH'};
const base=h=>String(h||'').toLowerCase().replace(/^(www|feeds|rss|m|amp|news|edition)\./,'');
const hostOf=u=>{try{return base(new URL(u).hostname)}catch(e){return''}};
/* every host the app already knows, from the three lists (addresses are pulled out by pattern: CATW is a block of text, not a table) */
const have=new Set();{for(const nm of ['CAT','CATX','EXT','CATY','CATW']){const a=src.indexOf('\nconst '+nm+'=');if(a<0)continue;const b=src.indexOf('\nconst ',a+10);
 for(const m of src.slice(a,b>a?b:a+900000).matchAll(/https?:\/\/[^\s"'|,\]]+/g)){const h=hostOf(m[0]);if(h){have.add(h);have.add(h.split('.').slice(-2).join('.'))}
  /* a site followed through a search of the news lists (AP: ...q=site%3Aapnews.com...) */const q=(m[0].match(/site(?:%3A|:)([a-z0-9.-]+)/i)||[])[1];if(q)have.add(base(q))}
  /* and by name, for a site followed at an address that is not its own */
  for(const m of src.slice(a,b>a?b:a+900000).matchAll(/["\n]([^"|\n]{2,40})(?:",\s*"|\|)https?:/g))have.add('name:'+m[1].toLowerCase())}}
/* is a site of this name already offered? 'BBC' is 'BBC News', 'WSJ' is 'The Wall Street Journal' */
const NAMES=[...have].filter(k=>k.startsWith('name:')).map(k=>k.slice(5).replace(/^the /,'')),AKA={wsj:'wall street journal',ft:'financial times',nyt:'new york times'};
const named=n=>{let c=String(n).toLowerCase().replace(/^the /,'').replace(/\.com$/,'');c=AKA[c]||c;return NAMES.some(h=>h===c||h.startsWith(c+' ')||c.startsWith(h+' '))};
/* never proposed: sites that only pass other people's stories on, shops, video and social hosts, and places that are not publications */
const NEVER=/(^|\.)(google|youtube|youtu|facebook|x|twitter|instagram|tiktok|reddit|linkedin|msn|yahoo|aol|apple|amazon|microsoft|wikipedia|substack|medium|prnewswire|businesswire|globenewswire|newswire|einpresswire|accesswire|marketscreener|investing|benzinga|seekingalpha|fool|tipranks|stocktwits)\.(com|org|net|be|co|ca)$|\.gov$|\.edu$|\.mil$/;
const get=async(u,ms)=>{const r=await fetch(u,{headers:{'user-agent':UA,accept:'text/html,application/rss+xml,application/atom+xml,application/xml;q=0.9,*/*;q=0.8'},signal:AbortSignal.timeout(ms||20000)});if(!r.ok)throw new Error('HTTP '+r.status);return{text:(await r.text()).slice(0,600000),url:r.url}};
const feedShape=t=>{const items=[...t.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/g)].map(m=>m[0]);if(!/<(rss|feed|rdf:RDF)[\s>]/i.test(t.slice(0,2000))||!items.length)return null;
 const dates=items.map(b=>Date.parse((b.match(/<(pubDate|published|updated|dc:date)[^>]*>([^<]+)/)||[])[2]||'')).filter(x=>!isNaN(x));
 const first=items[0],link=(first.match(/<link[^>]*>\s*(?:<!\[CDATA\[)?\s*(https?:[^<\]\s]+)/)||first.match(/<link[^>]*href=["']([^"']+)/)||[])[1]||'';
 return{items:items.length,newest:dates.length?Math.max(...dates):0,link:link.replace(/&amp;/g,'&')}};
/* the address the app would follow: what the site's front page declares, else the usual places */
async function findList(site){const tries=[];
 try{const p=await get(site,15000);for(const m of p.text.matchAll(/<link\b[^>]*>/gi)){const t=m[0];if(/rel=["']?alternate/i.test(t)&&/type=["']?application\/(rss|atom)\+xml/i.test(t)&&!/comments/i.test(t)){const h=(t.match(/href=["']([^"']+)/)||[])[1];if(h)try{tries.push(new URL(h.replace(/&amp;/g,'&'),p.url).href)}catch(e){}}}}catch(e){}
 for(const p of ['/feed','/rss','/feed/','/rss.xml','/feed.xml','/atom.xml','/index.xml'])tries.push(new URL(p,site).href);
 for(const u of [...new Set(tries)].slice(0,9)){try{const f=feedShape((await get(u,15000)).text);if(f)return{feed:u,...f}}catch(e){}}
 return null}

(async()=>{
 /* 1. who is being read */
 const seen=new Map();
 for(const [name,code] of Object.entries(TOPICS)){const u='https://news.google.com/rss'+(code?'/headlines/section/topic/'+code:'')+'?hl=en-US&gl=US&ceid=US:en';
  try{const t=(await get(u,25000)).text;for(const m of t.matchAll(/<source url="([^"]+)">([^<]*)</g)){const h=hostOf(m[1]);if(!h)continue;
    const x=seen.get(h)||seen.set(h,{host:h,site:m[1],name:m[2].replace(/&amp;/g,'&'),n:0,topics:{}}).get(h);x.n++;x.topics[name]=(x.topics[name]||0)+1}}
  catch(e){console.log('scout: the '+name+' list could not be read ('+String(e.message).slice(0,60)+')')}
  await new Promise(r=>setTimeout(r,2500))}/* asked too fast, the news lists answer 429 */
 if(!seen.size){console.log('scout: no list could be read; nothing to say.');return}
 /* 2. drop what we have, and what is never a candidate; add this week's count to the running count */
 let tally={sites:{},runs:0};if(TALLY)try{tally=JSON.parse(fs.readFileSync(TALLY,'utf8'))}catch(e){}
 const fresh=[...seen.values()].filter(x=>!have.has(x.host)&&!have.has(x.host.split('.').slice(-2).join('.'))&&!NEVER.test(x.host)&&!named(x.name));
 tally.runs=(tally.runs||0)+1;
 for(const x of fresh){const t=tally.sites[x.host]=tally.sites[x.host]||{name:x.name,site:x.site,n:0,weeks:0,topics:{}};t.n+=x.n;t.weeks++;for(const k in x.topics)t.topics[k]=(t.topics[k]||0)+x.topics[k]}
 const ranked=Object.entries(tally.sites).map(([host,t])=>({host,...t})).filter(t=>!t.no).sort((a,b)=>b.weeks-a.weeks||b.n-a.n).slice(0,TOP);
 console.log('scout: '+seen.size+' sites named this week, '+(seen.size-fresh.length)+' already in the app or never candidates, '+Object.keys(tally.sites).length+' newcomers on the running count; looking at the top '+ranked.length+'.');
 /* 3. can the app follow it */
 let k=0;const lane=async()=>{for(;;){const c=ranked[k++];if(!c)return;const f=await findList(c.site).catch(()=>null);
  c.feed=f?f.feed:'';c.items=f?f.items:0;c.newest=f?f.newest:0;c.story=f?f.link:'';
  c.follow=!f?'no list of stories found':f.items<5?'its list has only '+f.items+' stories':!f.newest||f.newest<Date.now()-7*864e5?'nothing new in a week':'yes'}};
 await Promise.all([lane(),lane(),lane(),lane()]);
 /* 4. can the app read it */
 const ok=ranked.filter(c=>c.follow==='yes'&&/^https?:/.test(c.story));
 if(ok.length&&!process.argv.includes('--no-read')){const tmp=fs.mkdtempSync(path.join(require('os').tmpdir(),'scout-')),uf=tmp+'/u.txt',jf=tmp+'/r.json';
  fs.writeFileSync(uf,ok.map(c=>c.story).join('\n'));
  try{execFileSync('node',[path.join(R,'scripts/rules/sample.js'),'--urls',uf,'--json',jf],{stdio:'ignore',timeout:25*60000});
   const by=new Map((JSON.parse(fs.readFileSync(jf,'utf8')).rows||[]).map(r=>[r.site,(r.stories||[])[0]||{v:r.v}]));
   for(const c of ok){const s=by.get(c.story);if(s)c.read=s.v+(s.words!==undefined?', '+s.words+' words':'')}}
  catch(e){console.log('scout: the newest stories could not be read ('+String(e.message||e).slice(0,100)+')')}}
 for(const c of ranked){const t=tally.sites[c.host];t.feed=c.feed;t.follow=c.follow;t.read=c.read||'';t.last=new Date().toISOString().slice(0,10)}
 if(TALLY)fs.writeFileSync(TALLY,JSON.stringify(tally,null,1));
 const good=ranked.filter(c=>c.follow==='yes'&&/^(OK|MIXED|LEFTOVERS|EXTRA)/.test(c.read||(process.argv.includes('--no-read')?'OK':''))),rest=ranked.filter(c=>!good.includes(c));
 const where=c=>Object.entries(c.topics).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]).join(', ');
 for(const c of good)console.log('PROPOSE  '+c.name.padEnd(28)+' seen '+c.n+'x in '+c.weeks+' wk  ('+where(c)+')  '+c.feed+'  ['+(c.read||'not read')+']');
 for(const c of rest)console.log('no       '+c.name.padEnd(28)+' seen '+c.n+'x  '+(c.follow!=='yes'?c.follow:'the app reads it badly: '+(c.read||'not read')));
 if(arg('--json'))fs.writeFileSync(arg('--json'),JSON.stringify({at:new Date().toISOString(),weeks:tally.runs,good,rest},null,1));
 if(arg('--md')){let md='# Sites the app does not offer yet\n\nOnce a week the scout counts which sites the day\'s news lists name most, drops the ones already in the app\'s lists, and checks that the app could follow and read each newcomer. '+tally.runs+' week'+(tally.runs===1?'':'s')+' counted so far. Nothing is added by itself: say which ones you want and they go in with the next build.\n\n';
  md+='## Could be added ('+good.length+')\n\n| Site | Seen | Mostly in | The app reads its newest story | Address it would follow |\n|---|---|---|---|---|\n'+good.map(c=>'| '+c.name+' | '+c.n+' times over '+c.weeks+' week'+(c.weeks===1?'':'s')+' | '+where(c)+' | '+(c.read||'not tried')+' | '+c.feed+' |').join('\n')+'\n';
  md+='\n## Seen often, but not usable ('+rest.length+')\n\n'+rest.map(c=>'- '+c.name+' ('+c.host+'), seen '+c.n+' times: '+(c.follow!=='yes'?c.follow:'the app reads it badly ('+(c.read||'not read')+')')).join('\n')+'\n';
  fs.writeFileSync(arg('--md'),md)}
})();
