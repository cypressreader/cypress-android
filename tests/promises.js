/* WHAT WE PROMISED, SEEN ON THE FINISHED APP (review pick 'code 1', 25 Dec 2026: 'I call a thing done only when a photo of the finished app
   shows it, checked again every night'). One tiny scene per feature a reader was told about: open the page, find its words with a reader's
   eyes (drawn, on the screen after a scroll, not hidden or covered), photograph it to $OUT/promise-N.jpg. A new promise in whats-new.txt
   that a reader can see gets a line here: [what was promised, how to get there (runs in the page), the words or selector]. */
const {APP,OUT}=require('./env');const {mock,PW}=require('./mock');const {chromium}=require(PW);
const go=v=>`S.sel='${v}';render()`,set=t=>`$('#gear').click();await w(400);[...document.querySelectorAll('#set *')].filter(e=>!e.children.length&&e.textContent.trim()==='${t}').pop().scrollIntoView({block:'center'})`;
const read=`S.sel='all';render();openReader(items[S.feeds[0].id][0]);await w(1600)`;
const SCENES=[
 ['The Daily says how long it takes and offers to read it out',go('today')+';await w(3500)','#grid>.dgp button','Play Daily'],
 ['The Daily\'s ten-minute version',go('today'),'main','10-minute version'],
 ['History jumps to a day',go('hist'),'main button','Last week'],
 ['History shows the headlines you opened',go('hist'),'main','harbor number 1'],
 ['Stats draws the minutes of each day',go('stats'),'main','Minutes each day'],
 ['Saved says what is left to read',go('saved'),'main','3 still to read'],
 ['Books says which files it opens',go('books'),'main','Which books work?'],
 ['Other sites with the same story are counted on the card',go('all'),'main','more sites'],
 ['The story buttons carry their names on a phone',read,'#rd .bar .bl','Listen'],
 ['Who owns this site, with the month it was checked',`S.feeds[0].url='https://www.theverge.com/rss';const d=document.createElement('div');d.innerHTML=ownerCard(S.feeds[0].url);document.querySelector('main').prepend(d)`,'.own','Checked in'],
 ['What stays on this phone, one tap from Settings',`$('#gear').click();await w(400);$('#seal').click()`,'#prv','keeps what is yours'],
 ['Settings says when the last backup was made',set('Sites & backup'),'#set .line:has(#bkd),#set .tgr:has(#bkd)','Never'],
 ['A search that finds a story you saved',`document.querySelector('#tabs [data-t=search],#tabs button:last-of-type').click();await w(600);const q=document.querySelector('#q,input[type=search]');q.value='number 2';q.dispatchEvent(new Event('input',{bubbles:true}));await w(1200)`,'main','harbor number 2'],
];
(async()=>{let bad=0;const b=await chromium.launch();
 for(const [i,[what,js,sel,words]] of SCENES.entries()){
  const p=await(await b.newContext({viewport:{width:412,height:915},hasTouch:true})).newPage();let err='';p.on('pageerror',e=>err=e.message);
  await mock(p,{n:4});await p.goto('file://'+APP);await p.waitForTimeout(1100);await p.click('text=Get started',{timeout:3000}).catch(()=>{});
  const seen=await (async()=>{await p.evaluate(()=>{window.w=ms=>new Promise(r=>setTimeout(r,ms));document.querySelectorAll('dialog[open]').forEach(d=>d.close());
   S.feeds.forEach((f,k)=>items[f.id]=Array.from({length:9},(_,i)=>({feedId:f.id,title:'A story about harbor number '+i,link:'https://w.test/'+k+'/'+i,date:Date.now()-i*36e5,summary:'Summary words here.',img:'',html:'<p>'+'Words for the story here, plain reporting text. '.repeat(60)+'</p>'})));
   const f=S.feeds[0];S.saved=items[f.id].slice(0,3).map(a=>({...a,st:Date.now()}));S.hist=items[f.id].map((a,i)=>({l:a.link,ti:a.title,fid:f.id,ft:f.title,fu:f.url,img:'',t:Date.now()-i*864e5,q:1}))});
   await p.evaluate('(async()=>{'+js+'})()');await p.waitForTimeout(900);
   return p.evaluate(async([sel,words])=>{
   const E=[...document.querySelectorAll(sel)].flatMap(e=>[e,...e.querySelectorAll('*')]).filter(e=>e.textContent.includes(words)&&e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})).pop();if(!E)return 'the words are not on the page';
   E.scrollIntoView({block:'center'});await w(250);const r=E.getBoundingClientRect(),h=document.elementFromPoint(Math.min(innerWidth-2,Math.max(1,r.left+Math.min(r.width/2,60))),r.top+Math.min(r.height/2,40));
   return r.width<4||r.height<4?'drawn with no size':!h||!(E.contains(h)||h.contains(E)||h.closest('.card,.line')&&h.closest('.card,.line')===E.closest('.card,.line'))/* a card's or a Settings row's own tap layer lies over its words */?'covered by '+(h?h.tagName+'.'+h.className:'nothing'):''},[sel,words])})().catch(e=>e.message.slice(0,200));
  await p.screenshot({path:OUT+'/promise-'+(i+1)+'.jpg',type:'jpeg'});const no=seen||err;if(no)bad++;console.log(no?'FAIL':'ok',what,no);await p.close()}
 await b.close();console.log(bad?'promises '+bad+' FAILED':'promises all kept');process.exit(bad?1:0)})();
