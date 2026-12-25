/* The spare page (25 Dec 2026): a new version that cannot start opens the last release by itself, and that older page can read what the newer one saved.
   A copy of the app is broken on purpose, both ways: a fault at start, and an empty first screen. */
const {chromium}=require(require('./mock').PW),{mock}=require('./mock'),{APP}=require('./env'),fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
let bad=0;const ck=(n,ok,x)=>{if(!ok)bad++;console.log((ok?'ok   ':'FAIL ')+n+(ok||!x?'':' '+x))};
(async()=>{
 const D=fs.mkdtempSync(path.join(os.tmpdir(),'spare-')),app=fs.readFileSync(APP,'utf8'),b=await chromium.launch();
 let last=execFileSync('node',[__dirname+'/../scripts/last-page.js'],{encoding:'utf8',maxBuffer:1<<27});const c=last.lastIndexOf('</body>');last=last.slice(0,c)+fs.readFileSync(__dirname+'/../scripts/spare-note.html','utf8')+last.slice(c);
 fs.writeFileSync(D+'/last.html',last);const put=(n,s)=>fs.writeFileSync(D+'/index.html',s.replace("window.__CYB='';","window.__CYB='"+n+"';")),U='file://'+D+'/index.html';
 const ctx=await b.newContext({viewport:{width:412,height:860}}),p=await ctx.newPage();await mock(p,{n:10});
 put(1,app);await p.goto(U);await p.waitForTimeout(1500);await p.click('text=Get started').catch(()=>{});await p.waitForTimeout(1500);
 const had=await p.evaluate(()=>{S.saved=[{feedId:S.feeds[0].id,title:'Kept for later',link:'https://k.test/1',date:Date.now(),st:Date.now(),html:'<p>x</p>'}];save();return S.feeds.map(f=>f.id).join()});ck('there are sites to carry over',!!had);await p.waitForTimeout(700);
 const go=async()=>{await p.goto(U).catch(()=>{});await p.waitForTimeout(9500)},at=()=>p.url().split('/').pop();
 for(const [name,from,to] of [['a fault while the first screen is drawn',"\nrender();document.documentElement.classList.remove('boot')","\nthrow new Error('broken on purpose');"],['an empty first screen',"\nrender();document.documentElement.classList.remove('boot')","\nrender=()=>{};$('#grid').innerHTML='';document.documentElement.classList.remove('boot')"]]){
  const n=/fault/.test(name)?2:3;ck('the test can break the app: '+name,app.includes(from));put(n,app.replace(from,to));
  await go();ck(name+': the first bad start stays put',at()==='index.html',at());if(n===2)ck(name+': and says so',await p.evaluate(()=>!!document.getElementById('cyfail')));
  await go();await go();ck(name+': the third start opens the spare',at()==='last.html',at());
  const r=await p.evaluate(()=>({f:S.feeds.map(f=>f.id).join(),s:(S.saved[0]||{}).title,g:!!document.querySelector('#grid>*'),fail:!!document.getElementById('cyfail')}));
  ck(name+': same sites and saved stories, and a page is drawn',r.f===had&&r.s==='Kept for later'&&r.g&&!r.fail,JSON.stringify(r).slice(0,200));
 }
 put(4,app);await go();ck('the next update opens normally',at()==='index.html'&&await p.evaluate(()=>!!document.querySelector('#grid>*')),at());
 ck('and a good start leaves no mark',await p.evaluate(()=>!localStorage.getItem('cy-boot')));
 for(let i=0;i<4;i++){await p.goto(U);await p.waitForTimeout(300)}ck('quitting early four times is not a fault',at()==='index.html');
 await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('FAIL crashed: '+e.message);process.exit(1)});
