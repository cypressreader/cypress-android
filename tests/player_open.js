/* THE PLAYER OPENS IN ONE SMOOTH MOVE, AND ITS JUMP BUTTONS ARE READABLE (David's Fold recording, 22 Dec 2026: "Audio player
 * animation is stuttery and the back 15 seconds and forward 30 sec icons look odd").
 * The cover picture's animation listed a rounded corner, which keeps it off the browser's fast path: the sheet ran ahead and the
 * picture followed in steps. Checked on the Fold and a phone: the browser accepts every opening and closing move on the fast path,
 * the picture starts inside the sheet, nothing is left behind after closing, and each number sits inside its ring.
 *   node tests/player_open.js        SHOTS=dir also saves pictures
 */
const {openApp}=require('../scripts/edition/app');
(async()=>{let fails=0;const ck=(n,ok,x)=>{if(!ok)fails++;console.log((ok?'ok ':'FAIL ')+n+(ok?'':' '+JSON.stringify(x)))};
 for(const [nm,VW,VH] of [['Fold',859,847],['phone',412,915]]){
  const app=await openApp({viewport:{width:VW,height:VH},wake:false}),p=app.page;
  await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());
   const fake={speaking:false,pending:false,paused:false,getVoices:()=>[],cancel(){},speak(u){this.speaking=true;setTimeout(()=>u.onstart&&u.onstart(),5)},pause(){},resume(){},addEventListener(){}};
   Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
   const id='tf';S.feeds.push({id,url:'https://x.test/f',title:'Test Site',folder:''});const c='<p>'+'Some plain words to read aloud here. '.repeat(60)+'</p>';
   items[id]=[1,2].map(i=>({feedId:id,title:'A story to listen to, number '+i,link:'https://x.test/'+i,date:Date.now()-i*1e6,summary:'x',content:c.repeat(4),full:c.repeat(4)}));S.sel='s:'+id;render0();openReader(items[id][0])});
  await p.waitForTimeout(2200);await p.evaluate(()=>{ttsCollect();ttsFrom(3);tminiSync()});await p.waitForTimeout(700);
  const cdp=await app.ctx.newCDPSession(p),ev=[];cdp.on('Tracing.dataCollected',e=>ev.push(...e.value));
  await cdp.send('Tracing.start',{categories:'blink.animations,devtools.timeline,benchmark',transferMode:'ReportEvents'});
  const st=await p.evaluate(async()=>{const m=document.querySelector('#tmini').getBoundingClientRect();tdrOpen();const d=document.querySelector('#tdr'),a=d.querySelector('.tdart').getBoundingClientRect(),s=d.getBoundingClientRect();
   const o={gap:Math.round(a.top-s.top),left:Math.round(a.left-s.left),bar:Math.round(s.top-m.top)};await new Promise(r=>setTimeout(r,900));
   o.run=d.getAnimations({subtree:true}).filter(x=>x.effect.getTiming().iterations===1&&x.playState!=='finished').length;return o});
  ck(nm+': the sheet starts at the small bar, picture inside it',Math.abs(st.bar)<=2&&st.gap>=0&&st.left>=0,st);
  ck(nm+': the opening finishes',st.run===0,st);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/player-'+nm+'.png'});
  const ic=await p.evaluate(()=>['#tdr .tdc [data-d=rw]','#tdr .tdc [data-d=fw]','#tmini .tmrw','#tmini .tmfw'].map(s=>{const b=document.querySelector(s),n=b.querySelector('i,b'),v=b.querySelector('svg').getBoundingClientRect();
   if(!v.width)return{s,hid:1};const r=document.createRange();r.selectNodeContents(n);const t=r.getBoundingClientRect(),cx=v.left+v.width/2,cy=v.top+v.height*12.5/24,cs=getComputedStyle(n);
   /* the digits are about 0.72em tall; the far corner of the number must stay clear of the ring's inner edge */
   return{s,txt:n.textContent,off:Math.round((t.left+t.width/2-cx)*10)/10,dy:Math.round((t.top+t.height/2-cy)*10)/10,far:Math.hypot(t.width/2,parseFloat(cs.fontSize)*.36),ring:v.width*8.2/24}}));
  for(const i of ic)if(!i.hid)ck(nm+': '+i.s+' number inside its ring',/^\d+$/.test(i.txt)&&Math.abs(i.off)<1&&Math.abs(i.dy)<2&&i.far<i.ring-1,i);
  await p.evaluate(async()=>{tdrClose();await new Promise(r=>setTimeout(r,700))});
  const done=new Promise(r=>cdp.once('Tracing.tracingComplete',r));await cdp.send('Tracing.end');await done;
  const bad=ev.filter(e=>e.args&&e.args.data&&e.args.data.compositeFailed&&(e.args.data.unsupportedProperties||[]).length).map(e=>e.args.data.unsupportedProperties);
  /* the browser logs a move only when it refuses it the fast path, so silence is a pass; the old code logged the four corner radii here */
  ck(nm+': every move runs on the fast path',!bad.length,bad);
  const af=await p.evaluate(()=>{const d=document.querySelector('#tdr');return{open:d.open,tr:d.style.translate,left:d.getAnimations({subtree:true}).length}});
  ck(nm+': closed cleanly',!af.open&&!af.tr&&!af.left,af);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/bar-'+nm+'.png'});
  await app.close()}
 console.log(fails?fails+' failed':'all ok');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crash '+e.stack);process.exit(1)});
