/* NASA's own photographs for a space story (25 Dec 2026). When no newsroom's picture can print, a story that names a rover, a
 * craft, a planet or a mission gets NASA's photograph of that very thing, in place of a painting. The library is free to print
 * and answers without a key. Taken only when the photo's own title names the subject; a drawing, a model, a poster, a meeting or
 * a portrait of a person is passed over. The month and year it was taken go into the credit, so an old picture is never
 * passed off as today's. It goes on the contact sheet like any other: nothing prints until the reviewer has cleared it.
 *   node scripts/edition/nasa.js "Curiosity rover sets Martian record"     what it would offer */
const HOST='https://images-api.nasa.gov/search?media_type=image&page_size=60&q=';
/* [what the story says, what to ask for, what the photo's title must say] */
const THINGS=[
 [/\bCuriosity\b/,'Curiosity rover Mars',/curiosity/i],[/\bPerseverance\b/,'Perseverance rover Mars',/perseverance/i],[/\bIngenuity\b/,'Ingenuity helicopter Mars',/ingenuity/i],
 [/\bHubble\b/,'Hubble Space Telescope',/hubble/i],[/\b(James )?Webb\b/,'James Webb Space Telescope',/webb/i],[/\bRoman (Space )?Telescope\b/,'Roman Space Telescope',/roman/i],
 [/\bVoyager [12]?\b/,'Voyager spacecraft',/voyager/i],[/\bEuropa Clipper\b/,'Europa Clipper',/europa clipper/i],[/\bJuno\b/,'Juno Jupiter',/juno|jupiter/i],[/\bNew Horizons\b/,'New Horizons Pluto',/new horizons|pluto/i],
 [/\bCassini\b/,'Cassini Saturn',/cassini|saturn/i],[/\bMars Odyssey\b/,'Mars Odyssey',/odyssey/i],[/\bPsyche\b/,'Psyche spacecraft',/psyche/i],[/\bParker Solar Probe\b/,'Parker Solar Probe',/parker/i],[/\bDragonfly\b/,'Dragonfly Titan',/dragonfly/i],
 [/\bOrion\b/,'Orion spacecraft Artemis',/orion/i],[/\bArtemis\b/,'Artemis',/artemis/i],[/\b(International Space Station|ISS|space station)\b/i,'International Space Station exterior',/space station|\biss\b/i],[/\bspacewalks?\b/i,'spacewalk',/spacewalk/i],
 [/\bsupermoon\b/i,'supermoon',/supermoon/i],[/\b(lunar|solar) eclipse\b/i,'eclipse',/eclipse/i],[/\baurora\b/i,'aurora space station',/aurora/i],
 ...['Jupiter','Saturn','Neptune','Uranus','Pluto','Ceres','Europa','Enceladus','Titan','Venus','Mercury','Mars'].map(n=>[new RegExp('\\b'+n+'\\b'),n,new RegExp('\\b'+n+'\\b','i')])];
const SPACE=/\b(NASA|ESA|spacecraft|space|planets?|orbit\w*|astronom\w*|astronauts?|rovers?|telescopes?|moons?|solar system|asteroids?|comets?|Martian|lunar)\b/i;
const NOT=/\b(artists?'?s?|illustrat\w+|concept\w*|render\w*|animation|diagram|graphic|infographic|logo|poster|patch|model|mock-?up|simulat\w*|test\w*|training|clean ?room|portrait|crew|team|employees?|briefing|conference|meeting|ceremony|visit\w*|students?|speaks?|talks?|tour|event|media|administrator|panel|map|chart|plaque|hardware|assembl\w*|install\w*|transport\w*|launch pad|rollout|visuali[sz]ation|labeled|annotated)\b/i;
const MONTH=['January','February','March','April','May','June','July','August','September','October','November','December'];
const subject=(title,text)=>{const all=title+' '+(text||'');if(!SPACE.test(all))return null;return THINGS.find(t=>t[0].test(title))||null};
async function nasa(title,text){
 const s=subject(title,text);if(!s)return[];
 let d;try{const r=await fetch(HOST+encodeURIComponent(s[1]),{signal:AbortSignal.timeout(15000)});if(!r.ok)return[];d=await r.json()}catch(e){return[]}
 const out=[];for(const it of (d.collection||{}).items||[]){const x=(it.data||[])[0]||{},t=String(x.title||''),dt=new Date(x.date_created||0);
  if(!s[2].test(t)||NOT.test(t)||NOT.test(String(x.description||'').slice(0,220))||!(dt>0))continue;
  const id=encodeURIComponent(x.nasa_id||'');if(!id)continue;const when=MONTH[dt.getUTCMonth()]+' '+dt.getUTCFullYear();
  out.push({src:'https://images-assets.nasa.gov/image/'+id+'/'+id+'~large.jpg',alt:t,cap:t.replace(/\s+/g,' ').slice(0,160)+' ('+when+')',name:'NASA, '+when,at:+dt,nasa:1})}
 return out.sort((a,b)=>b.at-a.at).slice(0,6)}
module.exports={nasa,subject};
if(require.main===module)nasa(process.argv.slice(2).join(' '),'space').then(l=>{console.log(l.length?l.map(x=>x.name+' | '+x.alt+'\n   '+x.src).join('\n'):'nothing to offer')});
