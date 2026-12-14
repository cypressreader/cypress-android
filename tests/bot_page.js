/* David 14 Dec 2026: an AP story's site view was blank. The reader service handed back Cloudflare's 'Just a moment' page,
   which has a <body>, so it was shown as the story - and without its scripts it draws nothing. botPage() must catch the
   check pages and must not catch a real story whose headline happens to start the same way. */
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.resolve(__dirname,'../www/index.html'),'utf8');
const m=src.match(/const botPage=[^\n]*/);if(!m){console.log('FAIL botPage not found');process.exit(1)}
const botPage=eval('('+m[0].replace(/^const botPage=/,'').replace(/;$/,'')+')');
let bad=0;const ck=(n,ok)=>{if(!ok){bad++;console.log('FAIL',n)}else console.log('ok',n)};
const cf='<!DOCTYPE html><html lang="en-US"><head><title>Just a moment...</title><meta http-equiv="refresh" content="360"></head><body><div class="main-wrapper"><noscript>Enable JavaScript and cookies to continue</noscript></div><script>(function(){window._cf_chl_opt={cType:"managed"};var a=document.createElement("script");a.src="/cdn-cgi/challenge-platform/h/g/orchestrate/chl_page/v1";document.head.appendChild(a)})();</script></body></html>';
ck('Cloudflare Just a moment',botPage(cf));
ck('Cloudflare Attention Required',botPage('<html><head><title>Attention Required! | Cloudflare</title></head><body>x</body></html>'));
ck('DataDome captcha',botPage('<html><body><iframe src="https://geo.captcha-delivery.com/captcha/?x=1"></iframe></body></html>'));
ck('PerimeterX',botPage('<html><body><div id="px-captcha"></div></body></html>'));
ck('real story: Access denied headline',!botPage('<html><head><title>Access denied: how hospitals lock out patients | Local News</title></head><body><p>story</p></body></html>'));
ck('real story: Please wait headline',!botPage('<html><head><title>Please wait for the bus</title></head><body><p>story</p></body></html>'));
ck('real story',!botPage('<html><head><title>Olympic champion is voted Athlete of the Year</title></head><body><p>story</p></body></html>'));
ck('the site view refuses a check page from the reader service',/html=t;else wl\.push/.test(src)&&/&&!botPage\(t\)\)html=t/.test(src));
ck('every download refuses a check page',/if\(botPage\(t\)\)throw/.test(src));
console.log(bad?bad+' failed':'bot_page all passed');process.exit(bad?1:0);
