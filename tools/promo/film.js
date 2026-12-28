const {open,close}=require('./f.js');const fs=require('fs'),Z=+process.env.SHARP||1;/* SHARP=1.5 films larger pictures, for the tall cut */
/* film(page,name,seconds,script): script is [[t,fn]...] in film seconds */
async function film(p,name,dur,acts,K){const d='c-'+name;fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d);const s=await p.context().newCDPSession(p);await s.send('Animation.enable');await s.send('Animation.setPlaybackRate',{playbackRate:1/K});await p.evaluate(k=>__k(k),K);
 const t0=await p.evaluate(()=>__v()),w0=Date.now(),v=()=>(Date.now()-w0)/1000/K;const F=[];acts=acts.slice();
 while(v()<dur){while(acts.length&&acts[0][0]<=v()){const f=acts.shift()[1];await f(p,s).catch(e=>console.log(name,e.message.slice(0,200)))}
  const t=v(),r=await s.send('Page.captureScreenshot',{format:'jpeg',quality:93,...(Z>1?{clip:{x:0,y:0,...p.viewportSize(),scale:Z}}:{})});const n=String(F.length).padStart(4,0)+'.jpg';fs.writeFileSync(d+'/'+n,Buffer.from(r.data,'base64'));F.push([+t.toFixed(4),n]);const nx=w0+(Math.floor(v()*30)+1)/30*1000*K-Date.now();if(nx>0)await new Promise(r=>setTimeout(r,nx))}
 fs.writeFileSync(d+'/t.json',JSON.stringify(F));console.log(name,F.length,'frames for',dur,'s')}
const key=k=>[p=>p.keyboard.press(k)][0];
const voice=()=>{const fake={speaking:false,pending:false,paused:false,getVoices:()=>[{voiceURI:'v1',name:'Alice',lang:'en-US',default:true}],cancel(){this.speaking=false},speak(u){this.speaking=true;setTimeout(()=>u.onstart&&u.onstart({}),50)},pause(){},resume(){},addEventListener(){},removeEventListener(){}};Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}}};
const we=async(p,ks)=>{await p.evaluate(()=>{S.sel='we';render()});await p.waitForTimeout(3000);for(const k of ks){await p.evaluate(k=>WE.go(k,1),k);await p.waitForTimeout(800)}};
const rd=p=>p.evaluate(()=>document.querySelector('.dcov .dcv-lead,.dcov a').click());
const shot=(p,n)=>p.screenshot({path:'still-'+n+'.png'});
const go=(p,sel)=>p.evaluate(s=>{S.sel=s;render()},sel).then(()=>p.waitForTimeout(1500));
/* a finger's scroll: by so many pixels, over so many film seconds */const glide=(sel,by,dur)=>p=>p.evaluate(([s,by,d])=>{const m=document.querySelector(s),a=m.scrollTop,t0=__v();(function f(){const x=Math.min(1,(__v()-t0)/d/1000);m.scrollTop=a+by*(x<.5?2*x*x:1-2*(1-x)*(1-x));if(x<1)requestAnimationFrame(f)})()},[sel,by,dur]);
const C={
 story:async()=>{const p=await open(412,915,2.5);await film(p,'story',6.4,[[.4,rd],[2.8,key('ArrowRight')],[4.4,key('ArrowRight')]],9)},
 mag:async()=>{const p=await open(412,915,2.5);await we(p,[2,3,4,5,0]);await film(p,'mag',6.4,[[1.3,key('ArrowRight')],[2.2,key('ArrowRight')],[3.4,key('ArrowRight')],[4.6,key('ArrowRight')]],9)},
 fold:async()=>{const p=await open(859,847,2);await we(p,[8,6,4]);await shot(p,'spread');await film(p,'fold',4.2,[[1.1,key('ArrowRight')],[2.4,key('ArrowRight')]],9)},
 play:async()=>{const p=await open(412,915,2.5);await p.evaluate(voice);await film(p,'play',2.6,[[.15,p=>p.evaluate(()=>{[...document.querySelectorAll('button')].find(b=>/Play top/.test(b.textContent)).click()})],[.75,p=>p.evaluate(()=>document.querySelector('#tmini').querySelector('button,[role=button]').click())]],9)},
 stills:async()=>{const p=await open(412,915,5);await shot(p,'cover');const q=await open(430,847,3);await we(q,[2]);await shot(q,'outer');await p.close();await q.close();
  for(const [n,t,d] of [['day',null,0],['night',null,1],['press','press',0],['rose','rosewood',0],['ink','eink',0]]){const p=await open(412,915,2.5,t,d);await rd(p);await p.waitForTimeout(2500);await shot(p,'r-'+n);await p.close()}},
 pod:async()=>{const p=await open(412,915,2.5,null,0,1);await go(p,'s:xslowhour');await film(p,'pod',3.6,[[.7,p=>p.evaluate(()=>document.querySelector('#grid [data-epp].epp').click())],[1.45,p=>p.evaluate(()=>{const m=document.querySelector('#tmini');(m.querySelector('button,[role=button]')||m).click()})]],9)},
 /* one shot: play a video in the list, scroll on, pop it up, open a story, tuck it away, read on */
 video:async()=>{const p=await open(412,915,2.5,null,0,1);await p.addStyleTag({content:'.cyf{display:none!important}:focus{outline:none!important}'});await p.evaluate(()=>{S.scroll='vertical'});await go(p,'all');
  await film(p,'video',7.4,[[.4,p=>p.evaluate(()=>document.querySelector('#grid [data-cyt]').click())],[1.3,glide('main',560,1.5)],[2.5,p=>p.evaluate(()=>document.querySelector('.cyo').click())],[3,glide('main',330,1.2)],[4.3,p=>p.evaluate(()=>{const c=[...document.querySelectorAll('#grid .card')].find(c=>/harbor that learned/.test(c.textContent));(c.querySelector('h3 a,h2 a,a,h3')||c).click()})],[5.3,p=>p.evaluate(()=>document.querySelector('.cyn').click())],[5.6,glide('#rd .view',420,1.7)]],9)},
 vstory:async()=>{const p=await open(412,915,2.5);await p.evaluate(()=>{S.scroll='vertical'});await rd(p);await p.waitForTimeout(2500);await film(p,'vstory',4.6,[[.5,glide('#rd .view',1150,3.8)]],9)},
 book:async()=>{const p=await open(412,915,2.5);await go(p,'books');const [f]=await Promise.all([p.waitForEvent('filechooser'),p.click('#grid [data-bkadd]')]);await f.setFiles(process.env.R+'/tests/fixtures/pride-and-prejudice.epub');await p.waitForTimeout(6000);
  await film(p,'book',4.2,[[1.05,p=>p.evaluate(()=>document.querySelector('#grid .rkc').click())],[2.1,key('ArrowRight')],[3.1,key('ArrowRight')]],9)},
 ...Object.fromEntries([0,1,2].map(n=>['v'+n,async()=>{const p=await open(412,915,2,null,0,1);await p.addStyleTag({content:'.wed{display:none!important}'});await go(p,'all');for(let i=0;i<n;i++){await p.evaluate(()=>document.querySelector('#vw').click());await p.waitForTimeout(900)}
  await film(p,'v'+n,5.8,[[.7,glide('main',n?1150:1500,4.8)]],9)}]))};
(async()=>{const w=process.argv.slice(2);await Promise.all(w.map(k=>C[k]()));process.exit(0)})()
