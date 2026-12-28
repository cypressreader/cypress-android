import os,sys;ROOT=sys.argv[1]
import re
s=open(ROOT+'/docs/demo.html',encoding='utf8').read()
def r(a,b,n=None):
    global s
    c=s.count(a);assert c>0 and (n is None or c==n),(c,a[:70]);s=s.replace(a,b)
r(' (sample)',"")
s=re.sub(r"<p><em>' \+ NOTE \+ '<\\?/em><\\?/p>",'',s)
s=re.sub(r"<figcaption>' \+ STUDIO \+ '<\\?/figcaption>",'',s)
r("url: artUrl(n), w: 1000, h: 600","url: 'https://art.cypress.film/' + n + '.jpg', w: 1200, h: 720")
r("name: 'Sample Edition'","name: 'US Edition'")
r("issue: 1, sampled","issue: 34, sampled"); r(", sample: true,",",")
# fuller openers: the summary the magazine prints is the start of the made-up story
r("dek: st.s, fmt: 'feature' }","dek: st.s, fmt: 'feature', by: AUTH[st.by % AUTH.length], n: 9 - r[1], sumN: 4, sum: st.body.split(/\\n\\s*\\n/).filter(function (b) { return !/^[!#>-]/.test(b.trim()) })[0].trim().replace(/\\s+/g, ' ').split(/(?<=\\.) /).slice(0, 2).join(' ') }")
for m in re.finditer(r"made-up sample stories, not real news",s):print(s[max(0,m.start()-300):m.end()+80].replace('\n',' '))
clock="""<script>(()=>{const R=Date,P=performance.now.bind(performance),T0=new R(2027,0,9,8,12).getTime()-R.now();let k=1,base=P(),v=base;const vn=()=>{const n=P();v+=(n-base)/k;base=n;return v};const at=R.now()-P();
class D extends R{constructor(...a){a.length?super(...a):super(at+vn()+T0)}static now(){return at+vn()+T0}}window.Date=D;performance.now=vn;window.__k=x=>{vn();k=x};window.__v=vn;
const st=window.setTimeout.bind(window),si=window.setInterval.bind(window),ra=window.requestAnimationFrame.bind(window);window.setTimeout=(f,d,...a)=>st(f,(d||0)*k,...a);window.setInterval=(f,d,...a)=>si(f,(d||0)*k,...a);window.requestAnimationFrame=f=>ra(()=>f(vn()))})()</script>"""
i=s.index('<script');s=s[:i]+clock+s[i:]
s=re.sub(r"content=\"default-src 'none';[^\"]*\"","content=\"\"",s)
open('site/film.html','w',encoding='utf8').write(s)
# draft 2: an invented podcast and an invented video channel beside the four sites (books are added by film.js)
s=open('site/film.html',encoding='utf8').read()
r("['indexedDB', 'caches']","['caches']")
r("var NOW = Date.now();","""var NOW = Date.now();
  var IMG = function (n) { return 'https://art.cypress.film/' + n + '.jpg'; };
  var SHOWS = { slowhour: { n: 'The Slow Hour', a: 10, d: 'Quiet conversations about ordinary things.', e: [['The kettle, and other small ceremonies', 11, '38:20', 'Why we still wait for water to boil.'], ['A letter carrier on her last route', 22, '41:05', 'Thirty-one years, one street at a time.'], ['Listening to the tide come in', 12, '29:40', 'An hour on the harbor wall, mostly quiet.'], ['What the clock tower heard', 16, '33:15', 'A town, a bell and the person who winds it.'], ['One oak, four hundred years', 8, '44:50', 'What a very old tree has seen.'], ['The night baker', 13, '36:10', 'Two in the morning, flour everywhere.']] },
    fieldfilms: { n: 'Field Films', a: 17, d: 'Short films from quiet places.', v: 1, e: [['The last ferry of the season', 17, '', 'On the final crossing of the year, the regulars bring cake. The captain has made this run for twenty-two winters and still slows down where the seals like to sleep.&lt;/p&gt;&lt;p&gt;We rode along from the first bell to the last rope, and let the camera run while the island got smaller behind us.&lt;/p&gt;&lt;p&gt;Nobody said much. That was the best part.'], ['A morning with the harbor seals', 7], ['Night market, before the crowds', 14], ['The valley under one tree', 8], ['First snow on the ridge', 10], ['The road with the palms', 20]] } };
  function showXml(id) { var w = SHOWS[id]; return '<?xml version="1.0"?><rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:yt="http://www.youtube.com/xml/schemas/2015" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"><channel><title>' + w.n + '</title><link>https://' + id + '.demo.invalid/</link><description>' + w.d + '</description><itunes:image href="' + IMG(w.a) + '"/>' + w.e.map(function (e, i) { var l = 'https://' + id + '.demo.invalid/a/' + i; return '<item><title>' + e[0] + '</title><link>' + l + '</link><guid>' + l + '</guid><pubDate>' + new Date(NOW - (i * 1440 + 55) * 60000).toUTCString() + '</pubDate><description>' + (e[3] || w.d) + '</description><media:content url="' + IMG(e[1]) + '" medium="image" type="image/jpeg" width="1600" height="960"/>' + (w.v ? '<yt:videoId>film0000' + (100 + e[1]) + '</yt:videoId>' : '<enclosure url="https://art.cypress.film/ep' + i + '.mp3" type="audio/mpeg" length="1"/><itunes:duration>' + e[2] + '</itunes:duration>') + '</item>' }).join('') + '</channel></rss>'; }""",1)
r("var fi = -1;","if (SHOWS[host]) return new Response(showXml(host), { status: 200, headers: { 'content-type': 'application/rss+xml' } });\n    var fi = -1;",1)
s,k=re.subn(r"(folder: '' \}; \}\)),\n?\s*folders: \[\]",r"\1.concat(/shows/.test(location.hash) ? Object.keys(SHOWS).map(function (k) { return { id: 'x' + k, title: SHOWS[k].n, url: 'https://' + k + '.demo.invalid/feed', folder: '' }; }) : []), folders: []",s);assert k==1
open('site/film.html','w',encoding='utf8').write(s)
