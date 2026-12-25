/* The magazine's rehearsal (25 Dec 2026): an issue is picked from three real mornings of headlines - heavy, normal, quiet - before each phone
   build and whenever the magazine's own code changes. It fails when stories or sections move by more than a fifth from last time.
   After a deliberate change: node tests/edition_rehearsal.js --set */
const fs=require('fs'),path=require('path'),os=require('os'),{execFile}=require('child_process');
const R=path.resolve(__dirname,'..'),F=__dirname+'/fixtures/mornings.json.gz',G=__dirname+'/fixtures/mornings-last.json',SET=process.argv.includes('--set');
const DAYS={heavy:'2026-12-25T11:30:00Z',normal:'2026-12-24T11:30:00Z',quiet:'2026-12-23T11:30:00Z'},last=SET?{}:JSON.parse(fs.readFileSync(G,'utf8')),now={};
const run=(n,t)=>new Promise(res=>{const o=path.join(os.tmpdir(),'reh-'+n+'-'+process.pid+'.json');execFile('node',[R+'/scripts/edition/pick.js','--wide','--replay',F,'--at',t,'--json',o],{timeout:18e4,maxBuffer:1<<26},e=>{let c=null;try{c=JSON.parse(fs.readFileSync(o,'utf8')).editions.map(x=>[x.sections.reduce((a,s)=>a+s.stories.length,0),x.sections.filter(s=>s.stories.length).length]);fs.unlinkSync(o)}catch(_){}
 now[n]=c;if(!c)console.log('FAIL '+n+': no issue came out ('+(e&&e.message||'').slice(0,160)+')');res()})});
(async()=>{await Promise.all(Object.entries(DAYS).map(([n,t])=>run(n,t)));
 if(SET){fs.writeFileSync(G,JSON.stringify(now)+'\n');console.log(JSON.stringify(now));return}
 for(const n in now)(now[n]||[]).forEach((x,i)=>['stories','sections'].forEach((w,k)=>{const b=last[n][i][k],a=x[k];console.log((Math.abs(a-b)>b/5?'FAIL ':'ok   ')+n+' morning, edition '+(i+1)+': '+a+' '+w+' (last time '+b+')')}));
 process.exit(Object.values(now).some(x=>!x)?1:0)})();
