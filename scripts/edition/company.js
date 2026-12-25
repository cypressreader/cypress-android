/* ONE NEWS COMPANY IS ONE VOICE (David picked it on the review page, 25 Dec 2026). "From 36 outlets" counted BBC World and BBC News
   as two, two Guardian desks as two and two NBC stations as two. Shared by pick.js and desk.js: the company behind an outlet's name.
   Only houses whose desks share a newsroom are here; two papers with one owner but their own reporters stay two. */
const low=x=>String(x||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9. ]+/g,' ').replace(/\s+/g,' ').trim().replace(/^the /,'');
const HOUSE=[[/^abc (news )?australia|^abc\.?net\.?au|^australian broadcasting/,'abc australia'],[/^bbc\b/,'bbc'],[/^guardian\b/,'guardian'],[/^(new york times|nyt|nytimes)\b/,'new york times'],[/^(nbc|nbcdfw|msnbc|ms now)/,'nbc'],
 [/^abc ?(news|\d+)?\b/,'abc'],[/^cbs\b/,'cbs'],[/^fox ?(news|business|\d+)\b/,'fox'],[/^cnn\b/,'cnn'],[/^cnbc\b/,'cnbc'],[/^sky (news|sports)\b/,'sky'],[/^axios\b/,'axios'],[/^reuters\b/,'reuters'],[/^(ap|ap news|associated press)$/,'ap'],[/^npr\b/,'npr'],
 [/^(pbs|pbs newshour|pbs news)$/,'pbs'],[/^washington post\b/,'washington post'],[/^(wsj|wall street journal)\b/,'wall street journal'],[/^bloomberg\b/,'bloomberg'],[/^politico\b/,'politico'],[/^al jazeera\b/,'al jazeera'],[/^(dw|deutsche welle)\b/,'dw'],[/^france 24\b/,'france 24'],
 [/^(cbc)\b/,'cbc'],[/^(espn)\b/,'espn'],[/^variety\b/,'variety'],[/^forbes\b/,'forbes'],[/^(los angeles times|la times)\b/,'los angeles times'],[/^independent\b/,'independent'],[/^telegraph\b/,'telegraph'],[/^hindu\b(?! business)/,'hindu'],[/^(times of india|toi)\b/,'times of india']];
const company=o=>{const n=low(o);for(const [re,k] of HOUSE)if(re.test(n))return k;return n};
/* the same headline or the same page is the same report, whoever's name is on it */
const headline=t=>low(t).replace(/[. ]+/g,' ').trim();
const page=l=>String(l||'').replace(/^https?:\/\/(www\.|m\.|amp\.)?/,'').replace(/[?#].*$/,'').replace(/\/+$/,'').toLowerCase();
/* reports, each {o,t,l}: the first of every company, page and headline */
const distinct=rs=>{const c=new Set(),h=new Set(),p=new Set();return rs.filter(r=>{const a=company(r.o),b=headline(r.t),d=page(r.l);if(c.has(a)||(b&&h.has(b))||(d&&p.has(d)))return false;c.add(a);if(b)h.add(b);if(d)p.add(d);return true})};
module.exports={company,distinct};
if(require.main===module){let bad=0;const t=(n,ok)=>{if(!ok){bad++;console.log('FAIL '+n)}};
 t('two desks of one house',company('BBC World')===company('BBC News')&&company('The Guardian US')===company('Guardian World')&&company('NBC Boston')===company('Nbcdfw')&&company('Axios')===company('Axios Markets'));
 t('two houses stay two',company('ABC News')!==company('ABC News Australia')&&company('CNBC')!==company('NBC News')&&company('The Hindu')!==company('The Hindu BusinessLine')&&company('The Hill')!==company('The Hindu')&&company('The Independent')!==company('Straits Times'));
 t('one headline is one report',distinct([{o:'A',t:'Storm hits coast',l:'https://a.example/1'},{o:'B',t:'Storm hits coast!',l:'https://b.example/1'},{o:'C',t:'Coast hit by storm',l:'https://www.a.example/1/?x=1'},{o:'D',t:'Storm',l:'https://d.example'}]).length===2);
 console.log(bad?bad+' FAILED':'company selfcheck ok');process.exit(bad?1:0)}
