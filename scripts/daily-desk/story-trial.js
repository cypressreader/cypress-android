const fs=require('fs'),S1="if(priFresh(a)){s*=3;why=priWhy(a)}else if(followHit(a))",S2="const edSubj=memoItem(a=>{const f=fof(a);",S3="const edAdm=memoItem(a=>",S0="function dayScore(a,aff,now){";
exports.make=({rules,signals,taught,exact})=>{let code='',mul=[],sub=[],adm='';
if(rules){code+=`
const RXV=/^(watch|live)\\b\\s*(live)?\\s*[:|-]|\\bwatch live\\b/i,RXR=/\\b(celebrit\\w+|stars|people|those) (who|we) (have )?(died|lost)\\b|\\bin memoriam\\b|\\b(photo|picture|image) of the day\\b|\\bon this day\\b|\\bthe \\d+ (best|worst|top)\\b|^(our|the) (best|top|favou?rite|most[- ]read)\\b|\\b(most|best|worst|top) \\S+ .{0,30}\\bof 2026\\b/i,RXB=/\\bbox office\\b/i,RXM=/\\b(military|troops|missiles?|navy|army|pentagon|invasion|war)\\b/i;
const RXD=memoItem(a=>{const W=t=>new Set(sigW(t)),x=W(a.title);if(x.size<3)return false;return DAYPOOL.some(b=>{if(b===a||!(b.date>a.date||b.date===a.date&&b.link<a.link))return false;const y=W(b.title);let n=0;for(const w of x)if(y.has(w))n++;return n/(x.size+y.size-n)>=.6})});`;
 mul.push('if(RXV.test(a.title)||RXR.test(a.title)||RXB.test(a.title))s*=.1;else if(DAYPOOL.length&&RXD(a))s*=.05;else if(edToll(a)===3&&age<36)s*=2.5;');sub.push("if(RXB.test(a.title))return 'cult';if(EDFOR.test(a.title)&&RXM.test(a.title)&&!sportItem(a))return edUS(a)?'us':'world';");adm='RXV.test(a.title)||'}
if(signals){code+=`
const SGP=memoItem(a=>{const L=items[a.feedId]||[],i=L.findIndex(b=>b.link===a.link);return i<0?9:i}),SGC=memoItem(a=>{const s=new Set([a.feedId]);for(const b of DAYPOOL)if(sameEvent(a,b))s.add(b.feedId);return s.size});`;
 mul.push("{const p=SGP(a);s*=p<3?1.7:p<8?1.25:p<15?1:.7;if(DAYPOOL.length)s*=Math.min(3,1+.6*(SGC(a)-1))}")}
if(taught||exact){const F="s*=100*Math.pow(.5,age/24)/Math.max(3,100*Math.pow(.5,age/8));";
 if(taught){const J=fs.readFileSync('../teach/words.json','utf8');code+=`
const WD=${J},WDS=['world','us','biz','tech','sci','health','cult','life','sport'],WDF=t=>{t=t.toLowerCase().replace(/\\u2019/g,"'").split('u.s.').join('usa').split('u.k.').join('uk').split('u.n.').join('un').replace(/'s\\b/g,'');const w=(t.match(/[a-z]+|\\d+/g)||[]).map(x=>/\\d/.test(x)?'#'+x.length:x.replace(/([a-z]{3})(es|s|ed|ing)$/,'$1').replace(/ies$/,'y')),o=new Set(w);w.forEach((x,i)=>i&&o.add(w[i-1]+'_'+x));if(t.includes('?'))o.add('?');return o};
const WDQ=memoItem(a=>{const r=WD.b.map(v=>v/20),q=[...WDF(a.title)].map(f=>WD.t[f]).filter(Boolean),k=1/Math.sqrt(q.length||1);q.forEach(v=>v.forEach((x,i)=>r[i]+=x/20*k));const o=r.slice(0,9).map((v,i)=>[v,i]).sort((x,y)=>y[0]-x[0]);return{w:r[9]*2,soft:r[10],s:o[0][0]-o[1][0]>.35?WDS[o[0][1]]:''}});`}
 else{const m={};const T=fs.readFileSync('../teach/today.tsv','utf8').split('\n').map(l=>l.split('\t'));const M=new Map(fs.readFileSync('../teach/mtoday.tsv','utf8').trim().split('\n').map(l=>l.split('\t')).map(p=>[p[0],p]));for(const t of T){const p=M.get(t[0]);if(p)m[t[2]]={w:+p[2],s:p[1],soft:/roundup|promo|video|service/.test(p[3])?1:0}}code+=`
const WDX=${JSON.stringify(m)},WDQ=a=>WDX[a.title]||{w:2,s:'',soft:0};`}
 mul.push(F+"{const q=WDQ(a);s*=Math.pow(2,Math.max(-3,Math.min(5,q.w-3.5)));if(q.soft>.5)s*=.3}");sub.push("{const q=WDQ(a);if(q.s)return q.s==='world'&&edUS(a)?'us':q.s}");if(exact)adm="WDQ(a).soft&&WDQ(a).w<2||"}
return[[S0,code+'\n'+S0],[S1,mul.join('')+S1],[S2,S2+sub.join('')],...(adm?[[S3,S3+adm]]:[])]};
