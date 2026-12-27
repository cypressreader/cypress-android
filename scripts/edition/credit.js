/* THE CREDIT PRINTED UNDER A PICTURE, READ ON THE PUBLISHER'S OWN PAGE (head-to-toe review, 22 Dec 2026).
 * 193 of 221 photographs in ten days of issues carried only the site's name, because the feed and the app's own copy of a
 * story lose the small line under a picture - and four covers were agency photographs (EPA, Getty, Reuters, AP), which the
 * magazine has promised not to print. So the page itself is opened and the line beside that same picture is read.
 *   read(tab, page address, [picture addresses]) -> [{ said, name }]
 *     said  everything written beside the picture (cover.js `agency` is asked about this)
 *     name  who to credit, short ('' when the page does not say)
 */
const file=u=>{try{const p=decodeURIComponent(String(u).split(/[?#]/)[0]).split('/').filter(Boolean).pop()||'';return p.replace(/\.(jpe?g|png|webp|avif|gif)$/i,'').replace(/[-_](\d{2,4}x\d{2,4}|scaled|\d{3,4}w?)$/i,'').toLowerCase()}catch(e){return ''}};
/* who made it, out of a caption: 'A man walks. (Photo by Ann Lee/AP)' -> 'Ann Lee/AP'; 'Photograph: EPA' -> 'EPA' */
function nameOf(s){const t=String(s||'').replace(/\s+/g,' ').replace(/\b([A-Z])\. /g,'$1\u2024 ').trim();/* an initial's full stop does not end a name */
 const cut=x=>String(x||'').replace(/^[\s:|/,.\u2013\u2014-]+|[\s:|/,.;)\]]+$/g,'').replace(/^(?:by|via)\s+/i,'').trim();
 const m=/\((?:photo(?:graph)?s?|picture|image|credit|courtesy)\b(?:\s+(?:credit|courtesy|by|of))*\s*:?\s*([^)]{2,80})\)/i.exec(t)
  ||/(?:^|[\s.|(\u2013\u2014-])(?:(?:photo(?:graph)?s?|picture|image)\s+)?credits?\s*:?\s+([^.|]{2,80})/i.exec(t)
  ||/(?:^|[\s.|(\u2013\u2014-])(?:photo(?:graph(?:er|y|s)?)?s?|pictures?|images?|foto)\s*(?::|\bby\b|\bcourtesy(?:\s+of)?\b)\s*([^.|]{2,80})/i.exec(t)
  ||/(?:^|[.|]\s*|\s)courtesy(?:\s+of)?\s+([A-Z][^.|)]{2,60})/.exec(t)||/[\u2013\u2014-]\s*credit,\s*([A-Z][^.,|)]{2,60})/.exec(t)
  ||/(?:^|\s)(?:\u00a9|copyright)\s*(?:\d{4}\s*)?([^.|]{2,80})/i.exec(t)
  ||/(?:^|[\s.])([A-Z][^.|()]{1,50}?\/[A-Z][^.|()]{1,50})\)?\.?$/.exec(t);
 const n=m?cut(m[1].split(/ [\u2013\u2014-] /)[0]).replace(/\u2024/g,'.'):'';return n.split(' ').length<=9?n:''}
async function read(tab,page,srcs){srcs=[].concat(srcs);
 try{await tab.goto(page,{waitUntil:'domcontentloaded',timeout:20000});await tab.waitForTimeout(700);
  const got=await tab.evaluate((wants)=>{
   const file=u=>{try{const p=decodeURIComponent(String(u).split(/[?#]/)[0]).split('/').filter(Boolean).pop()||'';return p.replace(/\.(jpe?g|png|webp|avif|gif)$/i,'').replace(/[-_](\d{2,4}x\d{2,4}|scaled|\d{3,4}w?)$/i,'').toLowerCase()}catch(e){return ''}};
   return wants.map(want=>{const tx=e=>String(e&&(e.innerText||e.textContent)||'').replace(/\s+/g,' ').trim(),out=[],cr=[];/* cr: what sits in a box the page itself calls a credit */
   const all=im=>[im.getAttribute('src'),im.getAttribute('data-src'),im.currentSrc,...String((im.getAttribute('srcset')||'')+','+(im.getAttribute('data-srcset')||'')+','+[...((im.closest('picture')||im).querySelectorAll('source'))].map(s=>s.srcset||s.getAttribute('data-srcset')||'').join(',')).split(',').map(x=>x.trim().split(' ')[0])].filter(Boolean);
   const near=im=>{let e=im;/* the smallest box round the picture that says anything, and no wider than a caption */
    for(let i=0;i<7&&e;i++){e=e.parentElement;if(!e||/^(body|main|html)$/i.test(e.tagName))break;
     const c=[...e.querySelectorAll('figcaption,[class*="credit" i],[class*="caption" i],[class*="copyright" i],[class*="source" i][class*="image" i],[itemprop="copyrightHolder"]')].map(tx).filter(t=>t&&t.length<700);
     if(c.length&&e.querySelectorAll('img').length<=3)cr.push(...[...e.querySelectorAll('[class*="credit" i],[class*="copyright" i],[itemprop="copyrightHolder"]')].map(tx).filter(t=>/^[A-Z\u00a9(]/.test(t)&&t.split(' ').length<=7&&t.length<70));
     if(c.length&&e.querySelectorAll('img').length<=3)return [...new Set(c)].join(' | ');
     if(e.tagName==='FIGURE'){const t=tx(e);if(t&&t.length<700)return t}}
    return ''};
   const ims=[...document.images],hit=ims.filter(im=>all(im).some(u=>file(u)===want&&want.length>3));
   for(const im of hit){out.push(near(im),im.getAttribute('data-credit')||'',im.getAttribute('alt')||'')}
   /* the lead picture under another address (a crop of its own): the first big picture of the story */
   let lead='';if(!hit.length){const im=ims.find(x=>{const r=x.getBoundingClientRect();return r.width>=280&&r.height>=150&&r.top<1600&&x.closest('figure,article,main,header')});if(im)lead=near(im)}
   /* what the page tells search engines about its pictures */
   const ld=[];for(const sc of document.querySelectorAll('script[type="application/ld+json"]')){try{const w=o=>{if(!o||typeof o!=='object')return;if(Array.isArray(o))return o.forEach(w);
      if(/ImageObject/i.test([].concat(o['@type']||'').join(' '))){const u=o.contentUrl||o.url||'',c=[o.creditText,o.copyrightNotice,o.caption,(o.creator&&(o.creator.name||o.creator))||'',(o.copyrightHolder&&(o.copyrightHolder.name||''))||''].filter(x=>typeof x==='string'&&x).join(' | ');if(c&&(file(u)===want))ld.push(c)}
      Object.values(o).forEach(w)};w(JSON.parse(sc.textContent))}catch(e){}}
   return{hit:hit.length,said:[...out,...ld].filter(Boolean).join(' | '),lead,cr}})},srcs.map(file));
  return got.map(g=>{const said=(g.said||g.lead||'').slice(0,900);
   return{said,name:said.split(' | ').map(nameOf).find(Boolean)||nameOf('Credit: '+((g.cr||[])[0]||''))||'',read:true,hit:g.hit}})
 }catch(e){return srcs.map(()=>({said:'',name:'',read:false,hit:0}))}}
module.exports={read,nameOf:t=>nameOf(String(t||'').replace(/\b(?:image|photo|picture) source\s*[,:]?\s*/gi,'Photo: ')),file};
if(require.main===module)(async()=>{/* node scripts/edition/credit.js <page> <picture> [...] */
 const b=await require('playwright').chromium.launch(),t=await (await b.newContext({userAgent:'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36',viewport:{width:412,height:915}})).newPage(),a=process.argv.slice(2);
 for(let i=0;i<a.length;i+=2){const [r]=await read(t,a[i],a[i+1]),ag=require('./cover').agency({credit:r.said,url:a[i+1]});console.log((ag?'AGENCY ':'       ')+(r.read?'':'(page did not open) ')+'hit '+r.hit+' ['+r.name+'] '+a[i].slice(0,70)+'\n          '+r.said.slice(0,260))}
 await b.close()})();
