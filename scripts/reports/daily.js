/* PROBLEM REPORTS, READ EVERY DAY (AI-PLAN.md "later" list; David, 6 Dec 2026: "problem reports read daily (which should
 * include sites that are marked as looking odd)").
 *
 * People send two kinds of report from the app: "Report a problem" (Settings) and "Send a messy story" (a story's
 * "Something wrong?" menu - a story that looks odd). Both land in the site worker's report box (docs/worker/share-worker.js,
 * GET /api/insights). Until now somebody had to remember to open that box. This reads it:
 *
 *   1. lists every report that is not marked fixed, newest first, and says which are NEW since the last run;
 *   2. for each story address in a report, reads that story again with TODAY'S app reader (scripts/rules/sample.js --urls)
 *      and says how it comes out now - so a report the cleaner has since fixed is told apart from one that still stands;
 *   3. groups the reports by site, because three odd stories from one site is one job, not three.
 *
 * IT CHANGES NOTHING: it does not mark a report, edit the app or write to the report box. It writes one page for a person
 * (or the daily Claude task) to act on.
 *
 * PRIVACY: a report carries what a person typed. The page this writes is for the developer's eyes: it goes to --out (a
 * folder that is NOT committed - report-out/ is in .gitignore) and never to a branch of this public repository. The only
 * thing kept between runs is --seen, a list of report times (numbers), which says nothing about anybody.
 *
 * THE KEY: the report box needs the worker's INSIGHTS_KEY. In a Claude cloud session the connection supplies it by itself;
 * anywhere else set INSIGHTS_KEY. Without either this says so and stops.
 *
 *   (in a cloud session Node's own fetch needs NODE_USE_ENV_PROXY=1 to go through that connection)
 *   node scripts/reports/daily.js [--out report-out] [--seen .github/reports/seen.json] [--no-read] [--days 60] [--new-hours 26]
 */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const R=path.resolve(__dirname,'../..'),OUT=path.resolve(arg('--out')||R+'/report-out'),SEEN=path.resolve(arg('--seen')||R+'/.github/reports/seen.json');
const DAYS=+(arg('--days')||60),HOURS=+(arg('--new-hours')||0),/* --new-hours 26: 'new' means sent in the last 26 hours, and nothing is kept between runs */BOX=process.env.INSIGHTS_URL||'https://cypressreader.com/api/insights';
const one=x=>String(x||'').replace(/\s+/g,' ').trim();
const urlsOf=t=>[...new Set((String(t||'').match(/https?:\/\/[^\s"'<>)]+/g)||[]).map(u=>u.replace(/[.,;]+$/,'')))].filter(u=>!/cypressreader\.(com|github\.io)/.test(u));
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return'?'}};
(async()=>{
 let j;try{const r=await fetch(BOX,{headers:process.env.INSIGHTS_KEY?{authorization:'Bearer '+process.env.INSIGHTS_KEY}:{},signal:AbortSignal.timeout(30000)});
  if(!r.ok)throw new Error('the report box answered HTTP '+r.status+(r.status===401||r.status===403?' (no key: set INSIGHTS_KEY, or run this in a Claude cloud session that is connected to it)':''));j=await r.json()}
 catch(e){console.log('reports: could not read the report box - '+String(e.message||e).slice(0,200));process.exit(0)}
 let seen=[];try{seen=JSON.parse(fs.readFileSync(SEEN,'utf8'))}catch(e){}
 const was=new Set(seen),lim=Date.now()-DAYS*864e5;
 const open=(j.reports||[]).filter(r=>r.st!=='fixed'&&r.t>lim).sort((a,b)=>b.t-a.t).map(r=>{
  const kind=r.kind==='messy'?'looks odd':r.kind==='email'?'email':'problem',msg=one(r.msg).replace(/^Messy story:\s*/,'').replace(/^Email:\s*/,'');
  /* the story the report is about: a messy report names it in the message; a problem report carries "Story: <address>" in its details */
  const us=r.kind==='email'?[]:urlsOf(r.kind==='messy'?r.msg:(String(r.info||'').match(/Story:\s*(\S+)/)||[])[0]||'');
  return{t:r.t,isNew:HOURS?r.t>Date.now()-HOURS*36e5:!was.has(r.t),kind,v:r.v||'',st:r.st||'new',said:one(msg.replace(/https?:\/\/\S+/g,'')).slice(0,300)||'(no note)',url:us[0]||''}});
 /* 26 Dec 2026 (David: 'What's the point in sending odd stories if you can't view them to fix them?'): the box also holds the headline, the
    phone's own log and what it kept (?messy=<t>), and a Google News link is turned into the real address the way the app does it. */
 const UA={'user-agent':'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Mobile Safari/537.36'};
 const real=async u=>{const id=(u.match(/news\.google\.com\/(?:rss\/)?(?:articles|read)\/([\w-]+)/)||[])[1];if(!id)return u;
  for(let go=0;go<3;go++)try{const pg=await(await fetch('https://news.google.com/rss/articles/'+id+'?hl=en-US&gl=US&ceid=US:en',{headers:UA,signal:AbortSignal.timeout(20000)})).text(),sg=/data-n-a-sg="([^"]+)"/.exec(pg),ts=/data-n-a-ts="([^"]+)"/.exec(pg);if(!sg||!ts)throw 0;
   const q=JSON.stringify([[['Fbv4je',JSON.stringify(['garturlreq',[['X','X',['X','X'],null,null,1,1,'US:en',null,1,null,null,null,null,null,0,1],'X','X',1,[1,1,1],1,1,null,0,0,null,0],id,+ts[1],sg[1]]),null,'generic']]]);
   const x=/garturlres\\",\\"(https?:[^"\\]+)/.exec(await(await fetch('https://news.google.com/_/DotsSplashUi/data/batchexecute',{method:'POST',headers:{...UA,'content-type':'application/x-www-form-urlencoded;charset=UTF-8'},body:'f.req='+encodeURIComponent(q),signal:AbortSignal.timeout(20000)})).text());if(x)return x[1]}catch(e){await new Promise(r=>setTimeout(r,4000))}
  return u};
 for(const r of open)if(r.kind==='looks odd'){
  try{let d=await(await fetch(BOX+'?messy='+r.t,{headers:process.env.INSIGHTS_KEY?{authorization:'Bearer '+process.env.INSIGHTS_KEY}:{},signal:AbortSignal.timeout(30000)})).json();if(d.messy&&d.messy.u)d=d.messy;
   r.head=one(d.t).slice(0,160);r.phone=(d.lg||[]).slice(-2).map(x=>one(x).slice(0,160));r.kept=one(String(d.kept||'').replace(/<[^>]*>/g,' ')).split(' ').filter(Boolean).length}catch(e){}
  if(r.url)r.url=await real(r.url)}
 /* A REPORT IS WRITTEN BY A STRANGER, SO ITS ADDRESS IS NOT TRUSTED: a story is only opened again when it is on a site the app's
    own lists already offer (or a Google News link, which is how several of those sites are followed). Anything else is listed, not opened. */
 const src=fs.readFileSync(R+'/www/index.html','utf8'),known=new Set(['news.google.com']);
 for(const nm of ['CAT','CATX','EXT','CATY','CATW']){const a=src.indexOf('\nconst '+nm+'='),b=src.indexOf('\nconst ',a+10);if(a<0)continue;
  for(const m of src.slice(a,b>a?b:a+900000).matchAll(/https?:\/\/[^\s"'|,\]]+/g)){const h=host(m[0]).replace(/^(feeds|rss)\./,'');known.add(h);known.add(h.split('.').slice(-2).join('.'));const q=(m[0].match(/site(?:%3A|:)([a-z0-9.-]+)/i)||[])[1];if(q)known.add(q.replace(/^www\./,''))}}
 const trusted=u=>{const h=host(u);return known.has(h)||known.has(h.split('.').slice(-2).join('.'))};
 const withUrl=open.filter(r=>r.url&&trusted(r.url));
 /* read each reported story again with today's reader */
 const now=new Map();
 if(withUrl.length&&!process.argv.includes('--no-read')){fs.mkdirSync(OUT,{recursive:true});const uf=path.join(OUT,'urls.txt'),jf=path.join(OUT,'read.json');
  fs.writeFileSync(uf,[...new Set(withUrl.map(r=>r.url))].join('\n'));
  try{execFileSync('node',[path.join(R,'scripts/rules/sample.js'),'--urls',uf,'--json',jf],{stdio:'ignore',timeout:25*60000});
   for(const row of JSON.parse(fs.readFileSync(jf,'utf8')).rows||[]){const s=(row.stories||[])[0]||{v:row.v};
    now.set(row.site,s.v+(s.words!==undefined?', '+s.words+' words':'')+(Object.keys(s.left||{}).length?', with '+Object.keys(s.left).join(' and '):'')+(s.why?' ('+s.why+')':'')+(s.v==='NOT READ'&&s.log&&s.log.length?' ('+String(s.log[s.log.length-1]).slice(0,90)+')':''))}}
  catch(e){console.log('reports: the stories could not be read again ('+String(e.message||e).slice(0,120)+')')}}
 const bySite={};for(const r of open){const h=r.url?host(r.url):r.kind==='email'?'(emails)':'(no story named)';(bySite[h]=bySite[h]||[]).push(r)}
 const day=t=>new Date(t).toLocaleDateString('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric'});
 const fresh=open.filter(r=>r.isNew).length,n=(k,w)=>k+' '+w+(k===1?'':'s');
 let md='# Problem reports, read '+new Date().toLocaleDateString('en-US',{timeZone:'America/Los_Angeles',weekday:'long',month:'long',day:'numeric'})+'\n\n';
 md+='**'+n(open.length,'report')+' not marked fixed** (last '+DAYS+' days): '+(k=>k+(k===1?' story':' stories'))(open.filter(r=>r.kind==='looks odd').length)+' sent as looking odd, '+n(open.filter(r=>r.kind==='problem').length,'problem')+', '+n(open.filter(r=>r.kind==='email').length,'email')+'. **'+fresh+' new since the last read.**\n\n';
 md+='"Today" is how the app\'s reader, as it is now, handles the same story: OK means the cleaner may already have fixed it (look once, then mark it fixed); anything else still stands. A layout complaint (a picture, a gap) cannot be judged by re-reading and needs a look on a screen.\n';
 for(const [h,rs] of Object.entries(bySite).sort((a,b)=>b[1].length-a[1].length||b[1][0].t-a[1][0].t)){
  md+='\n## '+h+' - '+n(rs.length,'report')+'\n\n';
  for(const r of rs)md+='- '+(r.isNew?'**NEW** ':'')+day(r.t)+', app '+(r.v||'?')+', '+r.kind+': "'+r.said+'"'+(r.head?'  \n  Headline: '+r.head:'')+(r.phone&&r.phone.length?'  \n  On the phone: '+(r.kept>3?r.kept+' words kept':'nothing kept')+'; '+r.phone.join('; '):'')+(r.url?'  \n  '+r.url+'  \n  Today: '+(now.get(r.url)||(trusted(r.url)?'not read again':'not opened (not a site in the app\'s lists)')):'')+'\n'}
 fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(path.join(OUT,'today.md'),md);
 if(!HOURS){fs.mkdirSync(path.dirname(SEEN),{recursive:true});fs.writeFileSync(SEEN,JSON.stringify([...new Set([...seen,...open.map(r=>r.t)])].sort().slice(-2000)))}
 console.log('reports: '+open.length+' not fixed, '+fresh+' new, '+Object.keys(bySite).length+' sites -> '+path.join(OUT,'today.md'));
})();
