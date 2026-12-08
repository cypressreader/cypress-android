/* David 8 Dec 2026 (Valley News, Fold): a WordPress ad plugin's banner (an avocado ad) showed in the story. Banners named by ad size, in the AdRotate plugin's boxes or behind a paid-ad link never print; the story's own photo stays */
const {APP}=require('./env');const {mock,PW}=require('./mock');const {chromium}=require(PW);
let bad=0;const ck=(n,ok,x)=>{if(!ok){bad++;console.log('FAIL',n,x===undefined?'':x)}else console.log('ok',n)};
const P=k=>'<p>Two people were taken to a hospital Monday morning after a four-vehicle collision at the intersection, authorities said, and the road was closed for hours '+k+'.</p>';
(async()=>{const b=await chromium.launch();const p=await b.newPage();await mock(p);await p.goto('file://'+APP);await p.waitForTimeout(1000);
 const up='https://myvalleynews.com/wp-content/uploads/2026/';
 const ad1=`<div class="td-all-devices"><div class="g g-1"><div class="g-single a-332"><a class="gofollow" data-track="x" href="https://www.healtheearth.info/eat?utm_source=digital_ads&utm_medium=paid"><img src="${up}11/CA-Organic-Avocados-728x90-Leaderboard.png" /></a></div></div></div>`;
 const ad2=`<p><a href="https://shop.example.com/deal?utm_medium=paid"><img src="${up}11/winter-sale.jpg"></a></p>`;
 const ad3=`<div class="box"><img src="${up}10/bank-promo-970x250.png"></div>`;
 const body=P(1)+`<figure><img src="${up}12/crash-scene-1024x683.jpg" width="1024"><figcaption>The crash scene</figcaption></figure>`+ad1+P(2)+ad2+P(3)+ad3+P(4);
 const r=await p.evaluate(h=>{const n=tidy(extract('<html><body><article><h1>T</h1>'+h+'</article></body></html>','https://myvalleynews.com/blog/a'));return n?[...n.querySelectorAll('img')].map(i=>i.getAttribute('src')):[]},body);
 ck('the AdRotate banner is gone',!r.some(s=>/Avocados/.test(s)),r.join(' '));
 ck('a picture behind a paid-ad link is gone',!r.some(s=>/winter-sale/.test(s)),r.join(' '));
 ck('a picture named by a standard ad size is gone',!r.some(s=>/970x250/.test(s)),r.join(' '));
 ck('the story photo stays',r.some(s=>/crash-scene/.test(s)),r.join(' '));
 await b.close();console.log('ad_banner',bad?bad+' FAILED':'all passed');process.exit(bad?1:0)})();
