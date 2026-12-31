/* The Daily's shapes (David, 31 Dec 2026: 'Quotes and numbers need to be accurate and make sense'): what may be set as The Number or In their words, what may not, and a planner that never loses a story or repeats a shape */
const {APP}=require('./env');const {mock,PW}=require('./mock2');const {chromium}=require(PW);
(async()=>{const b=await chromium.launch(),p=await (await b.newContext({viewport:{width:393,height:851}})).newPage();let bad=0;const ck=(n,c,x='')=>{console.log((c?'ok':'FAIL')+' '+n+(c?'':' '+x));if(!c)bad++};
await mock(p,{});await p.goto('file://'+APP);await p.waitForTimeout(1200);
const N=await p.evaluate(()=>{let i=0;const f=(title,summary='')=>{const n=edNum({title,summary,link:'http://x.test/'+i++,date:Date.now()});return n?[n.pre,n.n,n.u].filter(Boolean).join(' '):''};return [
 ['Regulator widens Tesla door inquiry','The agency is looking at Tesla door handles on nearly 3.7 million Teslas.','nearly 3.7 million Teslas'],
 ['New diet cuts diabetes risk by 31%','','31%'],
 ['Court asked to allow overhaul of $4bn homelessness program','','$4 billion'],
 ['More than 18,000 students get a free laptop','','more than 18,000 students'],
 ['At least 69 dead after ferry sinks','',''],['Man, 34, arrested in Leeds','',''],['Lakers beat Celtics 112-104','',''],['How the 1984 strike changed Britain','',''],
 ['Get 50% off the best headphones','',''],['Fund could reach $90 billion','',''],['Profits rise 12% as sales top $3 billion','',''],['Boeing 737 makes emergency landing','',''],['Is 40% of the work done?','',''],['Phone reportedly has a 50% larger battery','',''],['You should change 100% of these settings','','']
].map(([t,s,w])=>[t,w,f(t,s)])});for(const [t,w,g] of N)ck('number: '+t,g===w,`wanted "${w}", got "${g}"`);
const Q=await p.evaluate(()=>{let i=0;const F='<p>The city opened the new harbor bridge on Tuesday after nine years of work.</p><p>Crowds walked across it in the rain.</p><p>Traffic starts next week.</p>';const f=body=>{const q=edSay({title:'City opens its new harbor bridge after nine years',summary:'The harbor bridge opened on Tuesday.',link:'http://q.test/'+i++,date:Date.now()},F+body);return q?q.q+' | '+q.by+' | '+q.ro:''};return {
 good:f('<p>“People here waited nine years for this bridge and they earned it,” said Maria Lopez, the city engineer.</p>'),
 noname:f('<p>“People here waited nine years for this bridge and they earned it,” an official said.</p>'),
 surname:f('<p>“People here waited nine years for this bridge and they earned it,” said Lopez.</p>'),
 stranger:f('<p>“People here waited nine years for this bridge and they earned it,” said Maria Lopez.</p>'),
 pronoun:f('<p>“It was always going to take nine years to build this bridge,” said Maria Lopez, the city engineer.</p>'),
 half:f('<p>“People here waited nine years for this bridge,” said Maria Lopez, the city engineer, “and then they forgot it.”</p>'),
 off:f('<p>“Breakfast has always been my favorite meal of the entire day,” said Maria Lopez, the city engineer.</p>')}});
ck('quote: whole, named, introduced',Q.good==='People here waited nine years for this bridge and they earned it. | Maria Lopez | the city engineer',Q.good);
for(const k of ['noname','surname','stranger','pronoun','half','off'])ck('quote refused: '+k,Q[k]==='',Q[k]);
const Z=await p.evaluate(()=>{let s=7;const rn=n=>(s=(s*16807)%2147483647)%n;let lost=0,rep=0,ex='';for(let t=0;t<1500;t++){let last='edh';const used={},hb=rn(5),hq=rn(5),hn=rn(5);for(let i=0;i<5;i++){const L=[...Array(1+rn(16))].map((_,j)=>({link:t+'/'+i+'/'+j,title:'x'.repeat(20+rn(130)),pc:rn(100)<[10,50,95][t%3],img:'u'+j,rt:rn(10)<1,lo:rn(20)<1,dk:rn(10)<7,w:1+rn(4)}));
 const r=edPlan('t'+i,L,{used,last,pic:a=>a.pc,low:a=>a.lo,rtl:a=>a.rt,dek:a=>a.dk,mt:[76,58,40][t%3],wt:a=>a.w,b:i!==hb?'':L[rn(L.length)].link,q:i!==hq?'':L[rn(L.length)].link,n:i!==hn?'':L[rn(L.length)].link}),f=r.flatMap(x=>x[1]);if(f.length!==L.length||new Set(f).size!==L.length)lost++;
 /* the same shape side by side: only the plain list may, and only across a section's headline */r.forEach((x,k)=>{if(x[0]===last&&(k||x[0]!=='edl')){rep++;ex=ex||x[0]}last=x[0]})}}return {lost,rep,ex}});
ck('every story printed once',!Z.lost,Z.lost);ck('no shape twice in a row',!Z.rep,Z.rep+' '+Z.ex);
/* the experts' second list (31 Dec 2026): an event stands in one place, its card alone in its shape; small items never large; directions never mixed */
const E=await p.evaluate(()=>{const n=Date.now();let i=0;const m=(title,feedId='f1',o={})=>({title,feedId,link:'http://e.test/'+feedId+'/'+i++,date:n-i*6e4,summary:'',more:[],...o});
 const L=[m('Heavy storm shuts roads across Oregon',"f1",{more:[{},{}],img:'http://i/1.jpg'}),m('Council votes on a new park','f2'),m('What the Oregon flooding means for farms','f3'),m('A quiet year for museums','f2')],T=edTies(L,'',a=>!!a.img);
 let mix=0,big=0;for(let t=0;t<400;t++){const S=[...Array(3+t%12)].map((_,j)=>({link:t+'s'+j,title:'y'.repeat(30+(j*17+t)%60),img:'u',pc:(j+t)%3>0,tie:j===(t%3),sm:(j+t)%4===0})),r=edPlan('s'+t,S,{used:{},last:'edh',pic:a=>a.pc,low:()=>0,rtl:()=>0,dek:()=>1,mt:76,b:'',q:'',n:'',tie:a=>a.tie,sm:a=>a.sm});for(const [k,A] of r){if(A.length>1&&A.some(a=>a.tie))mix++;if(/^(exlay|edh|edw|exbig|exmd|exmo.)$/.test(k)&&A[0].sm)big++}if(r.flatMap(x=>x[1]).length!==S.length)mix+=100}
 const kin=(x,y)=>+!!edKin(m(x),m(y,'f2'));
 return {kin:[kin('Snapchat owner agrees to pay up to $500m in US child safety settlement','Snap settles with dozens of states as social media faces growing pushback'),kin('California will ring in the New Year with heavy rain and snow','Historic rain, treacherous snow hammers the West'),kin('Snapchat adds a new camera','Snap settles with dozens of states'),kin('Rain delays the cricket final','Snow closes a mountain pass')].join(''),t:[...T].map(([h,l])=>h.title+' > '+l.map(a=>a.title).join(',')).join('|'),mix,big,rev:['Pixel 11 review: almost perfect','The film, reviewed: a mess','Court review ends in chaos for the city'].map(t=>+!!edSmall(m(t))).join('')}});
ck('one event, one card and its list',E.t==='Heavy storm shuts roads across Oregon > What the Oregon flooding means for farms',E.t);ck('one settlement, one storm under two names; other news of the same company or sky apart',E.kin==='1100',E.kin);ck('an event with several reports stands alone in its shape, no story lost',!E.mix,E.mix);ck('a small item never gets a large card',!E.big,E.big);ck('reviews are known as such, a court review is not',E.rev==='110',E.rev);
await b.close();console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0)})();
