/* BOTH EDITIONS CARRY THE DAY'S BIGGEST NEWS (David's pick, 27 Dec 2026: No. 33's US Edition left out the two most reported stories of the day,
 * and its Home and World pages held one story each while the International Edition had more of the same news).
 * The two editions have the same two news pages under different names. A story on one of them is also printed on the other edition's page when
 * eight or more newsrooms reported it, or when that page has fewer than three stories. Every story moved was already read for the other edition;
 * nothing unread is printed. A full page gives up its least reported story, which goes back to the stand-bys.
 * A STORY IS FILED BY WHERE IT HAPPENED (release exam, 28 Dec 2026: a shooting in California, 23 newsrooms, came down a foreign desk, was filed under
 * World, refused there as the wrong page, and the US Edition went out without it). An event in the US goes to Home / America; a story refused on one
 * page only because it was the wrong page may still be printed on the right one. `missing` lists any story of fifteen newsrooms an edition lacks.
 *   compose.js runs it when the issue is written, edit.js again after the refusals.      node scripts/edition/both.js --selfcheck */
const {inUS}=require('./places');
const BIG=8,FEW=3,HUGE=15,PAGES=[['Home','America'],['World','Around the world']];
const W=new Set('that this with from have will were been says said after over into about their they what when where which while would could should than then there these those more most some only just also amid first last year years week weeks today news report reports before under again still every other'.split(' '));
const words=t=>new Set(String(t||'').toLowerCase().replace(/[‘’']s\b/g,'').replace(/[^a-z0-9\s-]/g,' ').split(/[\s-]+/).filter(w=>w.length>=4&&!W.has(w)).map(w=>w.replace(/ies$/,'y').replace(/(ed|s)$/,'')));
/* pick.js's test for one event under two headlines; the headlines of the other outlets that told it count too */
const same=(a,b)=>{if(a.l===b.l)return true;const l=x=>[x.t,...(x.also||[])].map(words);return l(a).some(A=>l(b).some(B=>{let n=0;for(const w of A)if(B.has(w))n++;return n>=3&&n>=Math.min(A.size,B.size)*.5}))};
/* `refused(edition,story)`: the editor's verdicts, so a story kept out of one edition stays out of it */
function both(f,refused){const moved=[],E=f.editions||[];
 for(const e of E){const names=new Set((e.sections||[]).map(s=>s.name)),all=()=>(e.sections||[]).flatMap(s=>s.stories||[]);
  /* home news sitting on this edition's own world page moves to its home page */
  {const S=n=>(e.sections||[]).find(s=>PAGES[n].includes(s.name)),h=S(0),w=S(1);if(h&&w&&h.stories&&w.stories)for(const st of w.stories.filter(x=>inUS(x.t))){if(refused&&refused(e,st,h.name)||h.stories.some(x=>same(x,st)))continue;const cap=Math.max(+h.places||0,FEW);if(h.stories.length>=cap&&(st.n||1)<BIG)continue;w.stories=w.stories.filter(x=>x!==st);if(h.stories.length>=cap){const low=h.stories.slice().sort((a,b)=>(a.n||1)-(b.n||1))[0];h.stories=h.stories.filter(x=>x!==low);(h.spare=h.spare||[]).unshift(low)}h.stories.push(st);moved.push({to:e.name||e.id,page:h.name,t:st.t,n:st.n||1})}}
  for(const pair of PAGES){const to=(e.sections||[]).find(s=>pair.includes(s.name));if(!to)continue;to.stories=to.stories||[];const homePage=pair===PAGES[0];
   const from=E.filter(x=>x!==e).flatMap(x=>(x.sections||[]).filter(s=>PAGES.flat().includes(s.name)&&s.name!==to.name).flatMap(s=>(s.stories||[]).filter(st=>inUS(st.t)?homePage:pair.includes(s.name)))).sort((a,b)=>(b.n||1)-(a.n||1));
   for(const st of from){if(!((st.n||1)>=BIG||to.stories.length<FEW)||refused&&refused(e,st,to.name)||all().some(x=>same(x,st)))continue;
    const cap=Math.max(+to.places||0,FEW);
    if(to.stories.length>=cap){const low=to.stories.slice().sort((a,b)=>(a.n||1)-(b.n||1))[0];if((low.n||1)>=(st.n||1))continue;to.stories=to.stories.filter(x=>x!==low);(to.spare=to.spare||[]).unshift(low)}
    to.stories.push(JSON.parse(JSON.stringify(st)));moved.push({to:e.name||e.id,page:to.name,t:st.t,n:st.n||1})}
   to.stories=to.stories.map((x,i)=>[x,i]).sort((a,b)=>moved.some(m=>m.t===a[0].t||m.t===b[0].t)?(b[0].n||1)-(a[0].n||1)||a[1]-b[1]:a[1]-b[1]).map(x=>x[0])}}
 return moved}
/* every story of fifteen newsrooms or more that one edition's news pages carry and another's do not */
const missing=f=>{const E=f.editions||[],news=e=>(e.sections||[]).filter(s=>PAGES.flat().includes(s.name)).flatMap(s=>s.stories||[]);return E.flatMap(e=>{const have=(e.sections||[]).flatMap(s=>s.stories||[]);return E.filter(x=>x!==e).flatMap(news).filter(st=>(st.n||1)>=HUGE&&!have.some(x=>same(x,st))).map(st=>({from:e.name||e.id,t:st.t,n:st.n}))})};
/* A STORY PRINTED IN THE LAST ISSUE IS NOT PRINTED AGAIN (fifth exam, 1 Jan 2027: a court report stood in No. 37 and No. 38, a crash in No. 33 and No. 34).
 * The picker checks this, but stories moved between the editions or called up from the stand-bys went round that check. The last look: the same link
 * leaves, a stand-by takes its place, and a page that would fall under three keeps it and says so */
const links=d=>(d&&d.editions||[]).flatMap(e=>(e.sections||[]).flatMap(s=>s.stories||[])).map(x=>x.l).filter(Boolean);
/* what this build is held against: the newest build before it, and the newest of another number. Two builds of No. 39 on one day shared stories, since only another number counted
 * (1 Jan 2027). A build sharing more than half of this one's stories is this same issue, corrected, and is passed over */
const before=(list,f)=>{const L=new Set(links(f)),old=list.filter(d=>{if(d.rev&&d.rev===f.rev)return false;if(String(d.issue)!==String(f.issue))return true;const o=new Set(links(d));return [...L].filter(l=>o.has(l)).length<=L.size/2});return [...old.slice(0,3),old.find(d=>String(d.issue)!==String(f.issue))].filter((d,i,a)=>d&&a.indexOf(d)===i)};
/* A day apart, two stories are one only when they share more than the everyday words of politics and numbers ('Trump signs 2026 NASA Authorization into law' counted as a repeat of the ban on Chinese cars, 2 Jan 2027) */
const DAILYW=/^(trump|president|sign|bill|law|meeting|hold|emergency|state|court|house|congres|plan|call|attack|strike|kill|\d+)$/,samePast=(a,b)=>{const l=x=>[x.t,...(x.also||[])].map(t=>new Set([...words(t)].filter(w=>!DAILYW.test(w))));return l(a).some(A=>l(b).some(B=>{let n=0;for(const w of A)if(B.has(w))n++;return n>=3&&n>=Math.min(A.size,B.size)*.5}))};
/* one article under two addresses (2 Jan 2027: a corrected headline changes the address, the number in it stays): the site and the last long number of the path */
const artNo=l=>{try{const u=new URL(l),n=(u.pathname.match(/\d{5,}/g)||[]).filter(x=>!/^(19|20)\d{2}(0[1-9]|1[0-2])([0-2]\d|3[01])$/.test(x)).pop();return n?u.hostname.replace(/^www\./,'')+'#'+n:''}catch(e){return ''}};
const again=(f,prev)=>{const was=[].concat(prev||[]).flatMap(p=>p.editions||[]).flatMap(e=>(e.sections||[]).flatMap(s=>s.stories||[])).filter(x=>x.l),links0=new Set(was.map(x=>x.l)),nos=new Set(was.map(x=>artNo(x.l)).filter(Boolean)),out=[];if(!links0.size)return out;
 const hit=(x,news)=>links0.has(x.l)||nos.has(artNo(x.l))||!news&&was.some(y=>samePast(x,y));/* the same subject told by another newsroom counts on the back pages only: on the news pages a second day is news */
 for(const e of f.editions||[])for(const s of e.sections||[]){if(/^(Long read|From the archive|Ideas)$/.test(s.name))continue;const news=PAGES.flat().includes(s.name),had={has:x=>hit(x,news)};
  for(const st of (s.stories||[]).filter(x=>had.has(x))){const on=e.sections.flatMap(x=>x.stories||[]),nx=(s.spare||[]).find(x=>!had.has(x)&&!on.some(y=>same(x,y))),i=s.stories.indexOf(st);
   if(nx){s.stories.splice(i,1,nx);s.spare=s.spare.filter(x=>x!==nx)}else if(s.stories.length>FEW)s.stories.splice(i,1);else{st.again=1;out.push({in:e.name||e.id,page:s.name,t:st.t,kept:1});continue}
   out.push({in:e.name||e.id,page:s.name,t:st.t,by:nx&&nx.t})}}
 return out};
/* how many stories print a headline and nothing under it */
const bare=e=>(e.sections||[]).flatMap(s=>s.stories||[]).filter(x=>!x.dek&&!x.sum).length;
module.exports={again,before,both,same,missing,bare,HUGE};
if(require.main===module){let bad=0;const t=(n,ok)=>{if(!ok)bad++;console.log((ok?'  ok   ':'  FAIL ')+n)},S=(t,n)=>({t,n,l:'https://x/'+t.replace(/\W+/g,'-'),o:'O'});
 const mk=(home,world,around,america)=>({editions:[{id:'us',name:'US',sections:[{name:'Home',places:5,stories:home},{name:'World',places:5,stories:world}]},{id:'intl',name:'International',sections:[{name:'Around the world',places:7,stories:around},{name:'America',places:3,stories:america}]}]});
 const at=(f,e,s)=>f.editions[e].sections[s].stories.map(x=>x.t);
 {const f=mk([S('Kwanzaa marks sixty years in Detroit',4)],[S('Mother and child stuck in Munich',1)],[S('Four killed in helicopter crash in Nepal',12)],[S('Florida man killed his family, police say',17),S('Schumer faces a headache over White House hopefuls',2)]);both(f);
  t('the two biggest stories reach the US Edition, and a page under three is filled',at(f,0,0).length===3&&at(f,0,0)[0].startsWith('Florida')&&at(f,0,1)[0].startsWith('Four killed'))}
 {const five=[9,6,5,3,2].map((n,i)=>S('Alpha'+i+' beta'+i+' gamma'+i,n)),f=mk(five,[],[],[S('Florida man killed his family, police say',17),S('Quiet senate hearing continues slowly',4)]);both(f);
  t('a full page gives up its least reported story for a big one, and takes no small one',at(f,0,0).length===5&&at(f,0,0)[0].startsWith('Florida')&&!at(f,0,0).includes('Alpha4 beta4 gamma4')&&f.editions[0].sections[0].spare.length===1&&!at(f,0,0).some(x=>x.startsWith('Quiet')))}
 {const f=mk([],[S('Helicopter crash in Nepal kills four people',12)],[S('Four killed in helicopter crash in Nepal',12)],[]);both(f);t('one event under two headlines is printed once',at(f,0,1).length===1&&at(f,1,0).length===1)}
 {const f=mk([],[],[],[S('Florida man killed his family, police say',17)]);both(f,e=>e.id==='us');t('a story refused for one edition stays out of it',at(f,0,0).length===0)}
 {const T='Man kills one and injures others at California Sikh temple',f=mk([S('Airlines cancel flights after storm',8)],[],[S(T,23)],[]);t('a story an edition lacks is listed',missing(f).length===1);both(f,(e,st,page)=>e.id==='us'&&page==='World');
  t('an American event sent by a foreign desk goes to Home, even when World refused it as the wrong page',at(f,0,0).includes(T)&&!at(f,0,1).includes(T)&&!missing(f).length)}
 {const T='Texas storm kills four people overnight',f=mk([],[S(T,9)],[],[]);both(f);t('home news on the world page moves to the home page',at(f,0,0).includes(T)&&!at(f,0,1).includes(T))}
 {const T='Texas man held in Russia is freed in swap',f=mk([],[],[S(T,9)],[]);both(f);t('a story set in another country stays world news',at(f,0,1).includes(T)&&!at(f,0,0).includes(T))}
 {const f=mk([1,2,3,4].map(n=>S('Alpha'+n+' beta'+n+' gamma'+n,n)),[S('Crash in Nepal kills four',5)],[],[]),p=JSON.parse(JSON.stringify(f));f.editions[0].sections[0].stories[1]=S('Fresh report entirely different',3);f.editions[0].sections[0].stories[2]=S('Another new matter altogether',3);f.editions[0].sections[0].stories[3]=S('Third subject nobody covered',3);f.editions[0].sections[0].spare=[S('Standby item waiting quietly',2)];const r=again(f,p);
  t('a story of the last issue leaves for a stand-by, and a page under four keeps it and says so',!at(f,0,0).includes('Alpha1 beta1 gamma1')&&at(f,0,0)[0].startsWith('Standby')&&r.length===2&&r[1].kept===1)}
 {const f=mk([S('New one',3),S('New two',3),S('Old one',3)],[],[],[]),b=(i,r,...t)=>({...mk(t.map(x=>S(x,3)),[],[],[]),issue:i,rev:r});f.issue=39;f.rev='c';const L=[b(39,'b','New one','New two','Old one'),b(39,'a','Old one','Else'),b(39,'0','Other'),b(38,'z','Before')];
  const r=before(L,f);t('held against the three builds before it and the issue before, never against itself corrected',r.length===3&&r[0].rev==='a'&&r[2].issue===38&&again(f,r).length===1)}
 {const N=(t,l,n)=>({t,l,n:n||2,o:'O'}),mk2=(tech,world)=>({editions:[{id:'us',name:'US',sections:[{name:'World',stories:world},{name:'Tech',stories:tech}]}]}),fill=k=>[1,2,3].map(i=>S('Filler'+k+i+' other'+k+i+' thing'+k+i,2));
  const p=mk2([N('Phone maker unveils folding tablet screen','https://a.com/x-1',3)],[N('Flood in Jakarta displaces thousands','https://www.b.com/news/flood-12345678',3),N('Nepal helicopter crash kills four climbers','https://c.com/n',3)]);
  const f=mk2([N('Phone maker unveils folding tablet screen today','https://z.com/y',3),...fill('a')],[N('Flood in Jakarta displaces tens of thousands','https://b.com/news/floods-12345678',3),N('Nepal helicopter crash kills four climbers named','https://d.com/m',3),...fill('b')]);again(f,p);const w=at(f,0,0),k=at(f,0,1);
  t('the same article at a changed address leaves; another newsroom on the same subject leaves a back page, not a news page',!w.some(x=>x.startsWith('Flood'))&&w.some(x=>x.startsWith('Nepal'))&&!k.some(x=>x.startsWith('Phone')));t('a date in an address is not an article number',artNo('https://a.com/20270102/x')==='');
  t('two laws signed by one president, or two meetings, are two stories a day apart',!samePast({t:'Trump signs 2026 NASA Authorization into law'},{t:'Trump signs law banning Chinese cars in 2026'})&&!samePast({t:'Trump holds Shield of the Americas meeting'},{t:'UN holds emergency meeting on Cuba, Trump absent'})&&samePast({t:'Lunarlink satellites reach orbit around the Moon'},{t:'First Lunarlink satellites enter Moon orbit'}))}
 console.log(bad?'both selfcheck: '+bad+' failed':'both selfcheck: all passed');process.exit(bad?1:0)}
