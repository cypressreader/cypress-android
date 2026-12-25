/* The magazine's duplicate check, past 30 stories (24 Dec 2026: the issue stopped at 29 because two accepted stories merged on the 30th, and
   every later candidate was called a repeat). Runs the check as pick.js has it, on 29 headlines of which two tell one event. */
const fs=require('fs'),path=require('path'),{openApp}=require('../scripts/edition/app');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{
 const src=fs.readFileSync(path.join(__dirname,'../scripts/edition/pick.js'),'utf8'),m=src.match(/page\.evaluate\((\(\[a,c\]\)=>.*),\s*\n/);
 ok(!!m,'the duplicate check is where this test looks for it');if(!m)return process.exit(1);
 const app=await openApp(),mk=(t,i)=>({title:t,link:'https://e'+i+'.com/a',feedId:'f'+i});
 const W='amber basalt cobalt dahlia ember fennel garnet heron indigo juniper kestrel lupin marble nettle ochre pepper quartz raven saffron thistle umber velvet willow yarrow zinnia acorn bramble'.split(' ');
 const acc=['Republicans will back Democrats in blocking Trump Red Cross headquarters sale','Whether Democrats can stop Trump plan for Red Cross headquarters building',...W.map((w,i)=>w+' '+W[(i+5)%27]+'berg '+W[(i+11)%27]+'ton opens')].map(mk);
 const ask=c=>app.page.evaluate('('+m[1]+')('+JSON.stringify([acc,c])+')');
 const n=await app.page.evaluate(a=>[group(a).length,group([...a,{title:'Lakers beat Celtics in overtime thriller',link:'https://z.com/a',feedId:'z'}]).length],acc);
 ok(acc.length===29&&n[0]===29&&n[1]===29,'two accepted stories merge only once there are 30 (the situation itself): '+n);
 ok(await ask(mk('Lakers beat Celtics in overtime thriller',90))===false,'a new story is still accepted after 29');
 ok(await ask(mk('Best sourdough bread recipes for winter baking',91))===false,'and another');
 ok(await ask(mk('Democrats and Republicans will block Trump Red Cross headquarters sale',92))===true,'a real repeat is still refused');
 await app.close();
})().catch(e=>{console.log('FAIL crashed: '+e.message);process.exit(1)});
