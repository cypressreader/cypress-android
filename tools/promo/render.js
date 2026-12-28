const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');const fs=require('fs');
(async()=>{const [,,out,a,b,step,n]=process.argv;fs.mkdirSync(out,{recursive:true});const B=await chromium.launch();const all=[];for(let f=+a;f<+b;f+=+step)all.push(f);let x=0;
await Promise.all(Array.from({length:+n},async()=>{const p=await B.newPage({viewport:{width:+process.env.W||1920,height:+process.env.H||1080}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8771/'+(process.env.PAGE||'stage.html'));await p.evaluate(()=>ready);
 while(x<all.length){const f=all[x++];await p.evaluate(t=>seek(t),f/30);await p.screenshot({path:`${out}/${String(f).padStart(4,0)}.jpg`,type:'jpeg',quality:96})}}));process.exit(0)})()
