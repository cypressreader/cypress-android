/* The last word: the line the edition ends on (David, 2026-11-26: "The last page of the edition should also
 * end with a famous quote. People love quotes.")
 *
 * WHERE IT COMES FROM, in order:
 *   1. Wikiquote's Quote of the Day, when it answers. It is sourced, checkable and changes daily, and it is
 *      asked for at BUILD TIME, never by a phone. Wikiquote rate-limits shared addresses, so this fails often
 *      from a cloud container and may well work from the scheduled run; either way nothing waits on it.
 *   2. The list below otherwise. Only lines whose book, speech or letter is known - which rules out most of
 *      what circulates as a famous quote, because a great deal of it was never said by the person it is hung
 *      on. The source is printed with the name. They are chosen by the date, so both editions of one issue carry the same line and
 *      consecutive issues do not repeat.
 *
 * A quote is never invented, never trimmed to fit, and never printed without the name on it.
 *
 *   node scripts/edition/quote.js                 # show the line this issue would end on
 *   node scripts/edition/quote.js --write         # write it into the edition file
 */
const fs=require('fs'),path=require('path'),https=require('https'),ED=require('./twin');

const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const WRITE=process.argv.includes('--write');
const GIVEN=arg('--edition');
const EDITION=GIVEN||ED.live();

/* Every line has the book, speech or letter it comes from beside it, and that source is printed under the name.
   A line that cannot name one does not go in, however famous: the first list (until 22 Dec 2026) carried a dozen
   nobody has ever traced ("Whatever you are, be a good one", "Tell me and I forget"). Kept deliberately various. */
const LINES=[
 ['Injustice anywhere is a threat to justice everywhere.','Martin Luther King Jr.','Letter from Birmingham Jail, 1963'],
 ['I have no special talent. I am only passionately curious.','Albert Einstein','letter to Carl Seelig, 1952'],
 ['It is not down in any map; true places never are.','Herman Melville','Moby-Dick, 1851'],
 ['We are all in the gutter, but some of us are looking at the stars.','Oscar Wilde','Lady Windermere’s Fan, 1892'],
 ['Isn’t it nice to think that tomorrow is a new day with no mistakes in it yet?','L. M. Montgomery','Anne of Green Gables, 1908'],
 ['Not everything that is faced can be changed, but nothing can be changed until it is faced.','James Baldwin','The New York Times Book Review, 1962'],
 ['A thing of beauty is a joy for ever.','John Keats','Endymion, 1818'],
 ['We are a way for the cosmos to know itself.','Carl Sagan','Cosmos, 1980'],
 ['You must do the thing you think you cannot do.','Eleanor Roosevelt','You Learn by Living, 1960'],
 ['There is no charm equal to tenderness of heart.','Jane Austen','Emma, 1815'],
 ['The past is never dead. It’s not even past.','William Faulkner','Requiem for a Nun, 1951'],
 ['If there is no struggle there is no progress.','Frederick Douglass','speech at Canandaigua, New York, 1857'],
 ['There is no greater agony than bearing an untold story inside you.','Maya Angelou','I Know Why the Caged Bird Sings, 1969'],
 ['To travel hopefully is a better thing than to arrive.','Robert Louis Stevenson','Virginibus Puerisque, 1881'],
 ['A ship in harbor is safe, but that is not what ships are built for.','John A. Shedd','Salt from My Attic, 1928'],
 ['The truth is rarely pure and never simple.','Oscar Wilde','The Importance of Being Earnest, 1895'],
 ['We are what we pretend to be, so we must be careful about what we pretend to be.','Kurt Vonnegut','Mother Night, 1966'],
 ['Nothing great was ever achieved without enthusiasm.','Ralph Waldo Emerson','Circles, 1841'],
 ['Whereof one cannot speak, thereof one must be silent.','Ludwig Wittgenstein','Tractatus Logico-Philosophicus, 1922'],
 ['I am not afraid of storms, for I am learning how to sail my ship.','Louisa May Alcott','Little Women, 1869'],
 ['What do we live for, if it is not to make life less difficult to each other?','George Eliot','Middlemarch, 1872'],
 ['The best way out is always through.','Robert Frost','North of Boston, 1914'],
 ['There is nothing in the world so irresistibly contagious as laughter and good humour.','Charles Dickens','A Christmas Carol, 1843'],
 ['To strive, to seek, to find, and not to yield.','Alfred, Lord Tennyson','Ulysses, 1842'],
 ['If I have seen further it is by standing on the shoulders of giants.','Isaac Newton','letter to Robert Hooke, 1675'],
 ['The arc of the moral universe is long, but it bends toward justice.','Martin Luther King Jr.','Washington National Cathedral, 1968'],
 ['Things do not change; we change.','Henry David Thoreau','Walden, 1854'],
 ['There is grandeur in this view of life.','Charles Darwin','On the Origin of Species, 1859'],
 ['One cannot think well, love well, sleep well, if one has not dined well.','Virginia Woolf','A Room of One’s Own, 1929'],
 ['I am large, I contain multitudes.','Walt Whitman','Song of Myself, 1855'],
 ['The universe is under no obligation to make sense to you.','Neil deGrasse Tyson','Astrophysics for People in a Hurry, 2017'],
 ['It’s no use going back to yesterday, because I was a different person then.','Lewis Carroll','Alice’s Adventures in Wonderland, 1865'],
 ['Reality must take precedence over public relations, for nature cannot be fooled.','Richard Feynman','report on the Challenger accident, 1986'],
 ['I am no bird; and no net ensnares me.','Charlotte Brontë','Jane Eyre, 1847'],
 ['To see what is in front of one’s nose needs a constant struggle.','George Orwell','Tribune, 1946'],
 ['Little strokes fell great oaks.','Benjamin Franklin','Poor Richard’s Almanack, 1750'],
 ['The report of my death was an exaggeration.','Mark Twain','New York Journal, 1897'],
 ['There is nothing either good or bad, but thinking makes it so.','William Shakespeare','Hamlet'],
 ['I do not wish them to have power over men; but over themselves.','Mary Wollstonecraft','A Vindication of the Rights of Woman, 1792'],
 ['The medium is the message.','Marshall McLuhan','Understanding Media, 1964'],
 ['If Winter comes, can Spring be far behind?','Percy Bysshe Shelley','Ode to the West Wind, 1820'],
 ['Those who contemplate the beauty of the earth find reserves of strength that will endure as long as life lasts.','Rachel Carson','The Sense of Wonder, 1965'],
];

const get=url=>new Promise(res=>{
 const r=https.get(url,{timeout:12000,headers:{'accept':'application/json','user-agent':'CyPress edition builder'}},q=>{
  if(q.statusCode!==200){q.resume();return res(null)}
  let b='';q.setEncoding('utf8');q.on('data',c=>b+=c);q.on('end',()=>{try{res(JSON.parse(b))}catch(e){res(null)}});
 });
 r.on('timeout',()=>{r.destroy();res(null)});r.on('error',()=>res(null));
});

/* Wikiquote's page is a table whose first cell is the quote and whose last line names who said it. Both have
   to be found, and the quote has to be short enough to be a last word rather than a passage, or it is left. */
async function wikiquote(){
 const j=await get('https://en.wikiquote.org/w/api.php?action=parse&page=Wikiquote%3AQuote_of_the_day&prop=text&format=json&formatversion=2');
 const html=j&&j.parse&&j.parse.text;if(!html)return null;
 const plain=s=>String(s).replace(/<[^>]+>/g,' ').replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(+n))
   .replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
 const cell=/<td[^>]*>([\s\S]*?)<\/td>/.exec(html);if(!cell)return null;
 const t=plain(cell[1]);
 const m=/^[“"']?(.+?)[”"']?\s*[~—-]{1,2}\s*([A-Z][^,;]{2,40})/.exec(t);
 if(!m)return null;
 const text=m[1].trim(),who=m[2].trim();
 if(text.length<12||text.length>190||!who)return null;
 return{text,who,src:'Wikiquote'};
}

(async()=>{
 const f=JSON.parse(fs.readFileSync(EDITION,'utf8'));
 const date=String(f.date||new Date().toISOString().slice(0,10));
 let q=await wikiquote();
 if(!q){
  const day=Math.floor(Date.parse(date+'T12:00:00Z')/864e5);
  const [text,who,src]=LINES[((day%LINES.length)+LINES.length)%LINES.length];
  q={text,who,src};
 }
 console.log('The last word: “'+q.text+'” — '+q.who+'  ('+q.src+')');
 if(!WRITE){console.log('\nNothing written (no --write).');process.exit(0)}
 f.quote=q;
 ED.write(EDITION,f);/* the pair never parts, and a fixture touches neither live copy: scripts/edition/twin.js */
 console.log('written into the edition.');
})();
