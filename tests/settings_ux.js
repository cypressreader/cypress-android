/* Settings and reader UX: the "Aa" appearance popover in the reader bar, the live sample passage on the Reading page, the support rows in one group, and "Reset look and reading" that keeps feeds, folders, saved stories and highlights. */
const {APP}=require('./env');const {mock,seed,PW}=require('./mock');const {chromium}=require(PW);
let bad=0,n=0;const ck=(nm,ok,x)=>{n++;if(!ok){bad++;console.log('FAIL',nm,x||'')}else console.log('ok',nm)};
const P=k=>'<p>'+('Paragraph '+k+' of the story with enough ordinary words to make a real paragraph for reading. ').repeat(6)+'</p>';
(async()=>{const b=await chromium.launch();
 for(const [W,H,touch] of [[390,800,true],[1100,820,false]]){
  const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:touch,isMobile:W<700});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await mock(p,{n:3});
  await p.goto('file://'+APP);await p.waitForTimeout(1500);await p.click('text=Get started').catch(()=>{});
  const t=W+': ';
  /* reader: the Aa popover */
  await p.evaluate(async html=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());const f=S.feeds[0];const a={feedId:f.id,title:'Aa story',link:'https://w.test/aa',date:Date.now(),summary:'x',img:'',html};items[f.id]=[a,...(items[f.id]||[])];S.sel='all';S.scroll='vertical';S.fs=18;S.lh=1.68;S.sep=false;render();await openReader(a);await new Promise(r=>setTimeout(r,2200))},P(1)+P(2)+P(3)+P(4));
  const q=(sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return {hidden:e.hidden,w:Math.round(r.width),h:Math.round(r.height),disp:cs.display,exp:e.getAttribute('aria-expanded'),role:e.getAttribute('role'),txt:e.textContent.trim().slice(0,40)}},sel);
  /* 12 Dec 2026: Aa is a story-bar button again (#aab, 'Text'), no longer in the ... menu */const openAa=async()=>{await p.click('#aab');await p.waitForTimeout(100);await p.evaluate(()=>{const d=document.getElementById('aamored');if(d)d.open=true})/* S-02: spacing and sepia sit under More */;};
  ck(t+'the reader bar has one Text button (#aab) and none of the old Aa pair',!!(await q('#aab'))&&!(await q('#raa'))&&!(await q('#raaf')));
  await openAa();await p.waitForTimeout(300);
  let pop=await q('#aapop');ck(t+'tapping Aa opens the popover (a dialog, on screen)',pop&&!pop.hidden&&pop.w>200&&pop.role==='dialog',JSON.stringify(pop));
  
  /* a wide screen keeps its own text size (S.wfs), apart from the phone's (S.fs): `sfs()` is the size of the screen being looked at (7 Dec 2026: this read S.fs and failed at 1100px, where the app was right) */
  const fs0=await p.evaluate(()=>sfs());await p.click('#aapop [data-fs="1"]');await p.waitForTimeout(400);
  const r1=await p.evaluate(()=>({fs:sfs(),ro:document.getElementById('aafsv').textContent,css:document.getElementById('rd').style.getPropertyValue('--fs'),open:document.getElementById('rd').classList.contains('on'),pop:!document.getElementById('aapop').hidden}));
  ck(t+'A+ makes the text bigger, shows the size, reflows the story and keeps the reader and popover open',r1.fs===fs0+1&&new RegExp('\\b'+(fs0+1)+'\\b').test(r1.ro)/* the readout names the size too: 'Medium · 19' */&&parseFloat(r1.css)>=fs0+1&&r1.open&&r1.pop,JSON.stringify(r1));
  await p.click('#aapop [data-fs="-1"]');await p.click('#aapop [data-fs="-1"]');await p.waitForTimeout(300);
  ck(t+'A− makes it smaller',(await p.evaluate(()=>sfs()))===fs0-1);
  await p.click('#aapop [data-lh="1.9"]');await p.waitForTimeout(300);
  const lh=await p.evaluate(()=>({lh:S.lh,css:document.getElementById('rd').style.getPropertyValue('--lh'),on:document.querySelector('#aapop [data-lh="1.9"]').getAttribute('aria-checked')}));
  /* David, 1 Jan 2027, looking for the page turn he had been told about: 'I don't see that option. You sure?' */{await p.click('#aapop [data-aapt="slide"]');const q=await p.evaluate(()=>{const P=document.querySelector('#aapop'),b=P.querySelector('[data-aapt="slide"]'),s=P.querySelector('#aasample'),h=P.querySelector('.mhd');P.scrollTop=9999;const o={p:S.pturn,on:b.getAttribute('aria-checked'),folded:!!b.closest('details'),top:Math.round(h.getBoundingClientRect().top-P.getBoundingClientRect().top),rad:[...P.querySelectorAll('[role=radiogroup]')].filter(g=>g.getClientRects().length&&g.querySelectorAll('[tabindex="0"]').length!==1).length};delete S.pturn;save();aaSync();return o});ck(t+'the page turn is in plain sight, the sample stays while the rows scroll, every choice is one Tab stop',q.p==='slide'&&q.on==='true'&&!q.folded&&q.top<=2&&!q.rad,JSON.stringify(q))}
  ck(t+'Roomy sets the line spacing live and marks itself pressed',lh.lh===1.9&&lh.on==='true'&&parseFloat(lh.css)>=1.5,JSON.stringify(lh));
  await p.click('#aapop [data-tg="sep"]');await p.waitForTimeout(300);
  ck(t+'the sepia switch turns the sepia page on',(await p.evaluate(()=>({s:S.sep,p:document.querySelector('#aapop [data-tg="sep"]').getAttribute('aria-pressed')}))).s===true);
  await p.click('#aapop [data-sc="pages"]');await p.waitForTimeout(500);
  ck(t+'a reading style pill changes the reading style',(await p.evaluate(()=>S.scroll))==='pages'&&(await p.evaluate(()=>document.getElementById('rd').classList.contains('on'))));
  await p.click('#aapop [data-sc="vertical"]');await p.waitForTimeout(400);
  await p.keyboard.press('Escape');await p.waitForTimeout(200);
  const esc=await p.evaluate(()=>({hid:document.getElementById('aapop').hidden,foc:document.activeElement&&document.activeElement.id,rd:document.getElementById('rd').classList.contains('on')}));
  ck(t+'Escape closes the popover, returns focus to the Text button and leaves the story open',esc.hid&&esc.foc==='aab'&&esc.rd,JSON.stringify(esc));
  await openAa();await p.waitForTimeout(200);await p.evaluate(()=>{const e=document.querySelector('.cols .tt')||document.querySelector('.cols .body p');e.dispatchEvent(new MouseEvent('click',{bubbles:true}))});await p.waitForTimeout(250);await p.evaluate(()=>{document.getElementById('rd').classList.remove('hbar','nobar','chromeoff')});
  ck(t+'tapping the story closes the popover',await p.evaluate(()=>document.getElementById('aapop').hidden));
  await openAa();await p.waitForTimeout(200);await p.click('#aamore');await p.waitForTimeout(700);
  const mo=await p.evaluate(()=>({set:document.getElementById('set').open,pg:SETP,title:document.getElementById('settitle').textContent}));
  ck(t+'"More reading settings…" opens Settings on the Reading page',mo.set&&mo.pg==='read',JSON.stringify(mo));
  /* settings: the live sample passage */
  const pv=await p.evaluate(async()=>{const el=document.getElementById('rprev');const inPage=!!el&&!!el.closest('#sp-read');const cs=()=>{const x=el.querySelector('.rprev-p');const c=getComputedStyle(x);return {fs:c.fontSize,lh:c.lineHeight,ff:c.fontFamily.slice(0,30),ta:c.textAlign}};
   const st=()=>{const c=getComputedStyle(document.querySelector('#rd .cols .body>p'));return {fs:c.fontSize,lh:c.lineHeight,ff:c.fontFamily.slice(0,30),ta:c.textAlign}},a=cs(),near=(x,y)=>Math.abs(parseFloat(x)-parseFloat(y))<.6;S.fs=22;if(S.wfs)S.wfs=22;S.lh=1.9;S.font='garamond';save();applyFs(true);syncSet();const b2=cs(),s2=st(),same=near(b2.fs,s2.fs)&&near(b2.lh,s2.lh)&&b2.ff===s2.ff&&b2.fs!==a.fs;S.just=false;applyFs(true);syncReadPrev();const c2=cs();return {inPage,a,b2,s2,c2,same}});
  ck(t+'the sample passage sits on the Reading page',pv.inPage);
  ck(t+'the sample follows size, spacing and font ('+pv.b2.fs+', '+pv.b2.ff+')',pv.same&&/Garamond/i.test(pv.b2.ff),JSON.stringify(pv));
  ck(t+'the sample follows alignment',/^(left|start)$/.test(pv.c2.ta)&&pv.a.ta===(W<640?'start':'justify'),JSON.stringify([pv.a.ta,pv.c2.ta]));
  /* the support rows stand in their own group */
  await p.evaluate(()=>{setShow('about')});await p.waitForTimeout(300);
  const dv=await p.evaluate(()=>['diagb','schkb','junkb'].map(i=>{const g=document.getElementById(i).closest('.sgw');return g&&g.querySelector('.sct').textContent}));
  ck(t+'the rows for support stand in their own group',dv.every(x=>x==='For support'),JSON.stringify(dv));
  /* reset appearance keeps the library */
  await p.evaluate(()=>{S.theme='forest';S.cvs='gallery';S.font='garamond';S.fs=24;S.sch='dark';S.nroom=true;S.rl='sides';S.splitm='always';S.sideh='always';S.pfn=50;S.txo=true;S.hl=S.hl||[];S.saved=['https://w.test/keep'];save()});
  const before=await p.evaluate(()=>({feeds:S.feeds.length,saved:S.saved.length}));
  await p.click('#resetlookb');await p.waitForTimeout(300);
  const dlg=await p.evaluate(()=>{const d=document.getElementById('ask');return d&&d.open?d.querySelector('h3').textContent:null});
  ck(t+'Reset asks first',/Reset look and reading/.test(dlg||''),dlg);
  await p.evaluate(()=>{const d=document.getElementById('ask');d.querySelector('[data-a="0"]').click()});await p.waitForTimeout(300);
  ck(t+'cancelling changes nothing',(await p.evaluate(()=>S.theme))==='forest');
  await p.click('#resetlookb');await p.waitForTimeout(300);await p.evaluate(()=>document.getElementById('ask').querySelector('[data-a="1"]').click());await p.waitForTimeout(800);
  const af=await p.evaluate(()=>({theme:S.theme,cvs:S.cvs,font:S.font,fs:S.fs,feeds:S.feeds.length,saved:S.saved.length,sch:S.sch,left:['nroom','rl','splitm','sideh'].filter(k=>k in S)}));
  ck(t+'Reset puts theme, cover, font and size back to defaults',af.theme==='halcyon'&&af.sch==='sys'&&!af.left.length&&af.cvs===undefined&&af.font===undefined&&af.fs===18,JSON.stringify(af));
  ck(t+'Reset keeps feeds and saved stories',af.feeds===before.feeds&&af.saved===before.saved,JSON.stringify([af,before]));
  ck(t+'no page errors',!errs.length,errs[0]);await ctx.close()}
 await b.close();console.log(bad?'FAILED '+bad+' of '+n:'settings_ux all '+n+' passed');process.exit(bad?1:0)})();
