(two)=>{const D={'BBC News':"800 K",'Al Jazeera':"700 B",'PBS NewsHour':"700 B",'Deutsche Welle':"800 K",'TechCrunch':"800 K",'ScienceDaily':"700 F",'The Guardian':"900 P",'The Verge':"800 K",'NPR':"800 S",'NASA':"800 K",'Longreads':"700 F"},FF={K:"'BB K'",B:"'BB B'",F:"'BB F'",P:"'BB P'",S:"'BB Serif'"},g=document.querySelector('#grid');
const BC={'BBC News':'#b3121d','Al Jazeera':'#b56a00','PBS NewsHour':'#22439c','The Guardian':'#0b4a7d','TechCrunch':'#0b7a3b','NASA':'#1b4fa8','Longreads':'#a02438'};const dress=e=>{const n=e.textContent.trim();{const c=e.closest('.card,.fd-deck,.wmom,.fd-feat,.fd-bl');if(c)c.style.setProperty('--br',BC[n]||'#175038')}const [w,f]=(D[n]||"800 K").split(' ');e.classList.add('wm');e.style.setProperty('--wf',FF[f]);e.style.setProperty('--ww',w);const s=(k,v)=>e.style.setProperty(k,v,'important');s('font',w+' '+(e.closest('.fd-bl')?15.5:e.closest('.fd-pair')?16:e.closest('.wmom')?20:18.5)+'px/1.15 '+FF[f]+',serif');s('text-transform','none');s('letter-spacing','-.01em')};
/* the name gets its own line; what follows loses its leading dot */
g.querySelectorAll('.wmom small,.wmom-t>small').forEach(s=>{const t=s.firstChild;if(t&&t.nodeType===3&&/·/.test(t.data)){const i=document.createElement('i');i.textContent=t.data.replace(/\s*·\s*$/,'');s.replaceChild(i,t)}});
g.querySelectorAll('.fdn,.sn,.fd-deck small>i,.fd-bl time>i,.wmom-t small>i').forEach(e=>{dress(e);const n=e.nextSibling;if(n&&n.nodeType===3)n.data=n.data.replace(/^\s*·\s*/,'')});
g.querySelectorAll('.sn').forEach(e=>{const n=document.createElement('span');n.textContent=e.textContent;e.closest('.src').replaceWith(n);dress(n)});
g.querySelectorAll('.card h3,.card h3 a').forEach(e=>{const s=(k,v)=>e.style.setProperty(k,v,'important');s('font-family',"var(--vf,'BB Serif')");s('font-weight','var(--vw8,800)');s('letter-spacing','var(--vs,-.012em)')});
g.querySelectorAll('.card.mid:not(.noimg)').forEach(c=>{if(!c.closest('.fd-pair')){const h=c.querySelector('h3');h.style.setProperty('font-size','24px','important');h.style.setProperty('line-height','1.15','important');h.querySelector('a').style.setProperty('line-height','1.15','important')}});
g.querySelectorAll('.fd-brief h4').forEach(h=>{const d=document.createElement('div');d.className='bh';d.textContent='In Brief';h.replaceWith(d)});
/* name, headline, then when: the same order everywhere */
g.querySelectorAll('.wmom-t,.fd-deck,.fd-fb').forEach(c=>{const s=c.querySelector(':scope>small'),n=s&&s.querySelector('.wm');if(n){c.prepend(n);c.append(s);s.style.cssText='display:block;margin-top:10px!important'}});
g.querySelectorAll('.fd-bl').forEach(c=>{const s=c.querySelector('time'),n=s&&s.querySelector('.wm');if(n){c.prepend(n);c.append(s);s.style.cssText='display:block;margin-top:5px!important'}});
g.querySelectorAll('.fd-pair .card.noimg+.card.noimg').forEach(c=>c.querySelectorAll('.wm,h3,h3 a,.cfoot,.cfoot *').forEach(e=>e.style.setProperty('color','var(--gi,#0c281a)','important')));
g.querySelectorAll('.card.noimg').forEach(c=>{if(!c.matches('.fd-pair .card.noimg+.card.noimg'))c.querySelectorAll('h3,h3 a').forEach(e=>e.style.setProperty('color','var(--gf,#fff)','important'))});
/* In brief: each picture sits beside its own story */
g.querySelectorAll('.fd-brief').forEach(b=>{b.querySelectorAll('.fd-bl').forEach(l=>{const q=b.querySelector(`.fd-bsq[data-i="${l.dataset.i}"] img`);if(q&&two)l.append(q.cloneNode());});if(two)b.querySelector('.fd-bs')?.remove()});
g.querySelectorAll('.pw.tr').forEach(e=>{const m=e.textContent.match(/\d+/);if(m)e.textContent=`also on ${m[0]} other ${m[0]==1?'site':'sites'}`});
if(two){const h=document.querySelector('.wsec');if(h){h.querySelector('span').textContent='Wednesday';h.querySelector('small').textContent='December 30 · 570 stories'}
/* a photo card melts into green, on every other one it is a clean white card */
g.querySelectorAll('.fd-spl').forEach((e,i)=>e.classList.toggle('wht',i%2===1))}}
