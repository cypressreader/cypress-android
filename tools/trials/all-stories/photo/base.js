const G=i=>ST.find(s=>s.id===i),dir=s=>/[\u0590-\u06ff]/.test(s.t)?' dir="rtl"':'',
 A=(i,c,h)=>`<a class="s ${c}${G(i).read?' read':''}" href="#s${i}"${dir(G(i))}>${h}</a>`,
 pic=(i,mv=1)=>G(i).p?`<span class="pic${mv?' mv':''}" style="display:block"><img src="${G(i).p}" alt=""></span>`:'',
 meta=(i,also=1)=>{const s=G(i);return `<small dir="ltr"${dir(s)?' style="text-align:right"':''}>${esc(s.s)}&nbsp;· <i>${s.ago} ago</i>${also&&s.more?`<br><i>Also on ${s.more} other ${s.more===1?'site':'sites'}</i>`:''}</small>`},
 H=(i,n)=>`<h${n}>${esc(G(i).t)}</h${n}>`,P=i=>G(i).k?`<p>${esc(G(i).k)}</p>`:'',
 L=i=>[...G(i).s.replace(/^the /i,'')][0];
document.addEventListener('click',e=>{const a=e.target.closest('a.s');if(a){e.preventDefault();a.classList.toggle('read')}});
