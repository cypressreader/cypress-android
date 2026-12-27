/* World Edition, the front of pass 0: pick the day's candidate stories FROM THE FEEDS.
 *
 * Until now the pipeline's candidates were the stories already written into `world-edition.json` - a list a
 * person had chosen by hand. This picks them the way the edition's own method page says they are picked:
 *
 *   "The finished edition will be picked by counting. Headlines about the same event are grouped, and a story
 *    is big when many separate outlets report it. The cover story is the one reported by the most outlets.
 *    Nobody hand-picks it."
 *
 * So: read the feeds, group the headlines, count the outlets behind each group, and fill each section's fixed
 * number of places from its own desk, best first. No model, no judgement about what a story is worth beyond
 * how many newsrooms thought it mattered.
 *
 * IT DOES NOT REIMPLEMENT THE READER. The feeds are parsed by the app's own `parse()` and grouped by the app's
 * own `group()`, inside the running app - the same code, and the same clustering, as The Daily on the phone.
 * The feed addresses come from the app's own catalogue (`CAT`), so there is no second list to keep in step.
 *
 * What comes out is a candidate list, not an edition: every story still has to be read and gated
 * (`gather.js`) before it can be printed, and a story that cannot be read is dropped there.
 *
 *   node scripts/edition/pick.js                      # print what today's edition would be made of
 *   node scripts/edition/pick.js --wide               # also read the swept publishers whose pictures load
 *   node scripts/edition/pick.js --json cand.json     # write the candidates for gather.js
 *   node scripts/edition/pick.js --hours 48           # how far back a story may be (default 36)
 */
const {company}=require('./company');
const fs=require('fs'),path=require('path'),https=require('https'),{openApp}=require('./app');

const arg=n=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:null};
const WIDE=process.argv.includes('--wide');/* read the swept publishers too - see the note in the catalogue read below */
const OUT=arg('--json'),HOURS=Number(arg('--hours')||36);
/* THE REHEARSAL (25 Dec 2026): --keep file.json.gz saves the morning's headlines as read, before anything is picked; --replay file.json.gz
   picks an issue from such a morning again, with the clock set to it and nothing read from the network. tests/edition_rehearsal.js. */
const KEEP=arg('--keep'),REPLAY=arg('--replay'),zlib=require('zlib');
const RP=REPLAY?JSON.parse(zlib.gunzipSync(fs.readFileSync(REPLAY))):null;if(RP){if(arg('--at'))RP.now=Date.parse(arg('--at'));RP.items=RP.items.filter(a=>a.date<=RP.now);const T=RP.now;Date.now=()=>T}
/* A PUBLISHER WHO ASKS TO BE LEFT OUT IS LEFT OUT (David, 8 Dec 2026). cypressreader.com tells publishers to write in;
   their site goes in left-out.json and from the next edition no feed of theirs is read and no story of theirs is
   printed, as the lead or as one of the other outlets beside it. */
const LEFT=(()=>{try{return JSON.parse(fs.readFileSync(__dirname+'/left-out.json','utf8')).sites||[]}catch(e){return[]}})();
const LEFT_H=LEFT.map(x=>String(x.host||'').toLowerCase().replace(/^www\./,'')).filter(Boolean),LEFT_N=new Set(LEFT.map(x=>String(x.name||'').toLowerCase()).filter(Boolean));
const leftOut=(u,o)=>{if(o&&LEFT_N.has(String(o).toLowerCase()))return true;let h='';try{h=new URL(u).hostname.toLowerCase().replace(/^www\./,'')}catch(e){return false}return LEFT_H.some(x=>h===x||h.endsWith('.'+x))};

/* THE DESK. Ten sections, fixed order, fixed number of places (the method page: "each with a fixed number of
   places ... A section may run short but never borrows"). Each section lists the outlets whose feeds it reads,
   by the name they carry in the app's catalogue - the addresses stay in the app, which is where they are kept
   up to date. Home is the US desk and World the foreign one, which is the only reason they are split: they
   read the same kind of feed. */
/* THIRTY-THREE STORIES AN EDITION (David, 2026-11-29: 'aim for 33 stories an edition. Spread out however a
   magazine editor would distribute them'). The places below add up to 33 in each edition:
     the news, two thirds of the book - Home 5, World 5 (International: Around the world 7, America 3),
       Business 3, Science & Health 3, Tech 3, Culture 3                                              = 22
     the features - Nature & Environment 2, and one each of Explainer, Food, Life, In pictures,
       Long read, Ideas                                                                               =  8
     the back - From the archive 1, Obituary 1, Back page 1                                           =  3
   Sport and Review are extras: each has one place, used only on a day something qualifies, so an issue can
   reach 35. A place a desk cannot fill goes to a stand-by, then to a section with more to say. */
/* THE DESK. The sections, in the order they are printed, each with its fixed number of places. A desk reads
   whole categories of the app's own catalogue (735 feeds, kept up to date in the app) rather than a list of
   outlet names kept here - that is what "drastically more outlets" means in practice, and it costs nothing:
   feeds are free to read and only the stories that reach the edition are opened.
   A desk may also be a KIND of story rather than a place in the world: `find` matches the headline, and those
   desks read everything, because an obituary or an explainer can come from any newsroom. (David's second
   sheet: good news, explainers, obituaries, criticism and the archive are his yeses that code can find; the
   numbers page, in pictures and the same-story-two-ways need the model pass and are not here yet.) */
/* The kinds a news desk refuses. Sport reaches every general feed and reads like news; a fixture list, a
   transfer, a fantasy column or a score is sport wherever it was published. Written once and used by the
   desks that are places rather than kinds. */
/* NOT A STORY, ON ANY DESK (David, 2026-11-27: "that one story isn't even a story. How did that get passed
   out reviewer?"). The honest answer was that nothing reviews the TEXT - the eye that looks at an edition
   looks only at pictures. The desks test which KIND of story a headline is, never whether it is one.
   These are the shapes that are published on a news feed and are not news: a post talking to the readers, a
   list of discount codes, a weekly links roundup, a giveaway, a horoscope. They are refused everywhere,
   before any desk sees them, because none of them belongs in any section. Kept narrow on purpose: every
   pattern here is a shape of PUBLISHING, not a subject, so it cannot silently drop a real story about sales,
   gifts or newsletters. */
const NOT_A_STORY=/^(how|what|where|when|who)\s+(was|were|is|are|did|do)\s+your\b|^(open thread|weekend (reading|links|open))|\b\d{1,2}%\s*off\b|\b(discount|promo|coupon)\s*codes?\b|\bbest deals\b|\bdeals? of the (day|week)\b|\b(gift|shopping)\s+guide\b|\bwhat (we|i)( a|'?)re (reading|buying|loving|watching this week)\b|\blinks? (we|i) love\b|\bgiveaway\b|\bhoroscopes?\b|\bsubscribe to our\b|\bthis week'?s newsletter\b|^(the\s+)?\d{1,3}\s+(best|top|greatest|worst|must-see|must-read|essential)\b|\b(best|top)\s+\d{1,3}\b|\bthings to (buy|watch|stream|do) (this|over)\b|\b(what|where) to (watch|stream|buy)\b|\bto watch over the\b|\b(black friday|cyber monday|prime day)\b|\btested by\b|\bas it happened\b|\blive (updates?|blog|coverage)\b|[–—-]\s*live\s*$|\bearnings call transcript\b|\b(q[1-4]|full[- ]year) \d{4} (results|earnings) call\b/i;
/* PUZZLES, WHICH OUTGREW ONE PATTERN (David, 2026-11-27, finding one on page 7: "I said no puzzles. I also
   mean no stories with puzzle hints. No one wants to read that."). Three facts fight each other here:
   these outlets publish one EVERY DAY, so anything that leaks leaks daily; some puzzle names - connections,
   strands, crossword - are ordinary English; and a real story about a puzzle is a real story.
   So: the distinctive names are refused on sight, the ordinary words only in a puzzle's company, and either
   is spared when the headline is plainly ABOUT the puzzle rather than being one. A regex cannot say "unless
   the headline also contains", which is why this is a function. */
const PUZ_SURE=/\b(wordle|quordle|heardle|nerdle|sudoku|spelling bee|nyt mini|mini crossword)\b/i;
const PUZ_WORD=/\b(connections|strands|crossword)\b/i;
const PUZ_NEAR=/\b(hints?|answers?|clues?|solutions?|puzzle|today'?s|daily|game|nyt)\b|\bnew york times\b|#\s*\d+/i;
const PUZ_REAL=/\b(creator|maker|designer|editor|sold|sells?|sale|acquisition|acquires?|lawsuit|sues?|history|turns \d+|clones?|company|million|revenue)\b/i;
const isPuzzle=t=>{t=String(t||'');
 if(PUZ_REAL.test(t))return false;                       /* a story ABOUT the puzzle is a story */
 if(PUZ_SURE.test(t))return true;                        /* these words are not used for anything else */
 if(PUZ_WORD.test(t)&&PUZ_NEAR.test(t))return true;      /* the ordinary ones need a puzzle beside them */
 return /\b(hints?|clues?) (and|&) answers?\b/i.test(t)} /* the shape itself, whatever the puzzle is called */
/* MORE THINGS THAT ARE NOT STORIES, each one printed in issue No. 4 of 28 November 2026:
   "2026 Full Moon calendar: When to see the Full Moon and phases" (a listing, in Science & Health);
   "Book Review Contest 2026 Winners" (a blog announcing its own contest, LEADING the Review page);
   and the kinds a feed labels itself - Watch:, Listen:, Podcast:, Video:, Photos:, Quiz:.
   The method page promises "no opinion columns", and nothing tested for one: an opinion piece is told by
   where the publisher FILED it, which is in the address, so the address is read too. */
const NOT_A_STORY_2=/^(watch|listen|podcast|video|photos?|in pictures|gallery|quiz|poll|newsletter|live)\b\s*[:|\u2013\u2014-]|\bcalendar\b[^.]{0,40}\bwhen to\b|\bwhen to (see|watch)\b|\bcontest\b[^.]{0,30}\b(winners?|results|finalists)\b|\bwinners? (announced|revealed)\b|\b(letters to the editor|readers'? letters|corrections and clarifications)\b|\bhow to watch\b|\bwhere to (buy|stream|watch)\b|\barchives?\s*$|\bcrossword\b\s*[:\u2013\u2014-]|^new (on|to) (netflix|prime video|hulu|disney|max|apple tv|peacock|paramount)|\b(everything|what'?s) (coming|new|leaving) (to|on)\b|\bto (stream|watch) this (week|weekend|month)\b|\bstocks? to (buy|watch|sell|own)\b|\bbuy and hold\b|\bprice target\b|\bshould you (buy|sell)\b|\blooks unrecognizable\b|\bcause of death revealed\b|^special:|\|\s*(january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}(st|nd|rd|th)?,?\s+20\d\d\s*$|^weekly recap\b|\bweek in (review|numbers)\b/i;
const NOT_A_STORY_PATH=/\/(opinions?|commentisfree|comment|editorials?|op-?eds?|columnists?|columns?|letters|podcasts?|videos?|watch|live|live-news|newsletters?|sponsored|partner-content|advertorial|deals|shopping|coupons?|quiz(zes)?|puzzles?|horoscopes?)\//i;
const notAStory=(t,link)=>NOT_A_STORY.test(String(t||''))||NOT_A_STORY_2.test(String(t||''))||isPuzzle(t)||(!!link&&NOT_A_STORY_PATH.test(String(link)));
/* GOSSIP IS NOT THE FRONT SECTION. On 27 November Home carried "Thom Evans Confirms Nicole Scherzinger
   Split After Seven Years", because Home is filled by how widely a story is reported and six outlets covered
   it. The answer is NOT to refuse celebrity news - it is real, and Culture is where a magazine prints it -
   but to keep it off the front. So this is used by Home, World and Business only.
   Every word here is a tabloid verb or a tabloid noun. "Slams" is deliberately absent: real political
   headlines use it constantly. */
const GOSSIP=/\bclaps? back\b|\bgushe[sd]\b|\bflaunts?\b|\bsteps? out in\b|\bspotted (with|on a date)\b|\bsparks? (romance|dating|engagement|split|pregnancy) rumou?rs\b|\bbaby bump\b|\bred carpet\b|\bco-?parenting\b|\bPDA\b|\bconfirms?\s+(?:\S+\s+){0,3}(split|breakup|romance|divorce|engagement)\b(?!\s+of\b)|\bannounce[sd]?\s+(their|his|her)\s+(split|separation|divorce|engagement)\b|\b(split|together) after \d+ years\b/i;
const SPORTY0=/\b(nfl|nba|mlb|nhl|ncaa|fifa|uefa|premier league|la liga|serie a|f1|formula 1|grand prix|super bowl|world cup|playoffs?|quarterfinals?|semifinals?|touchdown|home run|fantasy football|week \d+|game \d+|\bvs\.?\b|steelers|packers|lakers|yankees|dodgers|man utd|manchester (united|city)|arsenal|liverpool|chelsea|wildcats|australian open|us open|french open|atp|wta|test match|six nations|strikers?|midfielders?|goalkeepers?|wingers?|quarterbacks?|wide receivers?|point guards?|transfer window|signs? a new contract|signs new contract|on loan to|caps for|matchday|kick-?off|full-?time|half-?time|depth charts?|recruiting class|bowl game|mock drafts?)\b/i;
/* "Kraken lean on special teams to beat Oilers" ran in the International edition's WORLD section on 28 Nov.
   The list above knew the leagues and a few clubs and had no hockey in it at all. These are the words of a
   result - the vocabulary a match report cannot avoid - and the North American clubs most often filed by a
   general news feed. */
const SPORTY=new RegExp(SPORTY0.source+'|\\b(special teams|power play|hat[- ]trick|shutout|shootout|overtime (win|loss|thriller)|goalie|goaltender|puck|penalty kill|innings?|wickets?|run chase|pole position|podium|match report|full[- ]time|half[- ]time|extra time|stoppage time|penalty shootout|free kick|red card|buzzer[- ]beater|walk[- ]off|no[- ]hitter|grand slam final|tee time|birdie|bogey|knockout round|group stage|relegat\\w+|kraken|oilers|canucks|flames|maple leafs|canadiens|senators|blue jays|raptors|bruins|rangers|penguins|red wings|blackhawks|avalanche|golden knights|celtics|warriors|knicks|bulls|cowboys|patriots|chiefs|eagles|49ers|red sox|cubs|astros|braves|mets|ufc|wwe|mma|bout|title fight|heavyweight|welterweight|cage fight)\\b','i');
/* WHAT COUNTS AS SPORT IN A MAGAZINE (David, 2026-11-26): "it should only be major events. Someone won the
   world cup, world series, super bowl, Wimbledon etc. A random team winning a random game doesn't matter for
   99% of readers. Now a sport related major story like Kobe Bryant dying or Messi retiring does matter
   because that's a major story affecting all of sports."
   So the Sport desk takes two kinds and nothing else: something was WON - a final, a championship, a medal, a
   record - or a career ended, was banned or was sold for a record. Everything else, which is most of what a
   sports feed publishes, is a result nobody outside the fixture cares about a day later.
   A death goes to the Obituary page instead, which is where a magazine prints one. */
const SPORT_WON=/\b(world cup|super bowl|world series|wimbledon|olympics?|paralympics?|the ashes|tour de france|ryder cup|stanley cup|nba finals|world championships?|world record|gold medal|grand slam|ballon d'or|copa (am[\u00e9e]rica|libertadores)|champions league|europa league|euro 20\d\d)\b/i;
const SPORT_FINAL=/\b(wins?|won|beat|crowned|clinch(es|ed)?|lifts?|claims?|seals?)\b[^.]{0,40}\b(title|final|championship|crown|cup|gold|medal|record)\b|\b(final|semi-?final|championship|title) (win|victory|triumph|decider)\b/i;
const SPORT_CAREER=/\b(retires?|retirement|announces? (his|her|their) retirement|hangs up|sacked as (manager|coach|head coach)|steps down as (manager|coach|captain)|banned for|doping ban|life(time)? ban|hall of fame|record (transfer|signing|deal)|world record)\b/i;
/* and what a sports feed is mostly made of, which a magazine never prints */
const SPORT_NOISE=/\bfantasy\b|start '?em|sit '?em|\bodds\b|\bbetting\b|\bpicks?\b|\brankings?\b|\bpower rankings\b|\binjury report\b|\bweek \d+\b|\bpreview\b|\bhow to watch\b|\bhighlights\b|\brecap\b|\btrade rumou?rs?\b|\bmock draft\b/i;

/* A DEATH IS PRINTED ONCE, ON THE OBITUARY PAGE. On 28 November Home carried "New York State Senate Majority
   Leader Andrea Stewart-Cousins dies at 76" while the Obituary page ran a wrestler, because the Obituary desk
   takes one story and every other desk was free to print the rest. The news desks refuse the shape now, and
   the Obituary page takes two. */
const DEATH=/\b(dies|died|dead) at \d{2,3}\b|\b(dies|died) aged \d{2,3}\b|\bobituary\b|\bhas died\b|\bpasses away\b/i;
const newsNot=new RegExp(SPORTY.source+'|'+GOSSIP.source+'|'+DEATH.source,'i');
/* BUSINESS HAD NO TEST THAT A STORY WAS ABOUT BUSINESS. It took the whole Business and Money categories, so on
   28 November it LED on "Vance and Rubio learn the price of loyalty to Trump" (politics, from Axios Markets'
   feed) and carried "Chinese military tests new Taiwan landing tactics". Same answer as Food and Science: the
   headline has to be about the desk's own subject. */
const MONEY=/\b(markets?|stocks?|share price|shares (fall|fell|rise|rose|jump|slump|drop|surge|soar|slide|tumble|gain|plunge|climb|hit)\w*|shareholders?|earnings|profits?|revenue|sales|banks?|banking|econom(y|ic|ies|ists?)|inflation|interest rates?|recession|gdp|the fed|federal reserve|central bank|tariffs?|trade (deal|war|talks|deficit)|exports?|imports?|jobs report|unemployment|layoffs?|job cuts|hiring|merger|acquisitions?|acquires?|takeover|buyout|ipo|investors?|investment|funding|valuation|oil prices?|crude|opec|compan(y|ies)|corporate|ceo|cfo|startup|retailers?|retail|consumers?|spending|budget|deficit|debt|bonds?|treasur(y|ies)|tax(es)?|workers|strike|unions?|wages?|pay rise|housing market|mortgages?|rents?|crypto|bitcoin|currency|dollar|euro|yen|bankrupt\w*|antitrust|regulators?|supply chain|factory|manufactur\w+|airlines?|automakers?|carmakers?|chipmakers?|insurers?|pension funds?)\b|[$\u00a3\u20ac\u00a5]\s?\d|\b\d[\d.,]*\s?(bn|billion|million|trillion)\b/i;
/* "shares" alone let in "Rumer Willis shares touching moment with dad Bruce", and "million" alone let in "A million
   satellites?" - both on the first live International pick. A share is a business word when it MOVES, and a
   million when it counts money. */
/* WHAT MAKES A STORY AMERICAN. A headline has to name the country, its government, its politics or one of its
   places. Shared by Home (US edition) and America (International). David, 30 Nov 2026: 'Fix the Home section to
   only pick American stories for the US version' - the night before, Home's American newsrooms offered the
   Spanish election and North Korean hackers, the reviewer rightly refused both, and Home went out with ONE
   story. A story ABOUT America that names another country still counts ("Trump urges Putin..."); Home does not
   refuse foreign names, only stories with nothing American in them. Case matters: "US" is the country, "us" is not. */
/* college sport reads like news to the sport filter: 'Auburn beats No. 6 Alabama and potentially knocks the Crimson Tide out of the CFP' reached Home on a trial pick (30 Nov) */
const COLLEGE=/\b(CFP|College Football Playoff|college football|bowl game|Heisman|March Madness|Final Four|NCAA|Crimson Tide|Buckeyes|Longhorns|Seminoles|Sooners|quarterback|touchdowns?|tailback|head coach)\b|\bNo\. \d{1,2} [A-Z]|\b(upsets?|upsetting|knocks? .{0,30} out of)\b/i;
const USA=new RegExp('\\b(U\\.S\\.|US\\b|USA|United States|Americans?\\b|Washington|White House|Congress\\w*|Senat(e|or|ors)|House (Republicans|Democrats|Speaker)|Capitol|Pentagon|Supreme Court justices?|Trump|Biden|Vance|Harris|Republicans?|Democrats?|GOP|governor|federal (judge|court|government|agency|agencies|workers|prosecutors?)|FBI|CIA|ICE\\b|FDA|CDC|EPA|IRS|FAA|NTSB|DOJ|Justice Department|Medicare|Medicaid|Social Security|Wall Street|Chicago|Los Angeles|L\\.A\\.|San Francisco|Houston|Philadelphia|Boston|Atlanta|Detroit|Miami|Seattle|Phoenix|Denver|Dallas|Minneapolis|New Orleans|Brooklyn|Manhattan|Milwaukee|Baltimore|Portland|Las Vegas|San Diego|San Jose|Nashville|Memphis|Pittsburgh|Cleveland|St\\. Louis|Kansas City|Cincinnati|Indianapolis|Sacramento|Oakland|Tampa|Salt Lake City|Honolulu|Anchorage|Albuquerque|Tucson|Raleigh|Omaha|Louisville|AG-elect|attorney general|state (senate|house|legislature)|Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming)\\b');
/* AN EVENT THAT HAPPENED IN AMERICA IS AMERICAN NEWS, WHOEVER REPORTED IT (World Edition No. 18, 12 Dec 2026: the
   Milwaukee mosque shooting, 38 newsrooms, came down a Euronews feed, so Home - American newsrooms only - never saw
   it, World took it, and the editor rightly refused it as the wrong page: the US edition went out without it).
   Two rules. Home and America take a story whose LEAD outlet is foreign when an American newsroom also told it, and
   print that newsroom's copy (`ourLead`). And the US edition's World page refuses a headline set in an American
   city or state (`USPLACE`) - only places: "Trump urges Putin..." is still world news. Georgia and Washington are
   left out on purpose (a country; the government). */
const USPLACE=new RegExp('\\b(Chicago|Los Angeles|San Francisco|Houston|Philadelphia|Boston|Atlanta|Detroit|Miami|Seattle|Phoenix|Denver|Dallas|Minneapolis|New Orleans|Brooklyn|Manhattan|'+'Milwaukee|Baltimore|Portland|Las Vegas|San Diego|San Jose|Nashville|Memphis|Pittsburgh|Cleveland|St\\. Louis|Kansas City|Cincinnati|Indianapolis|Sacramento|Oakland|Tampa|Salt Lake City|Honolulu|Anchorage|Albuquerque|Tucson|Raleigh|Omaha|Louisville'+'|Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|West Virginia|Wisconsin|Wyoming)\\b');
const DESK=[
 /* HOME IS HOME. It read the whole News and Politics categories - 110 outlets, most of them not American -
    with the named list merely added on top. On 28 November the US edition's Home section led on a Canadian
    court ruling and five of its seven stories came from the BBC, The Guardian, the Times of India, The Japan
    Times and The Hindu. It reads the named American newsrooms and nothing else now. A short Home on a quiet
    day hands its places on, which is the trade David has already chosen for every other desk. */
 /* `count` is read for the COUNTING and never printed from: how widely a story is reported is what ranks it
    and chooses the cover, and that needs every newsroom, not only the ones this desk prints. Dropping the
    categories without it cut the lead from 12 newsrooms to 4 on a live run. */
 {name:'Home',find:USA,not:new RegExp(newsNot.source+'|'+COLLEGE.source,'i'),n:5,home:1,us:1,count:['News','Politics'],
  outlets:['NPR','PBS NewsHour','NBC News','CBS News','AP News','Axios','The Hill','CNN','Fox News','Semafor','ProPublica','NPR Politics','The Hill Politics','Roll Call','Politico','The Intercept','ABC News Politics']},
 /* BBC News and Global News are DOMESTIC feeds - Britain's and Canada's - and filed a body found in a wood, a
    local sentencing and an ice hockey result under World on 28 November. The world feeds stay. */
 {name:'World',not:newsNot,n:5,abroad:1,
  outlets:['BBC World','The Guardian World','Al Jazeera','Deutsche Welle','Reuters','The Guardian','Foreign Policy','Foreign Affairs','BBC Politics','France 24','The Japan Times','CNA','Africanews','MercoPress','Euronews']},
 {name:'Business',find:MONEY,not:newsNot,n:3,cats:['Business','Money']},
/* SCIENCE & HEALTH WAS THREE-QUARTERS TECHNOLOGY on 27 November - Nvidia chips in a Shanghai data centre,
   smartphone shipments, a Razer audio driver - because its feeds overlap Tech's and nothing asked what the
   story was ABOUT. Enumerating technology to refuse is the losing end of that argument: a chip can be a real
   science story. So it works the way Food now works and asks for its own subject. A science story that uses
   none of these words is refused and its place goes to a section that has more to say, which is the trade
   David asked for. */
 {name:'Science & Health',n:3,cats:['Science','Health','Space','Environment'],
  find:/\b(stud(y|ies)|research(ers)?|scientists?|trial|clinical|patients?|doctors?|disease|cancer|virus|vaccine|infection|outbreak|diagnos(is|ed)|symptoms?|therapy|treatment|drug|brain|genes?|genetic|dna|species|fossil|evolution|climate|emissions?|warming|glacier|wildlife|ecosystem|telescope|astronomers?|galaxy|orbit|spacecraft|asteroid|mars|moon|nasa|quantum|physicists?|chemistry|antibiotic|microb|neurons?|immune|surgery|mental health|nutrition|sleep|exercise)\b/i},
 {name:'Tech',n:3,cats:['Tech','Mobile','AI & Security','Developers']},
 {name:'Culture',not:new RegExp(SPORTY.source+'|'+DEATH.source,'i'),n:3,cats:['Culture','Entertainment','Design','Music','Film & TV','Books']},
 {name:'Review',n:1,cats:['Books','Film & TV','Music','Design','Culture'],
  find:/\breview\b|\bverdict\b|\breviewed\b|\u2605/i,
  /* a review is of ONE thing: a contest, a round-up or a "best of" is a list with the word review in it */
  not:/\bcontest\b|\bwinners?\b|\bround-?up\b|\bbest (books|films|albums|shows|games) of\b|\byear in review\b|\bweek in review\b|\breview of the (year|week)\b/i},
 {name:'Explainer',n:1,any:1,
  /* "how to" is OUT: it let in "How to Avoid the December Burnout Trap" and "Screwed up at work? Here's how to
     learn from your mistake" on a live run. An explainer says how something WORKS, not how the reader should live. */
  find:/\bexplainer\b|\bexplained\b|what to know|\bwhy (is|are|do|does|did|has|have)\b|\bhow (does|do|did)\b|\bwhat (is|are|does) (a|an|the)\b/i,
  not:new RegExp(SPORTY.source+'|\\b(burnout|self-care|your (life|career|energy|money|relationship)|at work\\?|tips|hacks?|ways to)\\b','i')},
 /* SPORT IS FOR THE BIG MOMENTS ONLY (David, 2026-11-29: 'Keep sports but only for big moments'). One place,
    and the headline has to name one of the events the whole world watches AND say that it was decided - a
    final, a win, a record. A university cup final (the Vanier Cup led Sport that morning) is a result, not a
    big moment. On most days the page is not printed, and its place goes to a section with more to say. */
 {name:'Sport',n:1,cats:['Sports'],
  find:new RegExp('^(?=.*(?:'+SPORT_WON.source+'))(?=.*\\b(wins?|won|beats?|final|champions?|crowned|title|gold|record|lifts?|clinch(es|ed)?)\\b)','i'),
  /* a death is an obituary, not a result, so it is left for that page */
  /* and a piece ABOUT a retirement - a reaction, a rumour, a question - is not a career ending: "Kevin Durant
     Reacts to ... Making NBA History Retirement Question" reached Sport on 26 November */
  not:new RegExp(SPORT_NOISE.source+'|\\b(spot|qualif\\w+|berth|draw|squad|roster|bid|hosts?|tickets?)\\b|\\b(dies|died|dead at)\\b|\\b(reacts?|rumou?rs?|speculation|question|talks about|hints?)\\b|^(can|will|could|should|who|what|why|how)\\b[^?]*\\?|\\?\\s*$|\\bupsetting\\b|\\bahead of\\b','i')},
/* THE FOOD DESK HAD NO TEST THAT A HEADLINE WAS ABOUT FOOD (David, 2026-11-27, from the phone: "that one
   story isn't even a story"). It took the whole Lifestyle category - 82 outlets - and printed whatever came
   first. On the 27th that was a Ladbible piece about the last episode of Chicken Shop Date, which reached a
   food section because its feed is filed under Lifestyle, and a Cup of Jo post asking readers how their
   Thanksgiving went, ending in a numbered list of discount codes. Neither is a story and nothing was
   checking. Lifestyle stays as the pool, because that is where food writing lives, but a headline now has to
   be ABOUT food or drink to be printed as food. The desk running short on a thin day is the correct
   outcome - the method page already tells a reader a quiet section means a quiet day. */
 /* FOOD READS FOOD. With the 82 Lifestyle outlets in the pool a live pick filled the section with a cocktail
    night listing, a rapper called Stove God Cooks, and Guy Fieri's haircut. */
 {name:'Food',n:1,cats:['Food'],
  find:/\b(recipes?|cook(s|ed|ing|book)?|bake[drs]?|baking|roast(ed|ing)?|grill(ed|ing)?|chefs?|restaurants?|diner|menus?|dish(es)?|meals?|dinner|lunch|breakfast|brunch|supper|foods?|eat(s|en|ing)?|flavou?rs?|ingredients?|pantry|wines?|beers?|cocktails?|whisk(e)?y|coffee|teas?|bread|pasta|pizza|cheese|dessert|cakes?|sauces?|spice[sd]?|michelin|tast(e|es|ing)|feast|butcher|bakery|farmers'? market|grocer(y|ies)|dining|appetite|leftovers?)\b/i,
  /* A KITCHEN IS A ROOM. Both of the Food section's stories on 28 November were interior design - "Cher's
     Anti-Minimalist Kitchen is a Lesson in Pairing Textured Wood, Stone, and Antiques" and "Instead of
     Replacing My Dark Wood Kitchen Cabinets..." - let in by the word `kitchen`. It is out of the list above,
     and the vocabulary of decorating is refused. */
  not:new RegExp(SPORTY.source+'|\\b(cabinets?|countertops?|backsplash|decor|d\u00e9cor|interiors?|interior design|minimalis[mt]|maximalis[mt]|paint colou?rs?|furniture|renovat\\w+|remodel\\w*|makeover|home tour|house tour|wallpaper|flooring|appliances?|air fryer deals?|album|mixtape|rapper|hairstyle|red carpet|boyfriend|girlfriend|dating)\\b|'+GOSSIP.source,'i')},
 /* THIS PAGE HAS BEEN EMPTY IN EVERY EDITION, BY CONSTRUCTION. It read the eleven History outlets and then
    ALSO required the headline to say "on this day", "years ago", "in 18xx", "history of"... Run against the
    real feeds on 28 November, every fresh headline failed it: "Medieval Chain Mail Armour Discovered in
    15th-Century Shipwreck", "What happened to King Harold's children after the battle of Hastings?", "The
    crime-solving surgeon who inspired Sherlock Holmes". A history outlet's story IS the archive page; the
    extra test only ever removed them. */
 /* FOUR FEATURE PAGES (David, 2026-11-29, choosing what the magazine was missing: 'add in pictures, life,
    ideas, nature & environment'). Each is a KIND of story, tested on the headline like Food is, because a
    category alone prints whatever its feeds posted first. Nature chooses before Science & Health (`first`)
    so the natural world has its own page instead of the leftovers; In pictures reads every newsroom, since
    a photo essay can come from any of them. */
 {name:'Nature & Environment',n:2,first:1,slow:1,cats:['Environment','Science'],outlets:['Audubon','Smithsonian','Atlas Obscura','Outside'],
  find:/\b(wildlife|species|forests?|rainforests?|oceans?|seas?|rivers?|reefs?|coral|birds?|whales?|sharks?|wolves|bears?|elephants?|insects?|bees|butterfl(y|ies)|conservation|habitats?|rewilding|national parks?|nature reserve|drought|floods?|wildfires?|glaciers?|ice sheets?|arctic|antarctic|biodiversity|extinct(ion)?|endangered|ecosystems?|wetlands?|pollution|plastics?|climate|landscapes?|mountains?|volcano(es)?)\b/i,
  not:new RegExp(SPORTY.source+'|'+DEATH.source+'|\\b(deals?|gift guide|hotels?|resorts?|flights?|airlines?|cruise|itinerary|gear|collection|launch(es|ed)?|jackets?|boots|best \\d+|\\d+ (best|ways|tips|things))\\b','i')},
 /* LIFE READS NAMED OUTLETS, NOT THE LIFESTYLE CATEGORY: a trial pick from the whole category printed a career
    fair, a '9 stories' list, a hip-hop rumour and a prayer. Food learned the same thing on 27 November. */
 {name:'Life',n:1,slow:1,outlets:['The Guardian Lifestyle','Life Kit','Life Kit (NPR)','Greater Good Magazine','Fatherly','Outside','Tricycle','Mindful','The Art of Manliness','The Conversation Health','NPR Health','Cup of Jo'],
  not:new RegExp(SPORTY.source+'|'+DEATH.source+'|^\\d+\\b|\\b(deals?|sale|gift guide|gifts?|shop(ping)?|buy|discount|coupon|horoscopes?|zodiac|best \\d+|\\d+ (best|ways|tips|things|signs|reasons|stories)|tips|hacks?|recipes?|celebrit(y|ies)|red carpet|outfits?|royal|rumou?rs?|prayer|quiz|giveaway|podcast|episode)\\b','i')},
 {name:'In pictures',n:1,any:1,first:1,
  find:/\bin pictures\b|\bin photos\b|\bin photographs\b|\bphoto essay\b|\b(pictures|photos|photographs|images) of the (day|week|month|year)\b|\bthe (day|week|year) in (pictures|photos)\b|\bphotographer of the year\b|\bthrough the lens\b|^photos:|\bphoto gallery\b/i,
  not:new RegExp(SPORTY.source+'|\\b(red carpet|outfits?|celebrit(y|ies)|royal|fans react)\\b','i')},
 {name:'From the archive',not:newsNot,n:1,slow:1,cats:['History']},
 /* two places, so a public figure is not lost behind whoever the most fan sites wrote about; and "dead at 25
    Elm Street" is an address, not an age - the number must not be followed by a capitalised word */
 {name:'Obituary',n:1,any:1,first:1,
  find:/\b(dies|died|dead) at \d{2,3}\b(?!\s+[A-Z])|\b(dies|died) aged \d{2,3}\b|\bobituary\b|\b(19|20)\d\d\s*[\u2013\u2014-]\s*20\d\d\b/i,
  not:/\b(found dead|shot dead|stabbed|crash|fire|collapse|accident|police|suspect|arrest\w*|charged)\b/i},
 {name:'Long read',not:SPORTY,n:1,slow:1,month:1,/* a month to look back over: too few long pieces come in a week (25 Dec 2026) */cats:['Knowledge'],
  outlets:['Longreads','Aeon','Knowable Magazine','Wait But Why','Farnam Street','Quanta Magazine','Granta','JSTOR Daily','Nautilus','The Atlantic']},
 /* IDEAS: an essay or an argument about how things are - shorter than a Long read, which chooses first from the same shelf */
 {name:'Ideas',n:1,slow:1,outlets:['Aeon','Big Think','Farnam Street','Wait But Why','Ness Labs','Mark Manson','James Clear','Cal Newport','Undark Magazine','Nautilus','JSTOR Daily','Knowable Magazine','Quanta Magazine','Psyche'],
  not:new RegExp(SPORTY.source+'|^\\d+\\b|\\b(podcast|episode|newsletter|quiz|book club|webinar)\\b','i')},
 /* a headline that hides its own subject is a tease, and this magazine prints none (STYLEBOOK 2.4) */
 {name:'Back page',n:1,cats:['Good news'],outlets:['Atlas Obscura','Smithsonian','Mongabay','Reasons to Be Cheerful'],
  not:new RegExp(newsNot.source+"|\\b(doing something|the answer (was|is|will)|can['’]t (unsee|unhear|stop)|you won['’]t believe|what happened next|here['’]s (why|what)|this (one|simple|is why|is what)|for the best reason|had no idea|didn['’]t expect|reason will|blew (up|my)|wait (for|until))\\b",'i')},
];

/* TWO EDITIONS, AND THE SECOND IS ITS OWN MAGAZINE AT THE FRONT (David, 2026-11-28: "Make the International
   edition its own magazine").
   It used to be the US desk with Home swapped for "Around the world" - and World left in beside it, so it had
   two world desks drawn from nearly the same outlets and American news everywhere else. Measured on issue
   No. 4: 38 of its 43 stories were the US edition's, eleven of thirteen sections identical, and its World
   page carried "Sales for Biden memoir fall far short". A reader in London or Singapore could tell in three
   pages that it was the American magazine with one page renamed.
   WHAT DIFFERS, and only this:
     THE FRONT is built from newsrooms outside the United States. There is no separate World page - for this
       reader the world IS the news.
     AMERICA is a section of its own, three places, from American newsrooms: the honest mirror of the US
       edition's World page, and where a big American story goes without running the whole issue.
     BUSINESS reads the business desks outside the US first.
   WHAT IS SHARED, on purpose: Science & Health, Tech, Culture, Review, Explainer, Sport, Food, the archive,
   the obituary, the long read and the back page. A Mars rover or a good long read is the same for everyone;
   two editions of one magazine SHOULD overlap there.
   A story is spent within an edition, not across them, so both may carry the same one. */
const ABROAD=['BBC World','The Guardian World','Al Jazeera','Deutsche Welle','Reuters','France 24','The Japan Times','Euronews',
 'South China Morning Post','Times of India','The Hindu','Hindustan Times','NDTV','Dawn','The Irish Times','RT\u00c9 News','ABC News Australia',
 'Sydney Morning Herald','The Guardian Australia','RNZ','NZ Herald','Stuff NZ','CBC News','The Globe and Mail','Straits Times','Channel News Asia',
 'NHK World','The Diplomat','Le Monde in English','Der Spiegel International','Politico Europe','The Independent','Sky News','The Economist',
 'Kyiv Independent','Middle East Eye','The Jerusalem Post','BBC Europe','BBC Asia','BBC Africa','BBC Middle East','BBC Latin America',
 'The Guardian','BBC Politics','Foreign Policy','Foreign Affairs'];
const AMERICAN=['NPR','NPR National','NPR Politics','PBS NewsHour','NBC News','CBS News','AP News','Associated Press','Axios','The Hill','The Hill Politics',
 'Politico','Roll Call','ProPublica','Semafor','BBC US & Canada','The Guardian US'];
const INTL=[
 {name:'Around the world',not:newsNot,n:7,outlets:ABROAD},
 /* what is happening IN America - so a US newsroom's report on Taiwan or Gaza is not it. The words are the
    country's own: its government, its states, its courts, its money. */
 {name:'America',n:3,us:1,outlets:AMERICAN,
  find:USA,
  /* "Canada's Supreme Court..." matched on the words Supreme Court, and a Los Angeles high-school final ran as
     American news. Another country named in the headline, or a school result, is not America. */
  not:new RegExp(newsNot.source+'|'+COLLEGE.source+'|\\b(Canada|Canadian|Quebec|Mexico|Britain|UK|China|Russia|Israel|Gaza|Ukraine|Taiwan|India|Europe\\w*|Costa Rica|Afghan\\w*|French|Germany?)\\b|\\b(Division (I|II|III|IV|V)|City Section|high school|prep (football|basketball))\\b','i')},
 {name:'Business',find:MONEY,not:newsNot,n:3,
  outlets:['The Guardian Business','BBC Business','Reuters','The Economist','City A.M.','BusinessWorld Online','The Hindu BusinessLine','Business Today','Forbes India','CNBC','Fortune','FlightGlobal']},
 ...DESK.filter(d=>!['Home','World','Business'].includes(d.name))];
const BACKHALF=new Set(['Review','Explainer','In pictures','Obituary','Back page']);
/* AMERICA'S HOME NEWS STAYS ON AMERICA'S PAGES (David's pick, 25 Dec 2026). A story about America alone (no other country in the headline): at most one in
   Around the world, first only when it is the most reported story of the day; in the International edition's Explainer, Obituary, Long read and Life it waits
   until another good one has been looked for (`last`: the second pass). No third story about one country while another country's waits. In Business, a
   headline built on one country's initials waits the same way. */
const LANDS={America:USA,Britain:/\b(UK|Britain|British|England|Scotland|Wales|London)\b/,China:/\b(China|Chinese|Beijing)\b/,Russia:/\b(Russian?s?|Moscow|Putin|Kremlin)\b/,Ukraine:/\b(Ukrain\w+|Kyiv|Zelensk\w+)\b/,Israel:/\b(Israelis?|Israel|Netanyahu|Gaza|West Bank|Palestin\w+|Hamas)\b/,Iran:/\b(Iran\w*|Tehran)\b/,India:/\b(India|Indian|Delhi|Mumbai|Modi)\b/,Japan:/\b(Japan\w*|Tokyo)\b/,Korea:/\b(Korean?|Seoul|Pyongyang)\b/,France:/\b(France|French|Paris|Macron)\b/,Germany:/\b(German\w*|Berlin)\b/,Australia:/\b(Australian?s?|Sydney|Melbourne)\b/,Canada:/\b(Canad\w+|Ottawa|Toronto)\b/,Mexico:/\b(Mexic\w+)\b/,
 else:/\b(Europe\w*|EU|Taiwan\w*|Pakistan\w*|Afghan\w*|Syria\w*|Leban\w*|Yemen\w*|Iraq\w*|Turk(?:ey|ish)|Egypt\w*|Saudi|Africa\w*|Nigeria\w*|Kenya\w*|Sudan\w*|Congo\w*|Ethiopia\w*|Brazil\w*|Argentin\w*|Venezuel\w*|Colombia\w*|Cuba\w*|Greenland|Denmark|Danish|Poland|Polish|Spain|Spanish|Ital(?:y|ian\w*)|Ireland|Irish|Netherlands|Dutch|Belgi\w+|Swed\w+|Norw\w+|Finland|Finnish|Greece|Greek|Hungar\w+|Romania\w*|Serbia\w*|Philippin\w*|Vietnam\w*|Thai\w*|Indonesia\w*|Malaysia\w*|Singapore|Myanmar|Bangladesh\w*|Sri Lanka\w*|Nepal\w*|New Zealand|Peru\w*|Chile\w*|Haiti\w*|Vatican|Pope|NATO|UN|United Nations)\b/};
const landsOf=t=>Object.keys(LANDS).filter(k=>LANDS[k].test(t||'')),homeUS=t=>{const l=landsOf(t);return l.length===1&&l[0]==='America'};
const INITIALS=/\b(?!(?:US|USA|UK|EU|UN|UAE|AI|CEOs?|CFO|IPOs?|GDP|OPEC|IMF|ECB|WTO|NATO|IBM|BMW|EVs?|SUVs?|TV|IT|HSBC|UBS|BP|TSMC|LG|ESG|ETFs?|OECD|BRICS|LNG|PCs?|CNBC|BBC)\b)[A-Z]{3,6}\b/;
const PASS=(d,g,mine,id,top,last)=>{if(id!=='int')return false;const t=g.title||'',T=x=>x.title||x.t||'';
 if(d.name==='Around the world'){if(homeUS(t)&&(mine.some(x=>homeUS(T(x)))||!mine.length&&g.link!==(top||{}).link))return true;
  if(!last){const l=landsOf(t).filter(k=>k!=='else')[0];if(l&&mine.filter(x=>landsOf(T(x))[0]===l).length>=2)return true}return false}
 if(last)return false;
 if(/^(Explainer|Obituary|Long read|Life)$/.test(d.name))return homeUS(t);
 return d.name==='Business'&&INITIALS.test(t)};
const EDITIONS=[
 {id:'us',name:'US Edition',regions:['US'],fallback:true,desk:DESK},
 {id:'int',name:'International Edition',
  regions:['GB','IE','AU','NZ','CA','ZA','IN','SG','DE','FR','NL','BE','SE','NO','DK','FI','ES','IT','PT','PL','JP','KR','BR','MX','AR','CL','AE','NG','KE','PH'],
  desk:INTL},
];

/* One feed, fetched through the open browser rather than by hand in Node. Reason, measured: a request with our
   own user agent was refused by 19 of 73 outlets (BBC, NPR, The Guardian, Ars Technica, Wired and more all
   answered 403); the browser's own request carries the headers a feed reader is expected to send and they
   answer it. Playwright follows the redirects and the timeout for us, so this is also less code. */
const one=async(ctx,url,headers)=>{
 try{const r=await ctx.request.get(url,{timeout:25000,maxRedirects:4,headers});
  if(!r.ok())return{err:'HTTP '+r.status()};
  const b=await r.body();if(b.length>4e6)return{err:'too big'};
  const xml=b.toString('utf8');
  return /<(rss|feed|rdf:RDF)[\s>]/i.test(xml.slice(0,2000))?{xml}:{err:'not a feed'};
 }catch(e){return{err:String(e&&e.message||e).split('\n')[0].slice(0,60)}}
};
/* THE RELAY. A third of the desks' feeds refuse a request from a data centre outright - BBC, The Guardian, Ars
   Technica, Wired, ESPN all answer 403 however politely we ask, and that is what left World with one story and
   Science & Health with none. The app has had the answer to this all along: when a site's own feed is no good
   it reads that site through Google News instead (`gnewsFor`), which is how CNN and Reuters are already in the
   catalogue. Google answers a data centre perfectly happily. Tried only when the direct request fails.
   What it costs: a Google News item carries no picture and its link points at Google, so a story that reaches
   the edition this way has its real address looked up afterwards (`resolve` below) and its picture comes from
   the article itself. The reading service was tried first and is not usable: r.jina.ai now answers 401 without
   a paid key. */
const gnews=(site)=>'https://news.google.com/rss/search?q='+encodeURIComponent('site:'+site+' when:2d')+'&hl=en-US&gl=US&ceid=US:en';
const get=async(ctx,url,site)=>{
 const d=await one(ctx,url);
 if(d.xml)return d;
 if(!site)return d;
 const r=await one(ctx,gnews(site));
 return r.xml?{xml:r.xml,via:site}:{err:d.err+' (and through Google News: '+r.err+')'};
};
/* A Google News link is a redirect. Only the stories that actually made the edition are looked up - a page
   visit each, about a second and a half - and one that does not land on the outlet's own site is dropped,
   because the search can answer with another publisher's version of the story. */
async function resolve(tab,app,g){
 if(RP)return true;
 if(!/news\.google\.com/.test(g.link))return true;
 try{
  await tab.goto(g.link,{waitUntil:'domcontentloaded',timeout:20000});
  await tab.waitForTimeout(1200);
  const u=tab.url();
  if(/news\.google\.com/.test(u))return false;
  if(!await app.evaluate(([h,s])=>onSite(h,s),[new URL(u).hostname,g.site||'']))return false;
  g.link=u;return true;
 }catch(e){return false}
}

/* Google News hands back "Headline - BBC", and a relayed story would otherwise print Google's addition as if
   the publisher had written it. The edition prints the publisher's own words, so the masthead it appended is
   taken off again - only when it is the trailing one, and only when it names the outlet the story came from. */
const ownWords=(t,outlet)=>{
 t=String(t||'').trim();
 const o=String(outlet||'').trim().toLowerCase();
 if(!o)return t;
 const same=x=>{x=x.trim().toLowerCase().replace(/^the\s+/,'');const b=o.replace(/^the\s+/,'');
  return !!x&&x.length<=24&&(x===b||b.startsWith(x)||x.startsWith(b))};
 /* only the trailing one, only when it names the outlet the story came from, and at most a couple of times
    (Google sometimes appends it twice) */
 for(let i=0;i<3;i++){
  const m=/^(.*\S)\s[-\u2013\u2014]\s([^-\u2013\u2014]{1,24})$/.exec(t);
  if(!m||!same(m[2]))break;
  t=m[1].trim();
 }
 return t;
};
const pool=async(list,n,fn)=>{const out=[];let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<list.length){const k=i++;out[k]=await fn(list[k])}}));return out};

(async()=>{
 const app=await openApp();
 const page=app.page;

 /* the app's own catalogue is the list of feeds: name -> address */
 /* the app's own catalogue, by category and by outlet name */
 const cat=await page.evaluate(wide=>{const m={},byCat={};
  for(const c of CAT){byCat[c.n]=c.f.map(f=>f[0]);for(const f of c.f)m[f[0]]=f[1]}
  /* --wide: also read MJ's swept publishers (CATW in the app), and only the ones whose PICTURES were verified
     to load. Two reasons, both about the edition's own weaknesses: more outlets make the counting that decides
     the front page better, and a page goes bare when no photograph passes, so an outlet whose pictures work is
     worth more to this pipeline than one whose pictures do not. They are search-only in the app and stay out of
     the browsable catalogue; this reads the list directly rather than putting them in CAT. */
  if(wide&&typeof CATW==='string')for(const l of CATW.split('\n')){const p=l.split('|');
   if(p.length<4||p[3]!=='1'||m[p[0]])continue;
   m[p[0]]=p[1];(byCat[p[2]]=byCat[p[2]]||[]).push(p[0])}
  return{m,byCat}},WIDE);
 const inCat=n=>cat.byCat[n]||[];
 /* every outlet any desk reads: the categories it takes whole, plus the ones it names */
 const DESKS=EDITIONS.flatMap(e=>e.desk);
 /* NOT NEWSROOMS. Hacker News is a list of other people's links (its "story" on 28 November was a Substack
    post printed under the Hacker News name); DEV Community is a blogging platform (a post ABOUT a blog post
    led Tech, and the two of them counted as separate newsrooms reporting it); Seeking Alpha publishes
    contributors' notes ("U.S. Government Interest Payments On Debt, Interest Rates, Tax Receipts..."). */
 const NOT_NEWSROOMS=new Set(['Hacker News','DEV Community','Seeking Alpha','Lobsters','Product Hunt','Reddit','Medium',
  /* stock-tip mills: "The Best Natural Gas Stocks to Buy and Hold Through 2040" led a live Business pick */
  'The Motley Fool','Motley Fool','Insider Monkey','Insider Monkey','Zacks','Benzinga','InvestorPlace','24/7 Wall St.']);
 const want=[...new Set(DESKS.flatMap(d=>[...(d.cats||[]).flatMap(inCat),...(d.count||[]).flatMap(inCat),...(d.outlets||[])]))].filter(o=>!NOT_NEWSROOMS.has(o));
 const missing=[...new Set(DESKS.flatMap(d=>d.outlets||[]))].filter(o=>!cat.m[o]);
 if(missing.length)console.log('named but not in the app catalogue, skipped: '+missing.join(', '));
 /* a desk that matches a kind of story rather than a place reads everything the others read */
 const everyone=want.slice();
 for(const d of DESKS)if(d.any)d.outlets=everyone;
 const gone=want.filter(o=>cat.m[o]&&leftOut(cat.m[o],o));if(gone.length)console.log('left out at their request: '+gone.join(', '));
 const feeds=want.filter(o=>cat.m[o]&&!gone.includes(o)).map((o,i)=>({id:'e'+i,url:cat.m[o],title:o,outlet:o}));
 /* which outlets each desk may take from, worked out once */
 for(const d of DESKS)d.from=new Set(d.any?everyone:[...(d.cats||[]).flatMap(inCat),...(d.outlets||[])]);
 /* the site behind each feed, worked out by the app's own siteOf, so the relay asks Google News for the right
    publisher and the answer can be checked against it */
 const sites=await page.evaluate(us=>us.map(u=>siteOf({url:u})),feeds.map(f=>f.url));
 feeds.forEach((f,i)=>f.site=sites[i]);

 if(RP)await page.evaluate(T=>{Date.now=()=>T},RP.now);else process.stdout.write('reading '+feeds.length+' feeds ');
 if(RP){feeds.length=0;feeds.push(...RP.feeds)}
 const got=RP?[]:await pool(feeds,12,async f=>{const r=await get(app.ctx,f.url,f.site);process.stdout.write(r.xml?(r.via?'r':'.'):'x');return{f,...r}});
 process.stdout.write('\n');
 const ok=got.filter(g=>g.xml),bad=got.filter(g=>!g.xml);

 /* parse and group in the page, with the app's own code. One story reported by several outlets comes back as one
    group whose `more` names the others, which is exactly the count the edition prints. */
 /* Parse in batches and keep the result in the page. Handing 597 feeds' XML across in one call killed the
    browser outright - hundreds of megabytes of strings in one argument - and the only thing that has to cross
    is the finished list of groups. Each batch is parsed, filtered and thrown away; what is kept is the small
    part of every story the edition needs. */
 await page.evaluate(()=>{window.__we=[]});
 const BATCH=20,LONG=new Set(DESKS.filter(d=>d.month).flatMap(d=>[...d.from]));
 for(let i=0;i<ok.length;i+=BATCH){
  const part=ok.slice(i,i+BATCH).map(g=>({f:{id:g.f.id,url:g.f.url,title:g.f.title,month:LONG.has(g.f.outlet)},xml:g.xml}));
  await page.evaluate(({part,hours})=>{
   const cut=Date.now()-Math.max(hours,168)*36e5;/* a week is read; each desk then applies its own window (see `slow`) */
   /* the app's own filters, so the edition refuses what the lists already refuse: a shopping deal, a promo for
      the publisher's own newsletter, a feed's non-story pages. A magazine prints none of them, whatever the
      reader's Hide deals switch happens to say, so dealItem is asked directly rather than through dealHide.
      Three more the app lets through, each caught by eye in the 26 November edition: a price cut filed as news,
      a paid Dezeen Showroom listing, a newsletter round-up - and a headline carrying a bare web address, which
      is the publisher's own furniture and breaks mid-word when printed word for word. */
   const notNews=a=>/(^|\s)(https?:\/\/|www\.)|\b[a-z0-9-]+\.(com|org|net|co\.uk|io)\b/i.test(a.title||'')
     ||/\b(is|now|are)\s+down to\s*[$\u00a3\u20ac]|best price|deal of the day|\bsave [$\u00a3\u20ac]\d/i.test(a.title||'')
     ||/dezeen\.com\/[^?#]*showroom/i.test(a.link||'')
     ||/^the download[:\u2014-]/i.test((a.title||'').trim())
     /* a publisher's daily round-up under its own name ("9to5Mac Daily: November 26") is a programme, not a
        story, and so is a fan-opinion listicle */
     ||/\bdaily:\s|\b(round-?up|newsletter|digest):/i.test(a.title||'')
     ||/\b(fans|viewers|critics) are wrong\b|\byou('re| are) (doing|using) .* wrong\b/i.test(a.title||'')
     /* "EarthCARE ATLAS" reached Science & Health from ESA's feed and was set across the page as a headline.
        Two words naming a thing is a caption or a file name, not a headline; a magazine headline says
        something, and three words is the lowest that can. */
     ||String(a.title||'').trim().split(/\s+/).length<3
     ||/how to watch|where to watch|\bsaved stories\b|\blatest (news|stories)\b|^(news|home|articles)$/i.test(a.title||'');
   for(const g of part){
    let r=null;try{r=parse(g.xml,{id:g.f.id,url:g.f.url,title:g.f.title})}catch(e){continue}
    for(const a of (r&&r.list)||[]){
     if(!a.date||a.date<(g.f.month?Date.now()-720*36e5:cut))continue;
     if(junkItem(a)||dealItem(a)||promoItem(a)||notNews(a))continue;
     /* only what the edition needs from a story, so a day's worth fits in the page */
     window.__we.push({feedId:a.feedId,title:a.title,link:a.link,date:a.date,img:a.img||'',summary:a.summary||'',author:a.by||a.author||''});
    }
   }
  },{part,hours:HOURS});
  for(const g of ok.slice(i,i+BATCH))g.xml='';/* and let Node drop it too */
 }
 if(KEEP)fs.writeFileSync(KEEP,zlib.gzipSync(JSON.stringify({now:Date.now(),feeds,items:await page.evaluate(()=>window.__we.map(a=>({...a,summary:String(a.summary).slice(0,300)})))}),{level:9}));
 if(RP)await page.evaluate(l=>{window.__we=l},RP.items);
 const groups=await page.evaluate(()=>{
  /* each story's own feed summary, by address: group() keeps only the headline of the outlets it folds in, and the
     editing desk (desk.js) writes its one line from what SEVERAL outlets said, so their summaries travel too */
  const S={};for(const a of window.__we)if(a.link&&a.summary)S[a.link]=String(a.summary).replace(/\s+/g,' ').trim().slice(0,300);
  /* THE WRITER'S NAME (David, 9 Dec 2026: 'We need to make sure we give both the site and the author credit'): the feed's author, by address, so it survives group() too */
  const W={};for(const a of window.__we)if(a.link&&a.author)W[a.link]=String(a.author).replace(/\s+/g,' ').trim().slice(0,80);
  const g=group(window.__we);window.__we=[];
  /* THE ADDRESS LOSES ITS TRACKING. A feed stamps its links so the publisher can tell a reader came from the
     feed (`?at_medium=RSS&at_campaign=rss`, `?source=feed_all_articles`, `utm_*`). The magazine promises no
     tracking and was printing those in every "open the original" link. */
  const cleanLink=u=>{try{const x=new URL(u);for(const k of [...x.searchParams.keys()])if(/^(utm_|at_|ns_|mc_|fb|gclid|cmpid|ref$|ref_|source$|src$|smid|partner|ito|cid$|xtor)/i.test(k))x.searchParams.delete(k);return x.href}catch(e){return u}};
  return g.map(x=>({title:x.title,link:cleanLink(x.link),feedId:x.feedId,date:x.date,img:x.img||'',
   summary:x.summary||'',by:W[x.link]||'',more:(x.more||[]).map(m=>({f:m.f,l:m.l,t:m.t,img:m.img||'',s:S[m.l]||'',w:W[m.l]||''}))}));
 });

 /* and a left-out site's story reached through another feed: dropped as one of the others, and as the lead the next outlet takes its place */
 if(LEFT.length)for(let i=groups.length-1;i>=0;i--){const g=groups[i];g.more=g.more.filter(m=>!leftOut(m.l));
  if(leftOut(g.link)){const m=g.more.shift();if(!m){groups.splice(i,1);continue}Object.assign(g,{title:m.t,link:m.l,feedId:m.f,img:m.img,summary:m.s,by:m.w||''})}}
 const outletOf={},siteFor={};for(const f of feeds){outletOf[f.id]=f.outlet;siteFor[f.id]=f.site}
 for(const g of groups)g.site=siteFor[g.feedId]||'';
 /* WHOSE PHOTOGRAPHS USUALLY CLEAR (expert review x15): clear.js keeps a running tally per outlet. When another
    outlet on the same desk carried the same story with a picture, and that outlet's pictures clear clearly more
    often (a quarter more, each seen at least four times), its copy is printed: the same story, a likelier photograph. */
 let PT={};if(!RP)try{PT=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../.github/edition/photo-tally.json'),'utf8'))}catch(e){}
 const rate=o=>{const t=PT[o];return t&&t[0]>=4?t[1]/t[0]:null};
 const asLead=(g,m)=>({...g,title:m.t,link:m.l,feedId:m.f,img:m.img||'',summary:m.s||'',by:m.w||'',outlet:outletOf[m.f],site:siteFor[m.f]||'',
   more:[{f:g.feedId,l:g.link,t:g.title,img:g.img||'',s:g.summary||'',w:g.by||''},...g.more.filter(x=>x!==m)]});
 const likelier=(d,g)=>{const r=rate(g.outlet);if(r===null)return g;let best=null,br=r+.25;
  for(const m of g.more){const o=outletOf[m.f];if(!m.l||!m.img||!o||o===g.outlet||!d.from.has(o))continue;const x=rate(o);if(x!==null&&x>=br){best=m;br=x}}
  return best?asLead(g,best):g};
 /* an American desk and a story led by a foreign newsroom: the same story as an American newsroom told it, or null (USPLACE above) */
 const ourLead=(d,g)=>{if(d.from.has(g.outlet))return likelier(d,g);if(!d.us)return null;const m=g.more.find(x=>x.l&&d.from.has(outletOf[x.f]));if(!m)return null;return likelier(d,asLead(g,m))};
 /* HOW MANY SEPARATE NEWSROOMS REPORTED IT - which is not the same as how many mastheads carried it.
    Two feeds of one outlet (NPR and NPR Health) are one voice. And a story that arrives under four mastheads
    with the SAME HEADLINE, word for word, is one newsroom's copy syndicated four times: the wire. Counting it
    as four would make the edition's front page a measure of how widely AP sells, not of what mattered, and
    that danger grows with every outlet added. Identical headlines therefore count once. */
 const plain=t=>String(t||'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
 for(const g of groups){
  const voices=new Map(),houses=new Set();/* outlet -> its headline, so one outlet cannot vote twice either; nor can two desks of one company (company.js, 25 Dec 2026) */
  const vote=(o,t)=>{const h=company(o);if(o&&!houses.has(h)){houses.add(h);voices.set(o,plain(t))}};
  vote(outletOf[g.feedId],g.title);
  for(const m of g.more)vote(outletOf[m.f],m.t);
  g.outlets=[...voices.keys()];
  g.wire=new Set([...voices.values()]).size<voices.size;/* at least two told it in the very same words */
  g.n=new Set([...voices.values()]).size;
  g.carried=voices.size;/* how many mastheads, for the report */
  g.outlet=outletOf[g.feedId]||'';
 }
 /* THE RUNNING ORDER. Biggest story first, where "biggest" is how many newsrooms told it - but a day-old
    story is not today's news however many outlets carried it yesterday, so a story loses a point once it is
    over a day old and gains one when it broke in the last six hours. The edition is printed twice a day; this
    is what stops the morning's issue being the evening's again. */
 const HOUR=36e5,now=Date.now();
 /* A FEATURE PAGE READS A WEEK, A NEWS PAGE A DAY AND A HALF. Essays and features are published a few a week,
    so inside 36 hours Ideas found nothing and Long read one story (trial, 29 Nov). A desk marked `slow` takes
    anything from the last seven days - and because that would print the same essay in fourteen issues running,
    the edition file carries `seen`, a short list of what those pages have already printed (compose.js keeps it). */
 const {h:weH,names}=require('./remember'),{SHELVED}=require('./edit-shelf');
 const BACK=new Map();let SEEN=new Set(),SHELF=[];if(!RP)try{const L=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../docs/app/world-edition.json'),'utf8'));SEEN=new Set(L.seen||[]);for(const x of L.back||[])if(now-Date.parse(x.at)<7*24*36e5)BACK.set(x.o,(BACK.get(x.o)||0)+1);SHELF=(L.shelf||[]).filter(x=>x&&x.l&&x.t)}catch(e){}
 /* printed once is printed: the back half never repeats a piece, nor an obituary a person; a news page may return to a story only through a report it has not printed (`fresh`) */
 const once=(d,g)=>SEEN.has(weH(g.link))||d.name==='Obituary'&&names(g.title).some(n=>SEEN.has(n))||d.name==='Back page'&&(BACK.get(g.outlet)||0)>=2;
 const fresh=(d,g)=>{if(!g||!SEEN.has(weH(g.link)))return g;if(d.slow||BACKHALF.has(d.name))return null;const m=g.more.find(x=>x.l&&d.from.has(outletOf[x.f])&&!SEEN.has(weH(x.l)));return m?asLead(g,m):null};
 const stale=(d,g)=>(d.slow||BACKHALF.has(d.name))&&once(d,g)||now-(g.date||now)>(d.slow?(d.month?720:168):HOURS)*HOUR;
 for(const g of groups){
  const age=(now-(g.date||now))/HOUR;
  g.score=g.n+(age<=6?1:0)-(age>24?1:0);
 }
 groups.sort((a,b)=>b.score-a.score||b.n-a.n||b.date-a.date);

 /* Is this story one the edition has already printed? The same event reaches the desk under several mastheads,
    and the grouping above only merges headlines that are close enough: the SpaceX satellite story came through
    as "FCC says SpaceX can deploy..." on AP and "SpaceX gets FCC approval..." on Engadget - two groups, one
    event. So a candidate is grouped WITH the stories already accepted, by the app's own group(), and if it
    vanishes into one of them it is a repeat. One detector, never two of them to keep in step. */
 /* ...AND STILL THE SAME EVENT LED TWO SECTIONS (review of 2026-11-27): "Hackers reportedly breach US Air
    Force's flagship cloud computing platform" opened Home and "Hackers reportedly infiltrated the Air Force's
    cloud systems" opened Tech. The app's group() is built to be careful - it merges headlines that are nearly
    the same sentence - and these are the same event told in different words. So there is a second, blunter
    question asked first, across the WHOLE edition: do the two headlines share most of what they are about?
    Three words of substance in common, and at least half of the shorter headline's, is one event. Two stories
    about the same PERSON share one or two words and pass ("Trump urges Putin..." / "Trump calls GDP figures
    fake"); two tellings of one event share nearly all of them. */
 const EVW=new Set('that this with from have will were been says said after over into about their they them what when where which while would could should than then there these those more most some only just also amid first last year years week weeks today news report reports reportedly according being because before under again still every other'.split(' '));
 const evWords=t=>new Set(String(t||'').toLowerCase().replace(/[‘’']s\b/g,'').replace(/[^a-z0-9\s-]/g,' ').split(/[\s-]+/)
  .filter(w=>w.length>=4&&!EVW.has(w)).map(w=>w.replace(/(ies)$/,'y').replace(/(ed|s)$/,'')));
 const sameEvent=(a,b)=>{const A=evWords(a),B=evWords(b);let n=0;for(const w of A)if(B.has(w))n++;
  return n>=3&&n>=Math.min(A.size,B.size)*.5};
 const isRepeat=(accepted,cand)=>{
  if(accepted.some(x=>sameEvent(x.title,cand.title)))return Promise.resolve(true);
  /* asked of the CANDIDATE - did it land in a group with another story - never by counting groups. group() reads the wording more closely from
     30 stories up (22 Dec 2026), so two stories already accepted could merge on the 30th: the count then said 'repeat' to every candidate that
     followed, and the 24 Dec issue was built from 29 stories instead of 84. Guard: tests/edition_repeat.js */
  return accepted.length?page.evaluate(([a,c])=>group([...a,c]).some(g=>{const l=[g.link,...g.more.map(m=>m.l)];return l.length>1&&l.includes(c.link)}),
   [accepted,{title:cand.title,link:cand.link,feedId:cand.feedId}]):Promise.resolve(false)};

 /* a tab of its own for looking up relayed links: navigating the app's page away would take the app with it */
 const tab=await app.ctx.newPage();
 /* each edition picks from the same groups with its own desk */
 const editions=[];
 for(const E of EDITIONS){
  const used=new Set(),accepted=[],sections=[],spoke=new Map();
  /* WHO CHOOSES FIRST. The desks print in the order they are written, but they do not all choose in that
     order. The Obituary desk goes first, because the day's biggest death belongs on the obituary page: on
     26 November the Home desk took Andy Taylor's death (11 newsrooms) as news and the Obituary page was left
     with a second, smaller death - so the magazine led on one death and ran an obituary of another, which no
     magazine would do. It also quietly fixes a bias in the counting: a well-known person's death is quick to
     write, so every newsroom files one within the hour, and it beats a harder story that fewer could cover. */
  const order=[...E.desk.filter(d=>d.first),...E.desk.filter(d=>!d.first)];
  const got=new Map();
  for(const d of order){
   const mine=[];
   for(let g of groups){
    if(mine.length>=d.n)break;
    if(used.has(g.link)||stale(d,g)||!(g=fresh(d,ourLead(d,g)))||used.has(g.link)||PASS(d,g,mine,E.id,groups[0]))continue;
    /* a desk that is a kind of story only takes a headline that is that kind */
    /* not a story on any desk, whatever the feed called it */
    if(notAStory(g.title,g.link))continue;
    /* a title of one or two words is a feed's placeholder, not a headline: The Atlantic offered the Long
       read desk a story called "television" on 27 November, and it was picked. */
    if((g.title||'').trim().split(/\s+/).length<3)continue;
    /* "- The Atlantic" is three words and was picked for the Long read: what is left once the outlet's own name
       and the punctuation are taken off has to be a headline too */
    {const bare=String(g.title||'').replace(new RegExp(String(g.outlet||'\u0000').replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'ig'),' ').replace(/[^\p{L}\p{N}]+/gu,' ').trim();if(bare.split(' ').filter(Boolean).length<3)continue}
    if(d.find&&!d.find.test(g.title||''))continue;
    /* and a desk that is a place in the world refuses the kinds that are not its business. Section-by-source
       finds what matters and does not know where it belongs: on 26 November it filed a tennis result in
       World, Aaron Rodgers in Culture and an ammunition plant in Business, all because of whose feed they
       came down. A headline that is plainly sport does not belong in a news or culture section. */
    if(d.not&&d.not.test(g.title||''))continue;
    if(d.abroad&&USPLACE.test(g.title||''))continue;/* set in America: Home's, not World's (USPLACE) */
    /* THE HEADLINE THAT IS PRINTED IS HELD TO THE SAME TESTS as the one that was judged. They are not always the
       same words: the tests ran on the group's headline and `ownWords` then prints the chosen outlet's own, with
       its furniture off. "I, dishwasher | November 28th 2026" reached Business on a live pick that way, having
       passed as something else. */
    {const T=ownWords(g.title,g.outlet);if(T!==g.title&&(notAStory(T,g.link)||(T||'').trim().split(/\s+/).length<3||(d.find&&!d.find.test(T))||(d.not&&d.not.test(T))||(d.abroad&&USPLACE.test(T))))continue}
    /* no outlet speaks more than twice in one edition, however loud its feed is */
    if((spoke.get(g.outlet)||0)>=2)continue;
    /* one story per outlet per section: a desk whose other feeds went quiet would otherwise fill its whole
       section from whichever outlet publishes most often. A section that cannot be filled from different
       outlets runs short, which the method page allows and a reader reads as a quiet day. */
    if(mine.some(x=>x.outlet===g.outlet))continue;
    if(await isRepeat(accepted,g))continue;
    /* a story that came through the relay points at Google, not at the publisher: look its real address up
       now, while there is still another candidate to fall back on if it does not resolve */
    if(!await resolve(tab,page,g)){used.add(g.link);continue}
    mine.push(g);accepted.push({title:g.title,link:g.link,feedId:g.feedId});
    spoke.set(g.outlet,(spoke.get(g.outlet)||0)+1);
    /* a group's other outlets are the same story: using one spends them all inside THIS edition */
    used.add(g.link);for(const m of g.more)if(m.l)used.add(m.l);
   }
   got.set(d.name,mine.map(g=>({t:ownWords(g.title,g.outlet),o:g.outlet,l:g.link,n:g.n,
    dek:g.summary||'',img:g.img||'',date:g.date,outlets:g.outlets,...(g.by?{by:g.by}:{}),
    sibs:(g.more||[]).filter(m=>m.l&&!/news\.google\.com/.test(m.l)).map(m=>({o:outletOf[m.f]||'',l:m.l,t:ownWords(m.t||'',outletOf[m.f]||''),img:m.img||'',...(m.s?{d:m.s}:{})})).slice(0,4)})));
  }
  /* A SECTION THAT RUNS SHORT HANDS ITS PLACES TO ONE THAT HAS MORE TO SAY (David, 2026-11-27, told that the
     new refusals would thin some sections: "If a section runs short that's ok just add more to other
     sections"). Every refusal above - not a story, not food, plainly sport - now costs the issue nothing in
     SIZE, only in where the stories sit, which is the right trade: it was never the aim to print less, only
     to stop printing the wrong thing.
     Second pass only, so a desk's own first choices always come before another desk's overflow; +3 at most to
     any one desk, so a single loud section cannot swallow a thin day; and every gate above still applies,
     because a spare place is not a reason to lower the bar. */
  let spare=E.desk.reduce((n,d)=>n+Math.max(0,d.n-(got.get(d.name)||[]).length),0);
  /* the same gates for an overflow place and for a stand-by: up to `max` more for this desk, each marked with `flag` */
  const more=async(d,max,flag)=>{
   const mine=got.get(d.name)||[];let extra=0;
   for(let g of groups){
    if(extra>=max)break;
    if(used.has(g.link)||stale(d,g)||!(g=fresh(d,ourLead(d,g)))||used.has(g.link)||PASS(d,g,mine,E.id,groups[0],1))continue;
    if(notAStory(g.title,g.link))continue;
    if(d.find&&!d.find.test(g.title||''))continue;
    if(d.not&&d.not.test(g.title||''))continue;
    if(d.abroad&&USPLACE.test(g.title||''))continue;/* set in America: Home's, not World's (USPLACE) */
    /* THE HEADLINE THAT IS PRINTED IS HELD TO THE SAME TESTS as the one that was judged. They are not always the
       same words: the tests ran on the group's headline and `ownWords` then prints the chosen outlet's own, with
       its furniture off. "I, dishwasher | November 28th 2026" reached Business on a live pick that way, having
       passed as something else. */
    {const T=ownWords(g.title,g.outlet);if(T!==g.title&&(notAStory(T,g.link)||(T||'').trim().split(/\s+/).length<3||(d.find&&!d.find.test(T))||(d.not&&d.not.test(T))||(d.abroad&&USPLACE.test(T))))continue}
    if((spoke.get(g.outlet)||0)>=2)continue;
    if(mine.some(x=>x.o===g.outlet||x.outlet===g.outlet))continue;
    if(await isRepeat(accepted,g))continue;
    if(!await resolve(tab,page,g)){used.add(g.link);continue}
    accepted.push({title:g.title,link:g.link,feedId:g.feedId});
    spoke.set(g.outlet,(spoke.get(g.outlet)||0)+1);
    used.add(g.link);for(const m of g.more)if(m.l)used.add(m.l);
    mine.push({t:ownWords(g.title,g.outlet),o:g.outlet,l:g.link,n:g.n,
     dek:g.summary||'',img:g.img||'',date:g.date,outlets:g.outlets,...(g.by?{by:g.by}:{}),
     sibs:(g.more||[]).filter(m=>m.l&&!/news\.google\.com/.test(m.l)).map(m=>({o:outletOf[m.f]||'',l:m.l,t:ownWords(m.t||'',outletOf[m.f]||''),img:m.img||'',...(m.s?{d:m.s}:{})})).slice(0,4),...flag});
    extra++;
   }
   got.set(d.name,mine);return extra};
  for(const d of E.desk){if(spare<=0)break;spare-=await more(d,Math.min(3,spare),{})}
  /* STAND-BYS (David, 2026-11-29: 'couldn't we just put another story next to it so we have more stories in
     the magazine?'). A desk offered exactly its places, and then the reading took its toll twice: a story
     that would not open or was too short was dropped when the edition was written, and the editor refused
     more - Business and Tech went out with ONE story of four on 29 November, and a one-story section is a
     page with nothing beside it. Each desk now also offers up to two stand-bys (three made a hundred stories to read once the feature pages were added), marked `spare`. They are
     read like the rest; compose.js prints one only into a place a first choice left empty, and edit.js
     only into a place a refusal opened. LAST PASS, so no stand-by ever takes a story or an outlet's turn
     from any desk's own choice, and every gate still applies - the two-per-outlet promise included. */
  /* RESERVES DEEP ENOUGH TO SURVIVE THE READING (30 Nov 2026). A stand-by is cheap - it is only read, and an
     unused one is never printed - while a desk that runs dry costs a half-empty page. The 30 Nov issue was
     refused 37 stories out of 68 and four sections went out empty, so a desk needs enough reserve to lose
     half its offer and still fill. One per place on the big desks, two elsewhere, which took Home from 8
     candidates to 10 and Review from 3 to 3 (it has only what the feeds carry). */
  /* and the shelf is stocked on purpose (David's pick, 27 Dec 2026): a back page with fewer than three pieces waiting is offered three more, so the
     reviewer reads some it can put by. Once the shelf is full it is back to two */
  const low=d=>SHELVED.has(d.name)&&SHELF.filter(x=>x.sec===d.name).length<3;
  for(const d of E.desk)await more(d,d.n>=5?d.n:Math.max(2,d.n+1)+(low(d)?3:0),{spare:1});
  /* printed in the order they are written, whatever order they chose in */
  for(const d of E.desk)sections.push({name:d.name,places:d.n,...(d.slow?{slow:1}:{}),stories:got.get(d.name)||[]});
  /* THE SHELF (David's pick, 25 Dec 2026: every evening issue has a Long read, a piece From the archive and an Ideas piece). Pieces the
     reviewer read and kept but had no place for wait in the issue file for up to 30 days (edit.js writes `shelf`). The evening issue offers
     two of them on each of those pages as its last stand-bys: opened and read again like the rest, so a page that vanished or a piece that
     went out of date never prints. Mornings may stay short. */
  if(!RP&&+new Date(now).toLocaleString('en-US',{timeZone:'America/New_York',hour:'numeric',hourCycle:'h23'})>=12)for(const sec of sections){
   const have=new Set(sections.flatMap(s=>s.stories.map(x=>x.l)));
   for(const x of SHELF.filter(x=>x.sec===sec.name&&!have.has(x.l)&&!SEEN.has(weH(x.l))).slice(0,2))sec.stories.push({t:x.t,o:x.o,l:x.l,n:1,dek:x.dek||'',img:'',date:Date.parse(x.pd)||0,outlets:[x.o],...(x.by?{by:x.by}:{}),sibs:[],spare:1})}
  editions.push({id:E.id,name:E.name,regions:E.regions,fallback:!!E.fallback,sections});
 }
 /* the US edition is the one printed in the report and the one the old files called "sections" */
 const sections=editions[0].sections;

 const sampled=new Set(ok.map(g=>g.f.outlet)).size;
 const total=sections.reduce((n,s)=>n+s.stories.length,0);
 console.log('\n'+sampled+' outlets answered, '+bad.length+' did not. '+groups.length+' stories after grouping.');
 for(const s of sections){
  console.log('\n'+s.name+'  '+s.stories.length+' of '+s.places);
  for(const st of s.stories)console.log('  '+String(st.n).padStart(2)+' outlet'+(st.n===1?' ':'s')+'  '+st.o.padEnd(18)+'  '+st.t.slice(0,58));
 }
 if(bad.length)console.log('\nno answer: '+bad.map(g=>g.f.outlet+' ('+g.err+')').join(', '));
 /* the lead is simply the most reported story of the day - the method page promises nobody picks it */
 const lead=sections.flatMap((s,si)=>s.stories.map((st,ti)=>({...st,si,ti}))).sort((a,b)=>b.n-a.n||b.date-a.date)[0];
 if(lead)console.log('\nlead by count: '+lead.t.slice(0,70)+'  ('+lead.n+' outlets, '+lead.o+')');
 console.log('\n'+total+' candidate stories. They still have to be read and gated: scripts/edition/gather.js');

 for(const e of editions.slice(1)){
  const n=e.sections.reduce((m,x)=>m+x.stories.length,0);
  console.log('\n'+e.name+': '+n+' stories, '+e.sections.filter(x=>x.stories.length).length+' sections with something in them');
 }
 /* THE REST OF THE DAY, for the editing desk (desk.js): every story two or more newsrooms told, whether or not a
    desk took it. group() only joins headlines that are nearly the same words, so one event can sit here as two
    or three groups; the desk reads this list to find them and add their newsrooms to the story's count. */
 const rest=groups.filter(g=>g.n>=2&&now-(g.date||now)<168*HOUR).sort((a,b)=>b.n-a.n).slice(0,250).map(g=>({t:ownWords(g.title,g.outlet),l:g.link,n:g.n,outlets:g.outlets}));
 if(OUT){fs.writeFileSync(OUT,JSON.stringify({picked:new Date().toISOString(),hours:HOURS,sampled,
   lead:lead?[lead.si,lead.ti]:null,sections,editions,pool:rest},null,1));console.log('written to '+OUT)}
 await app.close();
 process.exit(total<10?2:0);
})();
