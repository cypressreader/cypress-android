/* Card pictures are fetched ahead of a fast swipe (David's Fold recordings, 7 Dec 2026: empty picture boxes and a
   25-50 ms freeze as each picture arrived mid-swipe; 'keep fetching ahead in batches of forty'). A long list is drawn
   only a few stories ahead of the screen, so this counts the pictures ASKED FOR, not the ones on the page: at the
   start about forty more than are drawn (never the whole list), and another batch after moving down. */
const {APP}=require('./env');const {mock,seed,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x===undefined?'':x)}else console.log('ok',n,x===undefined?'':x)};
(async()=>{const b=await chromium.launch();
 const p=await b.newPage({viewport:{width:412,height:915}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await mock(p,{n:40});
 await p.addInitScript(sd=>{try{if(!localStorage.getItem('folio'))localStorage.setItem('folio',JSON.stringify(sd))}catch(e){}},seed(Array.from({length:30},(_,i)=>'Site'+'abcdefghijklmnopqrstuvwxyzabcd'[i]+'x'.repeat(i>25?1:0)))/* thirty sites: All Stories shows up to eight from each */);
 /* the shared mock's stories have no pictures: these do */
 const W='harbor council museum airline hospital railway brewery orchard glacier comet violin tunnel lighthouse marathon vaccine satellite election festival drought harvest ferry library volcano bakery stadium reef canyon archive budget treaty'.split(' ');/* headlines that do not read as the same story, or the list groups them */
 const req=new Set();const pic=require('fs').readFileSync(require('path').resolve(__dirname,'../docs/shots/tablet-daily.jpg'));
 await p.route(/^https?:\/\//,r=>{const u=decodeURIComponent(r.request().url()),m=u.match(/https?:\/\/(\w+)\.test\/(feed|pic-\d+)/);if(!m)return r.fallback();
  if(m[2]!=='feed'){req.add(u);return r.fulfill({status:200,contentType:'image/jpeg',body:pic})}
  return r.fulfill({status:200,contentType:'text/xml',body:`<?xml version="1.0"?><rss xmlns:media="http://search.yahoo.com/mrss/"><channel><title>${m[1]}</title>${Array.from({length:40},(_,i)=>`<item><title>${W[(m[1].charCodeAt(4)*7+i*3)%W.length]} ${W[(m[1].charCodeAt(4)*5+i*11+3)%W.length]} ${W[(m[1].length+m[1].charCodeAt(4)*13+i*17+7)%W.length]} ${m[1]} ${i+1}</title><link>https://${m[1]}.test/story-${i+1}</link><pubDate>${new Date(Date.now()-(i+1)*9e5).toUTCString()}</pubDate><description>Short summary for story ${i+1}.</description><media:content url="https://${m[1]}.test/pic-${i+1}.jpg" medium="image" width="1360" height="850"/></item>`).join('')}</channel></rss>`})});
 await p.goto('file://'+APP);await p.waitForFunction(()=>typeof items!=='undefined'&&Object.keys(items).length>=30,null,{timeout:30000}).catch(()=>{});await p.evaluate(()=>{/* the made-up headlines share a dozen words, so they would be grouped as one event */S.group=false;S.sel='all';render()});await p.waitForTimeout(2500);
 const drawn=()=>p.evaluate(()=>document.querySelectorAll('#grid pf-i>img').length);
 const d0=await drawn(),r0=req.size;
 ck('pictures of stories not drawn yet are asked for',r0>=d0+25,JSON.stringify({drawn:d0,asked:r0}));
 ck('but not the whole list at the start (the Daily, shown first, asked for its own forty)',r0<=d0+110,JSON.stringify({drawn:d0,asked:r0}));
 for(let k=0;k<8;k++){await p.mouse.move(200,500);await p.mouse.wheel(0,1500);await p.waitForTimeout(500)}
 const d1=await drawn(),r1=req.size;
 ck('moving down asks for the next batch',r1>=r0+30&&r1>=d1+15,JSON.stringify({drawn:d1,asked:r1}));
 ck('no page errors',!errs.length,errs[0]);
 await b.close();console.log(bad?bad+' FAILED':'all passed');process.exit(bad?1:0)})();
