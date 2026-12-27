/* WHAT IS TRUE RIGHT NOW (David picked it, 25 Dec 2026): five lines, written every morning by the self-check run onto the "self-check" branch
 * (NOW.md) and read first by whoever starts work. It reads; it changes nothing. HANDOFF.md stays the long memory.
 *   node scripts/now.js [--out NOW.md]        in a cloud session: NODE_USE_ENV_PROXY=1 node scripts/now.js                                   */
const {execFileSync}=require('child_process'),fs=require('fs'),path=require('path');const R=path.resolve(__dirname,'..');
const git=(...a)=>{try{return execFileSync('git',a,{cwd:R,encoding:'utf8',maxBuffer:1<<27,stdio:['ignore','pipe','ignore']}).trim()}catch(e){return ''}};
const pt=d=>new Date(d).toLocaleString('en-US',{timeZone:'America/Los_Angeles',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+' PT';
const lab=ref=>(git('grep','-hoE',"APP_LABEL='[^']+'",ref,'--','www/index.html').match(/'([^']+)'/)||[])[1]||'?';
const plu=(n,w)=>n+' '+w+(n===1?'':'s');
(async()=>{
 git('fetch','-q','--depth','400','origin','+refs/heads/main:refs/remotes/origin/main');const L=[];let todo='';
 const tag=git('ls-remote','--tags','origin').split('\n').map(l=>(/refs\/tags\/v(\d+)$/.exec(l)||[])[1]).filter(Boolean).sort((a,b)=>b-a)[0];
 git('fetch','-q','--depth','1','origin','+refs/tags/v'+tag+':refs/tags/v'+tag);
 const out=lab('v'+tag),when=git('log','-1','--format=%cI','v'+tag);L.push('**Out now:** '+out+(when?', since '+pt(when):'')+(lab('origin/main')!==out?'. '+lab('origin/main')+' is merged but not built yet':'')+'.');
 /* branches touched in the last ten days whose app differs from the released one */
 const br=git('ls-remote','--heads','origin').split('\n').map(l=>l.split('\t')).filter(x=>x[1]&&x[1].startsWith('refs/heads/claude/')).map(x=>x[1].slice(11)),wait=[];
 if(br.length)for(let i=0;i<br.length;i+=60)git('fetch','-q','--depth','30','origin',...br.slice(i,i+60).map(b=>'+refs/heads/'+b+':refs/remotes/origin/'+b));
 const base=git('log','-1','--format=%ct','v'+tag);
 for(const b of br){const n=git('log','--since='+base,'--no-merges','--format=%h','origin/'+b,'--not','origin/main','--','www/index.html').split('\n').filter(Boolean).length;if(n)wait.push(b+' ('+plu(n,'change')+', last '+pt(git('log','-1','--format=%cI','origin/'+b))+')')}
 L.push('**Finished but not out:** '+(wait.length?wait.join('; '):'nothing')+'.');
 try{const r=await fetch('https://cypressreader.com/api/insights',{headers:process.env.INSIGHTS_KEY?{authorization:'Bearer '+process.env.INSIGHTS_KEY}:{},signal:AbortSignal.timeout(2e4)});if(!r.ok)throw r.status;const j=await r.json(),o=(j.reports||[]).filter(x=>x.st!=='fixed'),k=s=>o.filter(x=>(x.st||'new')===s).length;
  L.push('**Reports still open:** '+(o.length?o.length+' ('+[['new','new'],['ask','sent to Claude'],['working','being worked on']].filter(x=>k(x[0])).map(x=>k(x[0])+' '+x[1]).join(', ')+')':'none')+'.')}catch(e){const no=!process.env.INSIGHTS_KEY;todo=no?'The count of open reports needs a key. In GitHub, open this repository, Settings, Secrets and variables, Actions, New repository secret: name INSIGHTS_COUNT_KEY, value the count key from Cloudflare (docs/worker/INSIGHTS.md, step 5).':e===401?'The key for the open reports was turned down. Put the same INSIGHTS_COUNT_KEY in GitHub (Settings, Secrets and variables, Actions) as in Cloudflare.':'The report box did not answer this morning ('+(typeof e==='number'?'code '+e:'no connection')+'). Nothing to do unless it says so again tomorrow.';L.push('**Reports still open:** not known, see the note at the top.')}
 let bad=null;try{const g=process.env.GH_TOKEN||process.env.GITHUB_TOKEN,repo=process.env.GITHUB_REPOSITORY||'cypressreader/cypress-android';let j;if(g)j=await(await fetch('https://api.github.com/repos/'+repo+'/actions/runs?per_page=60',{headers:{authorization:'Bearer '+g}})).json();else j=JSON.parse(execFileSync('gh',['api','repos/'+repo+'/actions/runs?per_page=60'],{encoding:'utf8',maxBuffer:1<<26}));
  const seen=new Set();bad=[];for(const x of j.workflow_runs){const k=x.name+'|'+x.head_branch;if(x.status!=='completed'||x.conclusion==='cancelled'||seen.has(k))continue;seen.add(k);if(x.conclusion==='failure'&&Date.now()-Date.parse(x.created_at)<3*864e5)bad.push(x.name+' on '+x.head_branch+' ('+pt(x.created_at)+')')}}catch(e){}
 L.push('**Checks that failed, last three days:** '+(bad===null?'could not be read':bad.length?bad.join('; '):'none')+'.');
 try{const d=JSON.parse(git('show','origin/main:docs/app/world-edition.json')),C=require('./edition/floor.js').count(d);L.push('**The magazine:** No. '+d.issue+' of '+d.date+', live since '+pt(d.rev)+'. '+C.map(e=>e.name+' '+plu(e.n,'story').replace('storys','stories')+', '+plu(e.p,'picture')).join('; ')+'.')}catch(e){L.push('**The magazine:** could not be read.')}
 const t='# Right now\n\nWritten '+pt(Date.now())+' by a script. Nothing here is from memory.\n\n'+(todo?'> **To do:** '+todo+'\n\n':'')+L.map((x,i)=>(i+1)+'. '+x).join('\n')+'\n',o=process.argv.indexOf('--out');if(o>0)fs.writeFileSync(process.argv[o+1],t);console.log(t)})();
