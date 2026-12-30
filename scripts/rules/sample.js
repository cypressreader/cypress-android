/* READING RULES THAT REPAIR THEMSELVES, STEP 1: WHICH SITES DOES THE APP READ BADLY? (AI-PLAN step 2 item 1)
 *
 * Before a rule can be repaired somebody has to notice it broke. This takes a rotating sample of the sites in the
 * app's own lists (CAT, CATY), opens two fresh stories from each with the APP'S OWN reader (getFull, in a headless
 * copy of the app, exactly as the edition pipeline does) and says how each came out:
 *
 *   NOT READ   nothing usable came back
 *   THIN       fewer than 150 words and the site does not say the story is paid
 *   LEFTOVERS  the story came with the page's furniture still in it (sign-up boxes, share rows, "read more"...)
 *   PAID       the site holds the story back (not ours to fix; listed so it is not mistaken for a fault)
 *   NOT AN ARTICLE  the list's own entry is a podcast episode, a video or a picture post; the app shows those whole,
 *              so the page is not read (6 Dec 2026: comics and podcasts had been counted as NOT READ)
 *   OK
 *
 * IT KEEPS NO STORY TEXT: only counts, the kind of leftover, and the app's own short log lines.
 * (--show prints the leftover lines themselves to the screen, for mending the cleaner; they are never written to a file.)
 * It changes nothing. Step 2 (not built) writes a per-site rule for the sites that stay bad.
 *
 *   node scripts/rules/sample.js --urls file.txt --json out.json     # read exactly these stories
 *   node scripts/rules/sample.js [--sites 40] [--day N] [--only "The Verge"] [--json out.json] [--md out.md]
 *   --repeat f.json [--stories 4]: the lines that stand word for word in three or more stories of one site and are not yet in lines.json, as PROPOSALS
 *      (a heading with text of its own under it is marked). They are page furniture, never story text. A person or a second look adds the good ones to lines.json.
 * A cloud session's own network refuses many publishers ("Blocked by egress policy" shows as NO LIST / NOT READ),
 * so the numbers that count come from GitHub: .github/workflows/reading-check.yml -> branch `reading-status`.
 */
const fs=require('fs'),path=require('path');
const {openApp}=require('../edition/app');
const src=fs.readFileSync(path.resolve(__dirname,'../../www/index.html'),'utf8');
const list=(name,end)=>{const a=src.indexOf('\nconst '+name+'=['),b=src.indexOf(end,a);if(a<0||b<0)return[];try{return eval(src.slice(a+('\nconst '+name+'=').length,b+end.length-1))}catch(e){return[]}};
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const N=+(arg('--sites')||40),DAY=arg('--day')!==null?+arg('--day'):Math.floor(Date.now()/864e5),ONLY=arg('--only'),SHOW=process.argv.includes('--show'),LINES=arg('--lines'),LEFT=[],/* --lines f: the leftover lines themselves (page furniture, never story text), for scripts/ai/mend.js; a file for that run only, never published */DEADLINE=45000,LANES=4,REPEAT=arg('--repeat'),STN=+(arg('--stories')||(REPEAT?4:2)),REP={};
const all=[...list('CAT','\n];').flatMap(g=>g.f.map(f=>[f[0],f[1]])),...list('CATY',']];').map(r=>[r[1],r[2]])];
const seen=new Set(),SITES=all.filter(([n,u])=>{let h='';try{h=new URL(u).hostname.replace(/^(www|feeds|rss)\./,'')}catch(e){return false}if(seen.has(h))return false;seen.add(h);return true});
/* --urls file: read these story addresses (one a line) instead of sampling the lists; used by the daily read of problem reports */
const URLS=arg('--urls')?fs.readFileSync(arg('--urls'),'utf8').split(/\s+/).filter(u=>/^https?:/.test(u)):null;
const pick=URLS?URLS.map(u=>[u,null]):ONLY?SITES.filter(s=>s[0]===ONLY):Array.from({length:Math.min(N,SITES.length)},(_,i)=>SITES[(DAY*N+i)%SITES.length]);
const UA='Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36';
/* what the list itself says is not a written story: the app shows these whole from the list, so reading the page for an article would only report a fault that is not one */
const notArticle=(b,l)=>{if(/<enclosure[^>]*type=["']audio|<itunes:duration/i.test(b))return'a podcast episode';if(/youtu\.?be|vimeo\.com/i.test(l)||/<yt:videoId/i.test(b))return'a video';
  const d=((b.match(/<content:encoded[^>]*>([\s\S]*?)<\/content:encoded>/)||b.match(/<description[^>]*>([\s\S]*?)<\/description>/)||b.match(/<content[^>]*>([\s\S]*?)<\/content>/)||[])[1]||'').replace(/<!\[CDATA\[|\]\]>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
  return /<img\b/i.test(d)&&d.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().length<140?'a picture post (a comic or a photo)':''};
const feedLinks=async u=>{for(const ua of [UA,'CyPressReadingCheck/1.0 (feed reader)']){try{const r=await fetch(u,{headers:{'user-agent':ua,accept:'application/rss+xml, application/atom+xml, application/xml, text/xml, */*'},signal:AbortSignal.timeout(20000)});if(!r.ok)continue;const t=(await r.text()).slice(0,600000);
  const out=[];for(const m of t.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/g)){const b=m[0],l=(b.match(/<link[^>]*>\s*(?:<!\[CDATA\[)?\s*(https?:[^<\]\s]+)/)||b.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)/)||b.match(/<link[^>]*href=["']([^"']+)/)||[])[1];if(l&&/^https?:/.test(l)){const u=new String(l.replace(/&amp;/g,'&'));u.kind=notArticle(b,l);/* the first sentence of the list's own summary: it should be in the story too */u.sum=(((b.match(/<description[^>]*>([\s\S]*?)<\/description>/)||b.match(/<summary[^>]*>([\s\S]*?)<\/summary>/)||[])[1]||'').replace(/<!\[CDATA\[|\]\]>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim());out.push(u)}if(out.length>=STN)break}
  if(out.length)return out}catch(e){}}return[]};

/* runs inside the app: read one story and measure it; no text leaves the page */
const measure=async([u,show,sum,rep])=>{
 let n=null;try{n=await getFull(u,false)}catch(e){return{v:'NOT READ',why:String(e&&e.message||e).slice(0,120),log:(LG[u]||[]).slice(-2)}}
 if(!n)return{v:'NOT READ',log:(LG[u]||[]).slice(-2)};
 const tx=(n.textContent||'').replace(/\s+/g,' ').trim(),words=tx?tx.split(' ').length:0,b=rep?[...n.querySelectorAll('p,li,h2,h3,h4,h5,div')].filter(e=>!e.querySelector('p,li,div,h2,h3,h4,h5')&&!e.closest('table,pre,blockquote,figure')).map(e=>{const x=jkNorm(e.textContent),h=/^H/.test(e.tagName),z=e.nextElementSibling;return x.length>=8&&x.length<160&&!TWKEEP.test((e.textContent||'').trim())?[x,h&&z&&z.tagName==='P'&&z.textContent.trim().length>=50?1:0]:0}).filter(Boolean):undefined;
 const KINDS=[['a sign-up or newsletter box',/\b(sign up|subscribe|newsletter|get the latest|join (our|the)|create (an|a free) account)\b/i],['an advert label',/^\s*(advertisement|sponsored|ad)\s*$/i],['a share or follow row',/\b(share (this|on)|follow us|tweet this|copy link)\b/i],['a "read more" or related list',/^\s*(read (more|next|also)|related( stories| articles)?|more (from|on)|you (may|might) also like|recommended)\b/i],['a cookie or rights notice',/\b(cookies?( policy)?|all rights reserved|terms of (use|service)|privacy policy)\b/i],['an app or comment prompt',/\b(download (the|our) app|leave a comment|join the conversation|comments? \(\d*\))\b/i],/* 29 Dec 2026, the second exam (read-12): faults it could not see */['computer code',/^\s*(window\.[\w.]+\s*(=|\.push)|(let|var|const) \w+ ?=|googletag\.|\}\);?\s*$)/],['readers\' comments',/^\s*(report comment|\d+ thoughts? on\b|comments \d+$|leave a reply|log ?in to (reply|comment))/i]];
 const hit={},ex=[];n.querySelectorAll('p,li,h2,h3,h4,figcaption,div')/* not links or spans: a story that mentions a newsletter in a sentence is not a leftover */.forEach(e=>{if(e.children.length>2)return;const t=(e.textContent||'').replace(/\s+/g,' ').trim();if(t.length<2||t.length>160)return;for(const[k,re]of KINDS)if(re.test(t)){hit[k]=(hit[k]||0)+1;if(show)ex.push(e.tagName+(e.className?'.'+String(e.className).slice(0,30):'')+' < '+(e.parentNode.tagName||'')+': '+t.slice(0,110));break}});
 const kinds=Object.keys(hit),blocks=Object.values(hit).reduce((a,b)=>a+b,0),paid=!!(n.pw||n.gate||n.nofree||n.gated_preview);
 /* MISSING: long paragraphs of the page that are not in the story. Two or more, because one is often a caption or a legal line. Not counted: menus, side boxes, readers' comments (a recipe page has hundreds) and "republish this" notices.
    EXTRA: the page states its own length and the story is far past it. */
 let miss=0,extra=0;if(!paid&&words)try{const h=await fetchText(u,t=>/<p[\s>]/i.test(t),[]),d=new DOMParser().parseFromString(h,'text/html'),nm=s=>String(s||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,''),T=nm(tx),L=new Set();
  /* only paragraphs standing in the story's own part of the page count: a paragraph that did come through is in the same box, or one box further out. Five of seven sites it had named were false alarms: teasers and sign-up text from elsewhere on the page */
  const own1=e=>{let b=e.parentElement;for(let i=0;b&&i<2&&b!==d.body;i++,b=b.parentElement)if([...b.querySelectorAll('p')].slice(0,60).some(x=>{const t=nm(x.textContent);return t.length>90&&T.includes(t.slice(0,60))}))return true;return false};
  d.querySelectorAll('p').forEach(e=>{if(e.closest('nav,footer,header,aside,form,dialog,figure,blockquote.instagram-media,[hidden],[id*="comment" i],[class*="comment" i],[class*="republish" i],[class*="newsletter" i],[class*="related" i],[class*="promo" i],[class*="author" i],[class*="bio" i],[class*="disclaimer" i]'))return;const s=e.textContent.replace(/\s+/g,' ').trim();if(s.length>170&&!/republish|creative commons|cookies|all rights reserved|affiliate|commission|personal data|privacy policy/i.test(s)&&!T.includes(nm(s).slice(0,60))&&own1(e))L.add(nm(s).slice(0,60))});miss=L.size;
  let own=0;d.querySelectorAll('script[type="application/ld+json"]').forEach(x=>{try{const go=o=>{if(!o||typeof o!=='object')return;if(Array.isArray(o))return o.forEach(go);go(o['@graph']);own=Math.max(own,+o.wordCount||0,String(o.articleBody||'').split(/\s+/).length)};go(JSON.parse(x.textContent))}catch(e){}});if(own>200&&words>own*1.6&&words-own>250)extra=words-own;/* the page states a length and the story has far less of it */if(own>300&&words<own*.55&&!miss)miss=2;
  const s1=(sum.match(/^.{40,}?[.!?](?=\s|$)/)||[])[0];if(s1&&!miss&&words>=150&&nm(d.body.textContent).includes(nm(s1).slice(0,60))&&!T.includes(nm(s1).slice(0,60))&&!nm(d.title).includes(nm(s1).slice(0,30)))miss=-1}catch(e){}
 /* the last line of the story breaks off in the middle of a sentence */
 {const P=[...n.querySelectorAll('p,li,h2,h3,h4,blockquote,td')].filter(x=>x.textContent.trim()),z=P[P.length-1];if(!paid&&z&&z.tagName==='P'&&z.textContent.trim().length>=8&&/[\p{Ll},]$/u.test(z.textContent.trim())){hit['an ending in mid-sentence']=1;kinds.push('an ending in mid-sentence')}}
 return{v:paid?'PAID':words<150?'THIN':miss>=2?'MISSING':blocks>=1||hit['an ending in mid-sentence']/* one is enough (release exam, 29 Dec 2026): a reader sees one sign-up line as surely as three */?'LEFTOVERS':extra?'EXTRA':'OK',miss,extra,words,tier:n.tier||'',left:hit,ex,incomplete:!!n.incomplete,log:(LG[u]||[]).slice(-2),b}};

(async()=>{
 const app=await openApp(),pages=[app.page];for(let i=1;i<LANES;i++){const p=await app.ctx.newPage();await p.addInitScript(()=>{window.CYDIRECT=1});await p.goto(app.url,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1200);await p.evaluate(()=>{setInterval(()=>dispatchEvent(new Event('wheel')),800)});pages.push(p)}
 const rows=[];let k=0;
 const lane=async p=>{for(;;){const s=pick[k++];if(!s)return;const [name,feed]=s,links=feed===null?[name]:await feedLinks(feed),row={site:name,stories:[]};
   if(!links.length)row.v='NO LIST';/* the catalog check's business, not this one's */
   for(const u of links){/* a podcast or a video is known from the list; a 'picture post' is only a guess (Engadget, Drudge Report and Dicebreaker give a picture and one line for a full story), so that one is read, and called a picture post only if the page has little to read either */if(u.kind&&!/^a picture/.test(u.kind)){row.stories.push({host:new URL(u).hostname,v:'NOT AN ARTICLE',why:u.kind});continue}const r=await Promise.race([new Promise(res=>setTimeout(()=>res({v:'NOT READ',why:'gave up after '+DEADLINE/1000+' s'}),DEADLINE)),p.evaluate(measure,[String(u),SHOW||!!LINES,u.sum||'',!!REPEAT]).catch(e=>({v:'NOT READ',why:String(e.message).slice(0,120)}))]);
    if(r.why&&/gave up/.test(r.why)){try{await p.goto(app.url,{waitUntil:'domcontentloaded'});await p.waitForTimeout(1200)}catch(e){}}
    if(u.kind&&(r.v==='THIN'||(r.words!==undefined&&r.words<140))){row.stories.push({host:new URL(u).hostname,v:'NOT AN ARTICLE',why:u.kind});continue}
    if(SHOW&&r.ex)r.ex.forEach(x=>console.log('    '+x));if(LINES&&r.ex)for(const x of r.ex)LEFT.push({host:new URL(u).hostname.replace(/^www\./,''),line:x.replace(/^[^:]*: /,'')});delete r.ex;if(r.b){const h=new URL(u).hostname.replace(/^www\./,''),m=REP[h]=REP[h]||{n:0,l:new Map()};m.n++;for(const [x,o] of new Map(r.b)){const c=m.l.get(x)||[0,0];m.l.set(x,[c[0]+1,c[1]+o])}delete r.b}row.stories.push({host:new URL(u).hostname,...r})}
   /* a site is called by its worse story only when both agree; one bad story of two is "MIXED" */
   if(!row.v){const vs=row.stories.map(x=>x.v);row.v=vs.every(v=>v===vs[0])?vs[0]:vs.includes('OK')?'MIXED':vs[0]}
   rows.push(row);console.log(row.v.padEnd(16)+name+row.stories.map(x=>'  ['+x.v+(x.words!==undefined?' '+x.words+'w':'')+(x.tier&&x.tier!=='direct'?' via '+x.tier:'')+(Object.keys(x.left||{}).length?' +'+Object.keys(x.left).join(', '):'')+(x.why?' '+x.why:'')+(x.v==='NOT READ'&&x.log&&x.log.length?' - '+String(x.log[x.log.length-1]).slice(0,90):'')+']').join(''))}};
 await Promise.all(pages.map(lane));await app.close();
 const count={};rows.forEach(r=>count[r.v]=(count[r.v]||0)+1);
 /* the goal: nine written stories in ten come out clean */
 const read=rows.flatMap(r=>r.stories).filter(x=>!/PAID|NOT AN ARTICLE/.test(x.v)),clean=read.filter(x=>x.v==='OK').length,goal='Clean: '+clean+' of '+read.length+' written stories ('+Math.round(100*clean/Math.max(1,read.length))+'%; the goal is 90%)'+(clean>=read.length*.9?', met.':', NOT met.');console.log('\n'+goal);
 console.log('\nreading check: '+rows.length+' sites - '+Object.entries(count).sort((a,b)=>b[1]-a[1]).map(([k,v])=>v+' '+k).join(', '));
 if(REPEAT){let K={};try{K=JSON.parse(fs.readFileSync(path.resolve(__dirname,'lines.json'),'utf8'))}catch(e){}const P={};for(const h in REP){const l=[...REP[h].l].filter(([x,c])=>c[0]>=3&&!(K[h]||[]).includes(x)).map(([x,c])=>({line:x,stories:c[0]+' of '+REP[h].n,...(c[1]&&{note:'a heading with text of its own under it'})}));if(l.length)P[h]=l}fs.writeFileSync(REPEAT,JSON.stringify(P,null,1))}
 if(LINES)fs.writeFileSync(LINES,JSON.stringify(LEFT));
 const out=arg('--json');if(out)fs.writeFileSync(out,JSON.stringify({at:new Date().toISOString(),day:DAY,sites:SITES.length,count,rows},null,1));
 /* --md: the same, as a page a person can read (worst first) */
 const md=arg('--md');if(md){const ORD=['NOT READ','THIN','MISSING','LEFTOVERS','EXTRA','MIXED','PAID','NO LIST','NOT AN ARTICLE','OK'],what=x=>x.v+(x.words!==undefined?', '+x.words+' words':'')+(x.miss>0?', '+x.miss+' long paragraph'+(x.miss===1?'':'s')+' left out':x.miss<0?', opening line from the list not found':'')+(x.extra?', about '+x.extra+' words too many':'')+(x.tier&&x.tier!=='direct'?', by the "'+x.tier+'" route':'')+(Object.keys(x.left||{}).length?', with '+Object.keys(x.left).join(' and '):'')+(x.why?', '+x.why:'')+(x.v==='NOT READ'&&x.log&&x.log.length?' ('+String(x.log[x.log.length-1]).slice(0,110)+')':'');
  fs.writeFileSync(md,'# How well the app reads the sites in its own lists\n\nTwo fresh stories from each of '+rows.length+' sites (of '+SITES.length+'; the sample moves on every run), read by the app\'s own reader. No story text is kept.\n\n**'+Object.entries(count).sort((a,b)=>b[1]-a[1]).map(([k,v])=>v+' '+k).join(', ')+'**\n\n'+goal+'\n\n| Site | Verdict | Story 1 | Story 2 |\n|---|---|---|---|\n'+rows.sort((a,b)=>ORD.indexOf(a.v)-ORD.indexOf(b.v)).filter(r=>r.v!=='OK').map(r=>'| '+r.site+' | '+r.v+' | '+(r.stories[0]?what(r.stories[0]):'')+' | '+(r.stories[1]?what(r.stories[1]):'')+' |').join('\n')+'\n\nRead cleanly: '+rows.filter(r=>r.v==='OK').map(r=>r.site).join(', ')+'.\n')}
})();
