/* 29 Dec 2026, the release exam, Round 1: "earlier coverage" only links one running story, a book in Scroll keeps its line, typed notes survive Back,
   Back closes Find and Focus before the story, a first start without a connection recovers by itself, sport never takes the cover from real news,
   and no member's address goes to an outside helper or into a report. */
const {APP}=require('./env');const {mock,seed,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x))}else console.log('ok',n)};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:412,height:915}}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await mock(p,{n:6});
 await p.addInitScript(s=>{if(!localStorage.getItem('folio'))localStorage.setItem('folio',JSON.stringify(s))},{...seed(['Alpha','Beta']),sel:'all',scroll:'vertical'});
 await p.goto('file://'+APP);await p.waitForFunction(()=>typeof items!=='undefined'&&Object.values(items).flat().length>8);await sleep(700);
 const t=await p.evaluate(()=>{const A=S.feeds[0].id,B=S.feeds[1].id,m=(t,f,x)=>({title:t,feedId:f||A,date:Date.now(),link:'https://x.test/'+t.length+t.slice(0,9),summary:'',...x}),r=(a,b)=>sameRun(a,b);return{
  yes:[r(m('Putin apologizes to Finland for Russian missile incursion'),m('Ukraine briefing: Putin admits Russian missile entered Finland',B)),r(m('World leaders condemn US strike on Cuba'),m('UK expresses concern over US strike on Cuba',B))],
  no:[r(m('Best deals on Pixel phones today'),m('Pixel phones get deals at Amazon',B)),r(m('Scientists find new planet near star'),m('Scientists find new frog near river',B)),r(m('Mars mission podcast: rover lands'),m('Mars rover lands on crater',B)),r(m('Mars rover lands',A,{audio:'x'}),m('Mars rover lands on crater',B)),r(m('Odd man out? Vance keeps low profile over Trump’s Cuba attack'),m('The Murdoch primary: mogul’s attacks threaten Vance bid to succeed Trump',B))],
  sp:['South Africa beat England by 191 runs in second Test','History-making darts player aiming for world title','Aston Villa vs Liverpool: Premier League predictions'].map(x=>sportItem(m(x))),
  ns:['Storm batters US east coast','North Korea holds second test of missile','Dock strikers reach a pay deal','Senate passes budget'].map(x=>sportItem(m(x))),
  rep:[repUrl('https://site.test/feed/9f3c2abc?token=zz'),repUrl(CAT[0].f[0][1])===CAT[0].f[0][1]],pub:[pubFeed('https://user.substack.com/feed/private/abc123',true),pubFeed(CAT[0].f[0][1],true)]}});
 ck('one running story is linked across sites',t.yes.every(Boolean),t.yes);ck('deals, podcasts and loose matches are not',!t.no.some(Boolean),t.no);
 ck('sport is recognized by its headline',t.sp.every(Boolean),t.sp);ck('and storms, missiles and strikes are not sport',!t.ns.some(Boolean),t.ns);
 ck('a report names a private address by its site only',t.rep[0]==='https://site.test/…'&&t.rep[1],t.rep);ck('a private address never goes to a helper',!t.pub[0]&&t.pub[1],t.pub);
 const on=()=>p.evaluate(()=>({rd:$('#rd').classList.contains('on'),find:!!$('#rfind')&&!$('#rfind').hidden,foc:$('#rd').classList.contains('focus'),ask:!!$('#ask')}));
 await p.evaluate(()=>openReader(Object.values(items).flat()[0]));await sleep(1800);
 await p.evaluate(()=>{storyNote(curA)});await p.fill('#ask-i','Ask Sam');await p.goBack();await sleep(300);let s=await on();ck('Back closes the note, not the story',s.rd&&!s.ask,s);
 await p.evaluate(()=>{storyNote(curA)});await sleep(200);ck('the words come back',await p.inputValue('#ask-i')==='Ask Sam');await p.click('#ask [data-a="0"]');await sleep(300);
 await p.evaluate(()=>{storyNote(curA)});await sleep(200);ck('Cancel clears them',await p.inputValue('#ask-i')==='');await p.click('#ask [data-a="0"]');await sleep(400);ck('a closed box leaves no Back step behind',await p.evaluate(()=>LAYER[LAYER.length-1])==='reader');
 await p.evaluate(()=>openFind());await sleep(200);await p.goBack();await sleep(300);s=await on();ck('Back closes Find first',s.rd&&!s.find,s);
 await p.evaluate(()=>focusTog());await sleep(200);await p.goBack();await sleep(300);s=await on();ck('Back leaves Focus first',s.rd&&!s.foc,s);
 await p.goBack();await sleep(700);s=await on();ck('then Back closes the story',!s.rd,s);
 const bk=await p.evaluate(()=>{bkMark('b1',3,.4);S.bkpos.b1.m={i:4,k:'x',o:2,d:0};bkMark('b1',3,.4);const same=!!S.bkpos.b1.m;bkMark('b1',4,.1);return[same,!S.bkpos.b1.m]});ck('a book keeps its line until it moves on',bk[0]&&bk[1],bk);
 const f=await p.evaluate(async()=>{for(const k in items)items[k]=[];S.feeds.forEach(f=>state[f.id]='err');S.lastLoad=Date.now();dispatchEvent(new Event('offline'));dispatchEvent(new Event('online'));for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,100));if(!noneYet())return true}return false});ck('back online with nothing to show: the stories come at once',f);
 ck('no page errors',!errs.length,errs[0]);await b.close();console.log(bad?bad+' FAILED':'exam1 all passed');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL crash',e.message);process.exit(1)});
