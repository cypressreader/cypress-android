/* trial only, never shipped: draws the planned Daily inside the running app (30 Dec 2026). Story picks are replaced by "story N" because publishers' words stay out of this public repo; put words of a headline there to run it. */
(()=>{const all=Object.values(items).flat(),f=t=>{const a=all.find(x=>x.title&&x.title.replace(/[‘’]/g,"'").includes(t));if(!a)miss.push(t);return a},miss=[],g=document.querySelector('#grid');
const cq=t=>esc(t).replace(/(^|[\s(])&#39;|(^|[\s(])'/g,'$1$2‘').replace(/&#39;|'/g,'’'),ss=t=>{const x=String(t).match(/^.{40,150}?[.!?](?=\s|$)/);return x?x[0]:t};const nm=a=>`<b class="n"${siteLt(fof(a))}>${esc(fof(a).title)}</b>`,ex=a=>{const n=(a.more||[]).length,m=minsOf(a),t=[m?m+' min':'',n?`+${n} more site${n>1?'s':''}`:''].filter(Boolean).join(' · ');return t?`<small>${t}</small>`:''},rt=a=>/[\u0600-\u06ff]/.test(a.title)?' dir="rtl" lang="ar"':'';
const im=a=>`<i class="im"><img src="${esc(a.img)}" alt="" referrerpolicy="no-referrer"></i>`,sum=a=>a.summary?`<p>${cq(ss(a.summary))}</p>`:'';
const band=(t,c)=>`<h2 class="band"><span>${t}</span><small>${c}</small></h2>`;
const hero=a=>a?`<article class="ndh">${im(a)}<div>${nm(a)}<h3>${cq(a.title)}</h3>${sum(a)}${ex(a)}</div></article>`:'';
const tl=a=>a?`<article class="ndt">${nm(a)}<h3>${cq(a.title)}</h3>${sum(a)}${ex(a)}</article>`:'';const wide=a=>a?`<article class="ndw">${im(a)}<div>${nm(a)}<h3>${cq(a.title)}</h3>${sum(a)}${ex(a)}</div></article>`:'';
const pic=(a,k)=>a?`<article class="ndc"${rt(a)}>${im(a)}<div>${k?`<em>${k}</em>`:''}${nm(a)}<h3>${cq(a.title)}</h3>${k?'':sum(a)}${ex(a)}</div></article>`:'';
const pair=(a,b)=>`<div class="ndp">${[a,b].filter(Boolean).map(a=>`<article>${im(a)}<div>${nm(a)}<h3>${cq(a.title)}</h3>${ex(a)}</div></article>`).join('')}</div>`;
const stack=(L,o={})=>{let w='';return `<section class="ndl${o.big?' big':''}">${o.h?`<h2 class="mini">${o.h}</h2>`:''}${L.filter(Boolean).map((a,i)=>{const s=fof(a).title===w;w=fof(a).title;return `<article${rt(a)}>${nm(a)}<h3>${cq(a.title)}</h3>${o.big&&!i?sum(a):''}${ex(a)}</article>`}).join('')}${o.m?`<button>${o.m}</button>`:''}</section>`};
const cov=g.querySelector('.dcov'),we=g.querySelector('.weobj'),end=g.querySelector('.dback')||g.querySelector('[class*=dback]'),seal=g.querySelector('.edseal.ess>:first-child');
const col=all.filter(a=>/Colossal/.test(fof(a).title)&&a.img)[0];
const h=stack([f('story 1'),f('story 2'),f('story 3')],{h:'More on this story',m:'9 more on this story'})
+band('Also Today','6 stories')+hero(f('story 4'))
+pair(f('story 5'),f('story 6'))
+stack([f('story 7'),f('story 8')],{big:1})
+`<article class="ogt"><em>One Good Thing</em>${im(f('story 9'))}<h3>${cq(f('story 10').title)}</h3>${nm(f('story 11'))}</article>`
+`<section class="nds"><s></s><div class="edseal ess sl">${sealRing().replace("--p:0%","--p:100%")}</div><b class="es">You have the essentials.</b><p>Below: World, Technology, Science and Sport.</p><s></s></section>`
+band('World','5 stories')+wide(f('story 12'))+stack([f('story 13'),f('story 14'),f('story 15'),f('story 16')])
+band('Technology','6 stories')+hero(f('story 17'))+pair(f('story 18'),f('story 19'))+stack([f('story 20'),f('story 21'),f('story 22')])
+`<section class="shots">${band('In Pictures','3 pictures')}${[f('story 23'),f('story 24'),col].filter(Boolean).map(a=>`<figure>${im(a)}<figcaption>${nm(a)}<span>${cq(a.title)}</span></figcaption></figure>`).join('')}</section>`
+band('Science','4 stories')+tl(all.find(a=>/Quanta/.test(fof(a).title)))+pic(f('story 25'))+stack([f('story 26'),f('story 27')])
+band('Sport','5 stories')+wide(f('story 28'))+stack([f('story 29'),f('story 30'),f('story 31'),f('story 32')])
+pic(f('story 33'),'Also From Your Sites')
+(we?`<section class="wed2">${(we.querySelector('img')||{outerHTML:''}).outerHTML}<div><b>World Edition</b><h3>Something longer: this week’s issue</h3><small>29 stories in 11 sections</small></div></section>`:'');
{const t=document.createTreeWalker(g,4);for(let n;n=t.nextNode();)n.data=n.data.replace('then 30 more','then 24 more').replace('40 stories','34 stories')}const box=document.createElement('div');box.className='ND';box.innerHTML=h;[...g.children].forEach(e=>{if(e!==cov&&e!==end)e.remove()});cov.after(box);if(end)end.classList.add('NDend');return JSON.stringify({miss,end:!!end,seal:!!seal,we:!!we})})()
