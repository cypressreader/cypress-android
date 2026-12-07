/* STARTER PACKS, BUILT ONCE FOR EVERYBODY (David, 7 Dec 2026: the welcome helper "the built-once way" - yes).
 *
 * The plan had a live helper: a new reader types what they like and a model picks sites (a call per reader, so the cost grows
 * with readers). This is the same help with no call at all on the phone: ONCE, a model sorts the hand-checked sites of the
 * app's own lists into about forty packs by interest ("Space", "Home cooking", "Formula 1"), each with the words a person
 * might type for it. The app can then match what a reader types to a pack by itself.
 *
 *   given    every hand-checked site (CAT, CATX, EXT, CATY - not the unchecked sweep): a number, name, shelf, one-line description
 *   asked    for up to 48 packs: a short name, up to eight words a person might type, and six to ten sites, best first
 *   checked  by a plain script: a site that is not on the list is dropped; a pack needs five real sites, a plain short name
 *            nobody else has, and plain words; a site sits in at most four packs
 *   written  to --out as [{name, words, sites:[site names]}]. It does not touch the app.
 *
 * About a dime, once; run again when the catalog changes.   node scripts/ai/packs.js --out packs.json [--reply r.json] [--selfcheck]
 */
const fs=require('fs'),path=require('path'),{ask,spent}=require('./ask');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const SYSTEM=`You are setting up a reading app for new readers. You are given every publication the app offers: a number, its name, the shelf it is filed on and, for some, a one-line description.
Sort them into up to 48 STARTER PACKS, one per interest a new reader might have: broad ones (World news, Technology, Science, Sports, Food) and narrower ones wherever the list has at least six good sites for it (Space, Formula 1, Personal finance, Photography, Gardening, Video games, AI, Security, History, Good news, Canada, Books...).
For each pack: "name" is the interest in one to three plain words (at most 22 characters, no "pack", no "the best"); "words" is up to eight other things a person might type when they mean this (lowercase, one to three words each); "sites" is six to ten numbers from the list, the best and most readable first, mixing big names with one or two a reader may not know.
Only use numbers from the list. A publication may appear in more than one pack when it truly fits.`;
const SCHEMA={type:'object',additionalProperties:false,required:['packs'],properties:{packs:{type:'array',items:{type:'object',additionalProperties:false,required:['name','words','sites'],
 properties:{name:{type:'string'},words:{type:'array',items:{type:'string'}},sites:{type:'array',items:{type:'integer'}}}}}}};
function gate(r,list){const out=[],names=new Set(),uses={};
 for(const p of (r&&r.packs)||[]){const name=String(p&&p.name||'').replace(/\s+/g,' ').trim(),k=name.toLowerCase();
  if(!/^[A-Z0-9][A-Za-z0-9&' -]{2,21}$/.test(name)||/\b(pack|best|top)\b/i.test(name)||names.has(k))continue;
  const sites=[];for(const n of p.sites||[]){const s=list[n];if(!Number.isInteger(n)||!s||sites.includes(s.name)||(uses[s.name]||0)>=4)continue;sites.push(s.name);if(sites.length>=10)break}
  if(sites.length<5)continue;
  const words=[];for(const w0 of p.words||[]){const w=String(w0).toLowerCase().trim();if(/^[a-z0-9][a-z0-9'&-]{0,17}( [a-z0-9][a-z0-9'&-]{0,17}){0,2}$/.test(w)&&w!==k&&!words.includes(w))words.push(w);if(words.length>=8)break}
  names.add(k);for(const s of sites)uses[s]=(uses[s]||0)+1;out.push({name,words,sites});if(out.length>=48)break}
 return out}
if(process.argv.includes('--selfcheck')){let bad=0;const t=(n,g,w)=>{if(JSON.stringify(g)!==JSON.stringify(w)){bad++;console.log('FAIL '+n+': '+JSON.stringify(g)+' not '+JSON.stringify(w))}};
 const L=Array.from({length:30},(_,i)=>({name:'Site '+i})),P=(name,sites,words)=>({name,sites,words:words||['a b']});
 t('a good pack is kept',gate({packs:[P('Space',[0,1,2,3,4,5])]},L).map(p=>p.name+p.sites.length),['Space6']);
 t('four real sites is not a pack',gate({packs:[P('Space',[0,1,2,3,99,-1])]},L).length,0);
 t('a site is listed once, at most ten',gate({packs:[P('Space',[0,0,1,2,3,4,5,6,7,8,9,10,11])]},L)[0].sites.length,10);
 t('a silly name is dropped',gate({packs:[P('The best pack',[0,1,2,3,4]),P('x',[0,1,2,3,4]),P('A name that is far too long for a chip',[0,1,2,3,4])]},L).length,0);
 t('the same name twice keeps the first',gate({packs:[P('Space',[0,1,2,3,4]),P('space',[5,6,7,8,9])]},L).length,1);
 t('a site sits in at most four packs',gate({packs:['A1a','B1b','C1c','D1d','E1e'].map(n=>P(n,[0,1,2,3,4]))},L).length,4);
 t('words are plain and not the name',gate({packs:[P('Space',[0,1,2,3,4],['space','NASA','rockets!','deep space news','a b c d'])]},L)[0].words,['nasa','deep space news']);
 t('a broken reply is nothing',gate(null,L),[]);
 console.log(bad?'packs selfcheck: '+bad+' failed':'packs selfcheck: all passed');process.exit(bad?1:0)}
const src=fs.readFileSync(path.resolve(__dirname,'../../www/index.html'),'utf8');
const grab=(n,end)=>{const a=src.indexOf('\nconst '+n+'='),b=src.indexOf(end,a);if(a<0||b<0)return null;try{return eval('('+src.slice(a+('\nconst '+n+'=').length,b+end.length-1)+')')}catch(e){return null}};
const BL=grab('BLURB','};')||{},sites=new Map();
for(const g of grab('CAT','\n];')||[])for(const f of g.f)if(!sites.has(f[0]))sites.set(f[0],{name:f[0],shelf:g.n});
for(const n of ['CATX','EXT','CATY'])for(const r of grab(n,']];')||[])if(!sites.has(r[1]))sites.set(r[1],{name:r[1],shelf:r[0]});
const list=[...sites.values()];
(async()=>{
 const r=arg('--reply')?JSON.parse(fs.readFileSync(arg('--reply'),'utf8')):await ask('packs',SYSTEM,SCHEMA,{publications:list.map((s,i)=>({n:i,name:s.name,shelf:s.shelf,...(BL[s.name]?{about:BL[s.name]}:{})}))},{max:24000});if(!r)return;
 const out=gate(r,list);
 console.log('packs: '+list.length+' hand-checked sites, '+out.length+' packs kept of '+((r.packs||[]).length)+(spent.dollars?'; about $'+spent.dollars.toFixed(2):'')+'.');
 for(const p of out)console.log('  '+p.name+' ('+p.sites.length+'): '+p.sites.slice(0,5).join(', ')+(p.sites.length>5?'...':''));
 if(arg('--out')&&out.length>=10)fs.writeFileSync(arg('--out'),JSON.stringify(out))})();
