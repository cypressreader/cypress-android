/* reads saved screen frames and reports how much of each (between the top bar and the bottom bar) is flat paper with nothing on it */
const {PW}=require('/home/user/cypress-android/tests/mock');const {chromium}=require(PW);const fs=require('fs');const dir=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage();const out=[];
 for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.jpg')).sort()){const d='data:image/jpeg;base64,'+fs.readFileSync(dir+'/'+f).toString('base64');
  const r=await p.evaluate(async d=>{const im=new Image();im.src=d;await im.decode();const c=document.createElement('canvas');c.width=103;c.height=Math.round(103*im.height/im.width);const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);const y0=Math.round(c.height*.18),y1=Math.round(c.height*.88);const px=x.getImageData(0,y0,c.width,y1-y0).data;let rows=0,flat=0;for(let y=0;y<y1-y0;y++){rows++;let mn=255,mx=0;for(let i=0;i<c.width;i++){const o=(y*c.width+i)*4,v=(px[o]+px[o+1]+px[o+2])/3;if(v<mn)mn=v;if(v>mx)mx=v}if(mx-mn<14)flat++}return Math.round(flat/rows*100)},d);out.push([f,r])}
 const by={};for(const [f,r] of out){const k=f.split('-')[0];(by[k]=by[k]||[]).push(r)}
 for(const k in by){const a=by[k];console.log(k+' px/s: '+a.length+' screen frames, empty over 90%: '+a.filter(x=>x>=90).length+', over 60%: '+a.filter(x=>x>=60).length+' | '+a.join(' '))}
 console.log('emptiest:',out.sort((x,y)=>y[1]-x[1]).slice(0,3).map(x=>x.join('=')).join(' '));await b.close()})();
