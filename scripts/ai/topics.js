/* SEARCH WORDS FOR EVERY SITE THE APP OFFERS (David, 6 Dec 2026: 'as many useful things I can use the API credit for that's low
 * cost and won't scale with users'). A ONE-TIME job, re-run only when the lists grow.
 *
 * "Add a site" finds sites by what a person types. Each site in the big list carries about two search words ("Above the Law":
 * law), and the 600 swept sites carry none - so typing "courts", "lawyers", "legal" finds nothing. This asks, once, for the words a
 * person would type when looking for each site: its subjects, in everyday words.
 *
 * WHAT IT IS GIVEN: each site's name, its shelf, its blurb and the words it already has. No story, no address.
 * THE CHECKER: a word is kept only if it is one to three plain lowercase words of ordinary length, is not the site's own name, is
 * not already there, and is not a word that fits every site ("news", "stories", "latest"...). At most eight a site.
 * WHAT IT WRITES: --out file, {site name: [words]}. It does not touch the app; the words go in with a build once David has looked.
 * About 1,000 sites: roughly 35 cents, once.
 *
 *   node scripts/ai/topics.js --out topics.json [--only 40] [--reply r.json]
 */
const fs=require('fs'),path=require('path'),{ask,spent}=require('./ask');
const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const src=fs.readFileSync(path.resolve(__dirname,'../../www/index.html'),'utf8');
const grab=(n,end)=>{const a=src.indexOf('\nconst '+n+'='),b=src.indexOf(end,a);if(a<0||b<0)return null;try{return eval('('+src.slice(a+('\nconst '+n+'=').length,b+end.length-1)+')')}catch(e){return null}};
const BL=grab('BLURB','};')||{},sites=new Map();
for(const r of [...(grab('EXT',']];')||[]),...(grab('CATY',']];')||[])])if(!sites.has(r[1]))sites.set(r[1],{name:r[1],shelf:r[0],has:[...(r[3]||[]),...(r[4]||[])]});
for(const g of grab('CAT','\n];')||[])for(const f of g.f)if(!sites.has(f[0]))sites.set(f[0],{name:f[0],shelf:g.n,has:[]});
{const w=grab('CATW',"';");if(typeof w==='string')for(const l of w.split('\n')){const p=l.split('|');if(p[0]&&!sites.has(p[0]))sites.set(p[0],{name:p[0],shelf:p[2]||'',has:[]})}}
let list=[...sites.values()].map((s,i)=>({id:'T'+(i+1),...s,about:BL[s.name]||''}));if(arg('--only'))list=list.slice(0,+arg('--only'));
const DULL=new Set('news,stories,story,latest,articles,article,updates,headlines,blog,site,website,online,daily,media,magazine,reporting,coverage,information,content,world,today'.split(','));
const gate=(s,words)=>{const own=s.name.toLowerCase(),have=new Set(s.has.map(x=>String(x).toLowerCase())),out=[];
 for(const w0 of words||[]){const w=String(w0).toLowerCase().trim();if(!/^[a-z][a-z'&-]{1,17}( [a-z][a-z'&-]{1,17}){0,2}$/.test(w)||w.length>24||DULL.has(w)||have.has(w)||own.includes(w)||out.includes(w))continue;out.push(w);if(out.length>=8)break}return out};
const SYSTEM=`You help people find publications in a reading app. For each site you are given its name, the shelf it is filed on, a one-line description when there is one, and the search words it already has. Give up to eight MORE search words: what a person would type into a search box when they want a site like this - its subjects, in everyday lowercase words ("courts", "lawyers", "legal careers" for a legal trade site; "electric cars", "ev", "charging" for an EV site). One to three words each. No words that fit every site (news, stories, latest), not the site's name, nothing already listed, no opinions about the site. If you do not know the site and its name and shelf do not tell you, give an empty list - a guess is worse than nothing.`;
const SCHEMA={type:'object',additionalProperties:false,required:['sites'],properties:{sites:{type:'array',items:{type:'object',additionalProperties:false,required:['id','words'],properties:{id:{type:'string'},words:{type:'array',items:{type:'string'}}}}}}};
(async()=>{const out={},by=new Map(list.map(s=>[s.id,s]));let got=0,empty=0;
 for(let i=0;i<list.length;i+=150){const part=list.slice(i,i+150).map(({id,name,shelf,has,about})=>({id,name,shelf,...(about?{about}:{}),...(has.length?{has}:{})}));
  const r=arg('--reply')?JSON.parse(fs.readFileSync(arg('--reply'),'utf8')):await ask('topics',SYSTEM,SCHEMA,{sites:part});if(!r||!Array.isArray(r.sites))break;
  for(const a of r.sites){const s=by.get(a.id);if(!s)continue;const w=gate(s,a.words);if(w.length){out[s.name]=w;got++}else empty++}
  if(arg('--reply'))break}
 console.log('topics: '+list.length+' sites asked about, '+got+' given search words ('+Object.values(out).reduce((a,w)=>a+w.length,0)+' words), '+empty+' left as they are'+(spent.dollars?'; about $'+spent.dollars.toFixed(2):'')+'.');
 if(arg('--out')&&got)fs.writeFileSync(arg('--out'),JSON.stringify(out,null,0))})();
