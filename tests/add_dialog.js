/* Add a feed dialog (B23, B45, B53, B35): the Back button is easy to see and tap; a pasted address says which folder it will go to (and the choice can be changed); a feed found on a site goes to the CHOSEN folder (not a made-up "Other"); the keyboard does not open by itself; after adding, the button says Done. */
const {APP}=require('./env');const {mock,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{console.log((ok?'ok ':'FAIL ')+n+(ok?'':' '+(x||'')));if(!ok)bad++};
const rss=t=>`<?xml version="1.0"?><rss version="2.0"><channel><title>${t}</title>${[1,2,3].map(i=>`<item><title>${t} story ${i}</title><link>https://x.test/${i}</link><pubDate>Mon, 12 Oct 2026 10:0${i}:00 GMT</pubDate><description>Text ${i}</description></item>`).join('')}</channel></rss>`;
const lum=c=>{const m=c.match(/[\d.]+/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])};
const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
(async()=>{
 const b=await chromium.launch();
 for(const [W,H] of [[360,740],[412,860],[1100,800]]){
  const p=await (await b.newContext({viewport:{width:W,height:H}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await mock(p,{n:4});
  await p.route(/^https?:\/\/(?!localhost)/,r=>{let u=r.request().url();try{const o=new URL(u);if(/corsproxy\.io|allorigins|codetabs/.test(o.hostname))u=o.searchParams.get('url')||o.searchParams.get('quest')||u}catch(e){}
   const x=new URL(u);if(x.hostname==='newsite.test'){if(x.pathname==='/')return r.fulfill({status:200,contentType:'text/html',body:'<html><head><link rel="alternate" type="application/rss+xml" href="/rss.xml"></head><body>hi</body></html>',headers:{'access-control-allow-origin':'*'}});if(x.pathname==='/rss.xml')return r.fulfill({status:200,contentType:'text/xml',body:rss('New Site'),headers:{'access-control-allow-origin':'*'}});return r.fulfill({status:404,body:'',headers:{'access-control-allow-origin':'*'}})}
   const m=u.match(/https?:\/\/(\w+)\.test\/(feed|story-\d+)/);if(m&&m[2]==='feed')return r.fulfill({status:200,contentType:'text/xml',body:rss(m[1]),headers:{'access-control-allow-origin':'*'}});return r.abort()});
  await p.goto('file://'+APP);await p.waitForTimeout(1200);await p.click('text=Get started').catch(()=>{});await p.waitForTimeout(400);
  const t=`[${W}] `;
  await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());S.fcheck=false;document.getElementById('add').click()});await p.waitForTimeout(600);
  const f0=await p.evaluate(()=>{const a=document.activeElement;return a&&(a.id||a.tagName)});
  ck(t+'opening the dialog does not put the cursor in the search box (no keyboard in the way)',f0!=='u',f0);
  /* Back */
  await p.evaluate(()=>{cat=-8;pop()});await p.waitForTimeout(300);
  const bk=await p.evaluate(()=>{const b=document.getElementById('dlgback'),r=b.getBoundingClientRect(),x=document.getElementById('dlgx').getBoundingClientRect(),h=document.getElementById('dlg-t').getBoundingClientRect(),mid=r=>r.top+r.height/2;return {w:r.width,h:r.height,col:getComputedStyle(b).color,dlg:getComputedStyle(document.getElementById('dlg')).backgroundColor,label:b.getAttribute('aria-label'),ttl:document.getElementById('dlg-t').textContent,left:r.right<=h.left+1,line:Math.abs(mid(r)-mid(x))<3&&Math.abs(mid(h)-mid(x))<6,box:[...document.querySelectorAll('#pop .agl')].length}});
  ck(t+'the top is the one Settings has: the arrow beside the page name, the cross on the same line, each at least 44 points',bk.h>=44&&bk.w>=44&&bk.left&&bk.line&&bk.ttl==='Browse topics'&&/back/i.test(bk.label||''),JSON.stringify(bk));
  ck(t+'the arrow is easy to see (contrast 4.5 or more)',cr(bk.col,bk.dlg)>=4.5,cr(bk.col,bk.dlg).toFixed(2));
  await p.evaluate(()=>{cat=0;pop()});const bx=await p.evaluate(()=>({loose:document.querySelectorAll('#pop>.pf').length,inBox:document.querySelectorAll('#pop>.abox>.pf').length,ttl:document.getElementById('dlg-t').textContent,want:CAT[0].n}));
  ck(t+"a topic's sites share one box and the title says which topic",!bx.loose&&bx.inBox>2&&bx.ttl===bx.want,JSON.stringify(bx));
  await p.click('#dlgback');await p.waitForTimeout(200);ck(t+'back from a topic stands on the row it was opened from',await p.evaluate(()=>document.activeElement.dataset.cat==='0'));
  await p.click('#dlgback');await p.waitForTimeout(300);
  const st=await p.evaluate(()=>({rows:document.querySelectorAll('#pop .agl .arow').length,back:!document.getElementById('dlgback').hidden}));
  ck(t+'Back returns to the start (For you, Starter packs, Near you, Browse topics)',st.rows>=3&&!st.back,JSON.stringify(st));
  /* a pasted address: where will it go? */
  const d1=await p.evaluate(async()=>{const u=document.getElementById('u');u.value='https://newsite.test/';u.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(r=>setTimeout(r,2500));return {hint:document.getElementById('fodest').textContent,pop:document.getElementById('pop').textContent,fo:document.getElementById('fo').value,chip:(document.querySelector('#pop .chip.on')||{}).textContent}});
  ck(t+'the folder line says where a pasted address will go',/added to “Unfiled”/.test(d1.hint),d1.hint);
  /* polish S-05: the found feed shows as a preview (name, headlines, folder chips, a Follow button that names the site) */
  ck(t+'the feed found on the site is offered as a preview with its folder chip pressed',/New Site story 1/.test(d1.pop)&&/Follow New Site/.test(d1.pop)&&d1.chip==='None',d1.pop.slice(0,200)+' chip='+d1.chip);
  await p.evaluate(()=>{const f=document.getElementById('fo');f.value=S.folders.find(x=>x.name==='World').id;f.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(500);
  const d2=await p.evaluate(()=>({hint:document.getElementById('fodest').textContent,chip:(document.querySelector('#pop .chip.on')||{}).textContent}));
  ck(t+'changing the folder updates both the line and the preview chip',/added to “World”/.test(d2.hint)&&d2.chip==='World',JSON.stringify(d2).slice(0,300));
  await p.evaluate(()=>document.querySelector('#pop [data-addurl],#pop [data-add]').click());await p.waitForTimeout(1200);
  const d3=await p.evaluate(()=>{const f=S.feeds.find(x=>/newsite\.test/.test(x.url)),fo=f&&S.folders.find(o=>o.id===f.folder);return {folder:fo&&fo.name,other:S.folders.some(o=>o.name==='Other'),ok:document.getElementById('ok').textContent,toast:(document.querySelector('#toast')||{}).textContent||''}});
  ck(t+'it lands in the folder that was chosen, and no stray "Other" folder is made',d3.folder==='World'&&!d3.other,JSON.stringify(d3));
  ck(t+'the note names the folder and the main button now says Done',/World/.test(d3.toast)&&d3.ok==='Done',JSON.stringify(d3));
  ck(t+'no page errors',!errs.length,errs[0]);await p.context().close()}
 await b.close();console.log(bad?'add_dialog '+bad+' FAILED':'add_dialog all passed');process.exit(bad?1:0)})();
