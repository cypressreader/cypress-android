// node shoot.js set(nopic|pics) view(all|site) mode(day|dark) [only]
const B=require('../bench2/bench-new.js'),fs=require('fs');(async()=>{const [,,set,view,mode,only]=process.argv,dk=mode==='dark',b=await B.open({vw:'phone',wait:5000,app:__dirname+'/app.html',dark:dk}),p=b.page,W=t=>p.waitForTimeout(t);p.on('pageerror',e=>console.log('ERR',e.message));
await p.evaluate(([set,view])=>{if(set==='nopic'){window.strip=()=>S.feeds.forEach(f=>{if(/PBS|Guardian|NASA|Jazeera/.test(f.title))(items[f.id]||[]).forEach(a=>{a.img='';a.imgs='';a.pics=null})})
;strip()}S.sel=view==='site'?'s:'+S.feeds.find(f=>/PBS/.test(f.title)).id:'all';render()},[set,view]);await W(1500);
await p.evaluate(async()=>{const m=document.querySelector('main');for(let i=0;i<14;i++){m.scrollTop+=700;await new Promise(r=>setTimeout(r,140))}m.scrollTop=0});await W(700);
await p.addStyleTag({content:'#mtabs,nav.tabs,#mbar,.mtabs,#mnav{visibility:hidden!important}pf-i>img,pf-i{animation:none!important;transition:none!important}pf-i>img{translate:none!important;transform:none!important}'});
await p.evaluate(()=>{const s=document.createElement('style');s.id='vv';document.body.append(s)});
const L=(set==='nopic'?['now','white','soft','plate','letter','line']:['base','big','moments','cards']).filter(v=>!only||only.split(',').includes(v));
for(const v of L){const f=`${__dirname}/${v}.css`;await p.evaluate(c=>{document.querySelector('#vv').textContent=c;document.querySelector('main').scrollTop=0},fs.existsSync(f)?fs.readFileSync(f,'utf8'):'');
if(v==='now'&&view==='site')await p.evaluate(()=>document.querySelector('#grid').classList.remove('b1'));else await p.evaluate(()=>document.querySelector('#grid').classList.add('b1'));await W(700);
const H=640,T=170,N=8,o=[];for(let i=0;i<N;i++){await p.evaluate(y=>document.querySelector('main').scrollTop=y,i*H);await W(i?170:700);const h=i?H:H+T;o.push([h,(await p.screenshot({type:'png',clip:{x:0,y:i?T:0,width:412,height:h}})).toString('base64')])}
const q=await p.context().newPage();await q.setViewportSize({width:412,height:o.reduce((a,x)=>a+x[0],0)});await q.setContent('<meta name=viewport content="width=device-width"><body style="margin:0">'+o.map(x=>`<img style="display:block" width=412 height=${x[0]} src="data:image/png;base64,${x[1]}">`).join(''));await q.waitForTimeout(300);await q.screenshot({path:`${__dirname}/${v}${set==='nopic'?'-'+view:''}${dk?'-night':'-day'}.jpg`,type:'jpeg',quality:84});await q.close();
if(v===L[0])console.log(set,view,mode,await p.evaluate(()=>{const g=document.querySelector('#grid');return g.className+' noimg:'+g.querySelectorAll('.card.noimg').length+' p:'+[...g.querySelectorAll('.card.noimg')].slice(0,1).map(c=>c.outerHTML.replace(/\s+/g,' ').slice(0,0))+''}))}
await b.close()})()
