/* packs words.json into the one string the app carries (WDT in www/index.html): 'word' + eleven characters, one per number (character code - 60). Run: node scripts/daily-desk/pack.js [--write] */
const fs=require('fs'),J=JSON.parse(fs.readFileSync(__dirname+'/words.json','utf8')),one=r=>r.map(v=>{const c=Math.max(40,Math.min(125,60+v));return c===92?']':c===96?'a':String.fromCharCode(c)}).join('');
const s=one(J.b)+' '+Object.entries(J.t).filter(([,v])=>Math.max(...v.map(Math.abs))>4).map(([k,v])=>k+one(v)).join(' ');
if(process.argv[2]==='--write'){const F=__dirname+'/../../www/index.html',h=fs.readFileSync(F,'utf8'),n=h.replace(/const WDT='[^']*'/,()=>`const WDT='${s}'`);if(!/const WDT='/.test(h))throw Error('no WDT');fs.writeFileSync(F,n)}
console.log('KB',(s.length/1024).toFixed(1));
