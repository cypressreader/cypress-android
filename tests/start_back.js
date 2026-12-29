/* A damaged library (release exam, Dec 2026). 1: a backup with parts of the wrong shape is cleaned, and the app starts on it. 2: when a library still stops the
   start, the "couldn't start" screen offers the last daily copy, keeps the damaged library, and the app comes back with the reader's sites. */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');const app=fs.readFileSync(process.env.APP||path.join(__dirname,'../www/index.html'),'utf8'),O='https://x.test/';let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+(c||x===undefined?'':' '+JSON.stringify(x)))};
(async()=>{const br=await chromium.launch();const mk=async(body)=>{const c=await br.newContext({viewport:{width:412,height:800}});c.body=body||app;await c.route('**/*',r=>r.request().url()===O?r.fulfill({contentType:'text/html',body:c.body}):r.request().url()===O+'e'?r.fulfill({contentType:'text/html',body:'<p>'}):r.abort());return c};
const lib={feeds:[{id:'a1',title:'A',url:'https://a.test/f'},{id:'a2',title:'B',url:'https://b.test/f'}],folders:[],saved:[{link:'https://a.test/1',title:'One',date:Date.now(),feedId:'a1'}],hl:[],mute:[],sk:[],hist:[],read:{},onboarded:1,sel:'today'};
const c=await mk(),p=await c.newPage();await p.goto(O+'e');await p.evaluate(l=>localStorage.setItem('folio',JSON.stringify(l)),lib);await p.goto(O);await p.waitForTimeout(1500);
const broken=[['sel',7],['st',{x:null}],['st',{d:{x:null},fin:7}],['rps',7],['mute',[null,7,'golf']],['hist',[null,7]],['saved',[{link:'https://a.test/1',date:'x'},null,7]]];
const out=await p.evaluate(b=>b.map(([k,v])=>JSON.stringify(Object.assign(cleanLib({...JSON.parse(JSON.stringify(S)),[k]:v}),{onboarded:1}))),broken);
await Promise.all(out.map(async(o,i)=>{const c2=await mk(),q=await c2.newPage();const er=[];q.on('pageerror',e=>er.push(String(e).slice(0,120)));await q.addInitScript(o=>localStorage.setItem('folio',o),o);await q.goto(O);await q.waitForTimeout(2500);ok('a backup with a damaged "'+broken[i][0]+'" is cleaned and starts',await q.evaluate(()=>window.__CYBOOT&&!document.getElementById('cyfail'))&&!er.length,er);await c2.close()}));
/* 2 */
await p.evaluate(async()=>{localStorage.removeItem('folio-day');S.onboarded=1;await libDay();await new Promise(r=>setTimeout(r,300));flushSave()});
ok('a daily copy is kept',(await p.evaluate(async()=>(await libDays()).length))>0);
await p.goto(O+'e');await p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('folio'));d.BREAK=1;localStorage.setItem('folio',JSON.stringify(d))});
/* a library this version can't start on, whatever the reason */c.body=app.replace("if(S&&/^(classic|gallery|essay)$/","if(S&&S.BREAK)throw new TypeError('S.x is undefined');\nif(S&&/^(classic|gallery|essay)$/");ok('the test can break the start',c.body!==app);
await p.goto(O);await p.waitForTimeout(800);ok('the screen offers the last daily copy',await p.evaluate(()=>{const b=document.querySelector('#cyfail #cylib');return !!b&&!b.hidden}));
await p.click('#cylib button');await p.waitForTimeout(4500);const r=await p.evaluate(()=>({f:!!document.getElementById('cyfail'),n:S.feeds.length,s:S.saved.length,k:(localStorage.getItem('folio-bad')||'').includes('BREAK')}));
ok('the app starts again with the sites and saved stories',!r.f&&r.n===2&&r.s===1,r);ok('and the damaged library is kept',r.k,r);
console.log(bad?bad+' failed':'start_back all passed');await br.close();process.exit(bad?1:0)})();
