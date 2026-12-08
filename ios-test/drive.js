/* TEST COPY ONLY - added to the iPhone test build by .github/workflows/ios-test.yml, never to the real app.
   Walks the app the way a new reader would, on a fixed clock so the simulator's screenshots line up:
     5 s  tap "Skip and start with popular sites"        (screenshots 4 s, 30 s, 58 s)
    60 s  open the first story with a picture            (screenshot 72 s)
    75 s  turn the page                                  (screenshot 84 s)
    88 s  back to the list                               (screenshot 95 s)
    98 s  All Stories                                    (screenshot 108 s)
   110 s  scroll down                                    (screenshot 118 s)
   Every line it writes starts with CYT so it can be picked out of the app's log. */
(()=>{
 const T0=Date.now(),L=(...a)=>console.log('CYT',((Date.now()-T0)/1000).toFixed(1)+'s',...a);
 window.addEventListener('error',e=>L('PAGE ERROR',e.message,(e.filename||'').split('/').pop()+':'+e.lineno));
 window.addEventListener('unhandledrejection',e=>L('PROMISE ERROR',String(e.reason&&e.reason.message||e.reason)));
 const at=(s,f)=>setTimeout(()=>{try{f()}catch(e){L('STEP ERROR',e.message)}},s*1000);
 const byText=(sel,t)=>[...document.querySelectorAll(sel)].find(b=>b.offsetParent&&(b.textContent||'').trim().includes(t));
 const feedInfo=()=>{try{const fs=S.feeds,st=fs.map(f=>state[f.id]||'-'),n=fs.reduce((x,f)=>x+((items[f.id]||[]).length),0);
   const by={};st.forEach(s=>by[s]=(by[s]||0)+1);
   return 'sites '+fs.length+' '+JSON.stringify(by)+' stories '+n+' cards '+document.querySelectorAll('#grid .card').length+' pictures '+[...document.querySelectorAll('#grid img')].filter(i=>i.complete&&i.naturalWidth>0).length+' loaded'}catch(e){return 'feedInfo: '+e.message}};
 at(3,()=>{L('platform',window.Capacitor&&Capacitor.getPlatform(),'native',typeof NATIVE!=='undefined'&&NATIVE,'screen',innerWidth+'x'+innerHeight,'dpr',devicePixelRatio,'plugins',Object.keys((window.Capacitor&&Capacitor.Plugins)||{}).join(','));
  L('ua',navigator.userAgent)});
 at(5,()=>{const b=byText('button','Skip and start');L('skip button',!!b);if(b)b.click()});
 for(const s of [10,20,30,40,50,58])at(s,()=>L('front page:',feedInfo(),'tab',typeof S!=='undefined'&&S.sel));
 at(60,()=>{
  const cs=[...document.querySelectorAll('#grid .card')].filter(c=>c.offsetParent),c=cs.find(c=>!c.classList.contains('noimg'))||cs[0];
  L('cards visible',cs.length);if(!c){L('NO CARD TO OPEN');return}
  const a=c.querySelector('h3 a,h2 a,a[href]')||c;L('opening',(c.querySelector('h3,h2')||c).textContent.trim().slice(0,90));a.click();
 });
 at(70,()=>{const rd=document.querySelector('#rd');L('reader open',rd&&rd.classList.contains('on'),'mode',typeof S!=='undefined'&&S.scroll,'pages',R.np,'page',R.pg,'words',((rd&&rd.querySelector('.body')||{}).textContent||'').split(/\s+/).length,'title',((rd&&rd.querySelector('h1,.tt'))||{}).textContent)});
 at(75,()=>{try{go(1)}catch(e){L('go(1) failed',e.message)}});
 at(80,()=>L('after turn: page',R.pg,'of',R.np));
 at(88,()=>{const b=document.querySelector('#cl');L('back button',!!b);if(b)b.click();else closeRd()});
 at(93,()=>L('reader closed',!document.querySelector('#rd').classList.contains('on')));
 at(98,()=>{const b=byText('button,a,[role=tab]','All Stories');L('All Stories tab',!!b);if(b)b.click()});
 at(104,()=>L('all stories:',feedInfo(),'tab',S.sel));
 at(110,()=>{const m=document.querySelector('main');if(m)m.scrollBy(0,1600)});
 at(116,()=>L('after scroll',(document.querySelector('main')||{}).scrollTop));
 at(122,()=>L('DONE',feedInfo()));
})();
