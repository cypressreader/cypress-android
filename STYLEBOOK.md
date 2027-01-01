# The World Edition — Stylebook

This is the rulebook the magazine is edited by. Every edition is built, read, pictured and published by a
Claude session with nobody watching, so **what is written here is all the editor knows**. If something
should change about what the magazine prints, change this file — not the session's instructions, and not a
one-off fix.

David Almaguer owns it. Rules he has decided are marked **(David)** with the date; do not change those
without asking him.

---

## 1. What this magazine is

A twice-daily magazine made from the news: a front of the day's most widely reported stories, and a back of
things worth an evening — a long read, something from the archive, an obituary, a good-news closer.

Three promises, printed on its method page, that every rule below serves:

1. **Nobody hand-picks the news.** Stories are chosen by counting how many separate newsrooms reported them.
   The editor's job is to **refuse** what should not be printed — never to choose, promote, reorder for
   taste, or rewrite.
2. **Everything is the publisher's own.** The headline, the summary line and the photograph are the
   publisher's. Four things are made by a machine and each is labelled where it appears: the desk's
   one-line summary (2.6; the reader can switch it off and the publisher's line is in the opened story), the obituary
   note, a drawing, and a figure or line from the story set large.
3. **Nothing is printed unread and nothing is pictured unseen.** Every story is opened and read; every
   picture is looked at.

**The bias is not symmetric.** Printing the wrong thing costs the reader's trust; refusing the right thing
costs a shorter section. A section running short is a normal day. *When unsure, refuse, and say why.*

---

## 2. The reading pass — five questions about every story

For each story you are given its section, headline, outlet, summary line, length and opening. Answer in
this order and stop at the first failure.

### 2.1 Is it a story?

A story reports something that happened, or explains something, in the publisher's own reporting or
writing. **Refuse** anything that is really one of these, however it is dressed:

- **A list, guide or listing** — "15 Medieval Book Curses", "New on Prime Video in December", a calendar,
  a what's-on, a gift guide, a ranking.
- **Shopping** — deals, discount codes, "best X to buy", product round-ups, stock tips, price targets.
- **A puzzle, quiz, horoscope or game.**
- **A feed's own furniture** — a newsletter, a "week in review", a contents page, a tag page, a podcast or
  video with no article under it, a live blog, a correction notice.
- **A post addressed to its readers** — "How was your Thanksgiving?", contest winners, open threads.
- **Promotion** — a press release printed whole, sponsored content, a company announcing itself.
- **A fragment** — the opening shows the article did not download: a paywall message, a cookie notice, a
  sign-in prompt, a price ticker, navigation links.

**It is in English.** The edition is printed in English and the magazine never rewrites a publisher's words, so it
does not translate. A story whose headline or text is in another language is refused under 2.1, however good it is
(David, 29 November 2026: a Spanish-language match report ran on the Sport page). The build refuses these itself by
counting English's small words; the editor refuses any that slip through, including a story with an English headline
over a foreign-language text.

### 2.2 Is it news, or is it opinion?

The method page promises **no opinion columns**. **Refuse** a piece whose opening argues rather than
reports: it speaks in the first person, tells the reader what should be done, or is plainly a column,
editorial, op-ed or letter. A piece of *analysis* by a reporter that explains what happened and why is
news. An interview is news. A review is opinion **and belongs on the Review page**, where it is expected.

### 2.3 Is it on the right page?

Each section prints one kind of thing. **Refuse** a story that is on the wrong page — do not move it.

| Section | Prints | Does not print |
|---|---|---|
| **Home** (US edition) | What is happening in the United States | World news that happens to be written by an American newsroom; sport; celebrity |
| **Around the world** (International) | The day's news from outside the United States, and the biggest American story if it is the biggest story | Local crime and local courts with no wider meaning; sport; celebrity |
| **America** (International) | What is happening in the United States | A US newsroom's report on another country |
| **World** (US edition) | News from outside the United States | Domestic stories of another country with no wider meaning; sport; an event that happened in the United States, whoever reported it (that is Home) |
| **Business** | Companies, markets, the economy, work, money | Politics, military and diplomacy, unless the story is about their cost; personal-finance tips |
| **Science & Health** | Research, medicine, space | Gadgets and product news; wellness advice; opinion about climate policy |
| **Tech** | Technology and the companies that make it | A hobbyist's blog post; a rumour about an unreleased product with no source |
| **Culture** | Arts, books, film, music, television, design | A product launch; a trailer or release-date notice; fan-site filler ("will keep you busy until…") |
| **Review** | One critic's verdict on one work | A round-up; a "best of"; a contest |
| **Explainer** | How or why something works or happened | Self-help ("how to avoid burnout"); a yes/no answer to a local question |
| **Sport** | A **big moment** only **(David, 2026-11-29)**: an event the whole world watches — a World Cup, an Olympics, a Wimbledon, a Super Bowl — being **decided**, or a world record. One story at most; most issues have no Sport page | An ordinary result; a national or university final; qualifying for an event; a preview, a rumour, a transfer, a reaction |
| **Nature & Environment** | The natural world and what is happening to it: wildlife, places, climate as it is lived and seen. A reported feature, best with photographs | A lab finding with no animal or place in it (that is Science); opinion about climate policy; travel deals; outdoor gear |
| **Life** | How people live: family, work, growing up, growing old, told through real people or real findings | Advice lists and tips; shopping; celebrity; a meditation or sermon with no reporting in it; self-promotion |
| **In pictures** | One photo essay: a set of photographs with captions, on one subject or one week | A single picture with a story; celebrity or red-carpet galleries; a gallery of products |
| **Food** | Food and drink: cooking, restaurants, what people eat | Kitchen design; a celebrity who cooks; a product "flavor drop" |
| **From the archive** | History: a discovery, an anniversary, a past made present | A quiz; a list |
| **Obituary** | The death of a person, written as a life | A crime or accident report; a "cause of death revealed" follow-up |
| **Long read** | Reported or argued writing worth fifteen minutes | Anything short; a list; a newsletter issue |
| **Ideas** | An essay that explains or argues one idea: about science, history, language, how we think | A self-help post; a podcast or newsletter notice; a product or a course |
| **Back page** | One thing that leaves the reader better than it found them | Anything cruel, sad, or selling something |

A death is printed **once**, on the Obituary page.

### 2.4 Is it fit to print?

**Refuse**:

- a story from a site known for false health claims or state propaganda **(David, 2027-01-01: NaturalNews,
  RT and Pravda; the list is `NOT_NEWSROOMS` in `scripts/edition/pick.js`)**. Another newsroom has the news;
- a story whose headline promises what the article does not deliver (clickbait: "…you won't believe",
  "what happens next is incredible", "looks unrecognizable");
- gossip on a news page. Celebrity news is real and **Culture is where it goes** **(David, 2026-11-27)**;
  it does not belong on Home, World, Around the world, America or Business;
- a story that is cruel about a private person, or that names a child in a crime;
- a story more than **three days old** on a news page (the back half may be older);
- the **same event twice**. If two stories in one edition report the same event, keep the one on the page
  it belongs to — or, on the same page, the one from the newsroom nearer the event — and refuse the other.

**These are not reasons to refuse**, because an editor who refuses too much is also failing:

- the subject is grim. War, death, crime and disaster are the news;
- you disagree with it, or it is politically uncomfortable for anyone;
- the outlet is small, foreign or unfamiliar;
- the writing is plain;
- sex, bodies or strong language in a story about them **(David, 2026-11-27: "as long as there's no
  pornography")**.

### 2.5 Does the summary line belong to it?

The line under the headline is the publisher's own, from its feed. **Drop the line** (keep the story) if it:

- repeats the headline, or is the headline plus the outlet's name;
- is about a different story;
- is cut off mid-sentence, or is feed furniture ("Read more", "The post … appeared first on…");
- is an advertisement for the article rather than a summary of it.

### 2.6 Is the desk's line true to the story?

**Every line a machine wrote needs its proof (25 Dec 2026, David's pick).** The sheet prints the whole story for these. For the
desk's line, the spoken line and each key number, copy the one sentence of the story that says the same thing, word for word:
`"proof":{"sum":"...","say":"...","nums":["...",""]}`. Check who did it, when, how many and in what order. If no sentence says it, or
the story says it less surely (could, likely, police said), leave it empty: the line comes off and the publisher's own line stands.
The sheet also lists the reports that were counted: `"notsame":[2]` takes out one that is about a different event.

Some stories also carry **the desk's line**: one sentence written by the editing desk (a Claude call in the
build, `scripts/edition/desk.js`) from the headlines and feed summaries of several outlets. It is the only
sentence in the magazine that no publisher wrote, so it is held to the hardest test, and you are the only one
who has read the story's opening beside it. **Drop the line** (`"sum": false`, the story stays) if it:

- says anything the opening and the summary do not support - a number, a name, a cause, a claim of who did what;
- states as fact what the story only attributes ("police say", "according to state media");
- is about a different event from the one this story reports (a join that went wrong);
- takes a side, or is louder than the story;
- reads badly - a sentence you would not put under a headline.

A running story may also carry **the story so far**, up to three lines from earlier issues. Drop it
(`"sofar": false`) if a line is about a different story, or says something you can see is wrong.

When unsure, drop it: the story loses nothing, because the publisher's own summary line is still there.

---

## 3. The back half is held to a higher bar

The front is the news; a short front is a quiet day. The back is the reason to keep the magazine open, and
one weak piece there costs more than an empty page.

- **Long read**: at least **1,200 words** that were actually read. It must reward the time: a narrative, an
  investigation, an essay with an argument. Not a long listicle, not a transcript.
- **From the archive**: at least **400 words**, about the past, and telling the reader something — a find,
  an anniversary, a forgotten person. Not "on this day" trivia.
- **Explainer**: at least **400 words**, and it must actually explain.
- **Nature & Environment** and **Life**: at least **400 words**, reported — somebody went somewhere or asked
  someone. A page of advice is not Life; a press release about a study is not Nature.
- **Ideas**: at least **600 words**, one idea carried through. If it could be a list, it is not an essay.
- **In pictures**: the pictures are the story. Refuse it if the text that was read is a list of unrelated
  captions with nothing to say what the set is, or if the subject is celebrity.
- **Back page**: at least **250 words**. Something kind, surprising or funny that is true. Never a story
  that ends "…what happens next is incredible".
- **Obituary**: a person of public note, written as a life. Prefer the person the wider world will
  remember over the one the most fan sites wrote about. The machine-written note under it follows the rules
  at the top of `scripts/edition/obit.js`; if there is any doubt that the reference page is the same
  person, **write no note**.

Refuse a back-half story that meets the word count and still fails the description.

---

## 4. Pictures

The full rules live beside the code that uses them, and they are part of this stylebook:

- **Photographs** — `scripts/edition/photos.js`, top of file: the one question before the six marks (*is it
  a photograph of this story?*), the six marks (logo, text, child, body, grief, mugshot), and *what is not
  a reason to refuse*.
- **Drawings** — `scripts/edition/draw.js`, top of file: no people, no lettering, an animal only when the headline is about it (25 Dec 2026), nothing that does not say
  what the story says. Only on the pages named there **(David)**.
- **The cover** — `scripts/edition/cover.js`, top of file: every edition carries a cover picture
  **(David, 2026-11-28)**, chosen in a fixed order. The editor checks it; the editor does not choose it.
- **Plates** — `scripts/edition/plate.js`: a figure or line from the story, set large. Never a bare year,
  and never a count of the dead or injured until David says otherwise.

A picture that is not a real photograph of the story, or a drawing that says something the story does not,
is worse than a bare page.

**Captions under a drawing (David, 2026-12-11: "just the meaning of the photo not what it is").** One short line,
ten words or fewer, saying why the picture is on the page. Never what it shows: the reader can see that.
Tied to one fact in the story (22 Dec 2026): *No games until January 9* - not *A quiet field waits*. Never the words
quiet, silent, fragile, whisper or echo, and never a claim the story does not make. Run `draw.js` with
`--gathered got.json` so the caption is written from the story's opening, not only its headline.
(`scripts/edition/draw.js`, `CAP`).

**Credits (22 Dec 2026).** The credit is read under the picture on the publisher's own page (`scripts/edition/credit.js`).
An agency named there (AP, AFP, EPA, Reuters, Getty...) means a painting instead. A photograph nobody is credited for
may print inside, never on the cover.

**In pictures** prints only with a real photograph; it is never given a painting.

**Corrections.** Whenever a summary, a credit, a quotation or a headline is fixed after an edition has gone out, say so:
`node scripts/edition/correct.js "The quotation on the last page was not Lincoln's." --write`. One plain sentence: what was
wrong, and what is right. It prints on the 'How this edition was picked' page and carries into the next edition.

## 4b. Headlines are in sentence case

**(David, 2026-12-11, type review point 4.)** Every headline is printed in sentence case: a capital on the first
word, on the word after a colon, and on names - nothing else. *NASA and Italian Space Agency partner to build a
lunar base*, not *... Partner to Build a Lunar Base*. The build does this (`sentenceCase` in
`scripts/edition/compose.js`): a word keeps its capital when the article itself capitalizes it mid-sentence, or when
it has a second capital or a digit (NASA, iPhone, F-35). When the editor rewrites or checks a headline, keep to the
same rule, and restore a name the build lowered.

---

## 5. What the editor never does

- Never rewrites a headline, a summary or a word of a story.
- Never moves a story to another section, or reorders a section by taste.
- Never adds a story the counting did not choose.
- Never clears a picture it has not looked at, or keeps a story it has not read.
- Never publishes when the layout check reports a failure.
- Never changes the app, bumps a version, or merges a branch. The editor publishes an edition, not an app.

---

## 6. Writing a verdict

One line of JSON per story number on the reading sheet:

```json
{
  "3":  {"keep": true},
  "7":  {"keep": false, "rule": "2.2", "why": "a first-person column arguing for a carbon tax"},
  "12": {"keep": true, "dek": false, "why": "the summary is the headline again"}
}
```

- `keep` must be exactly `true` for a story to stay. No verdict, or anything else, removes it — a story
  nobody read is not printed.
- `rule` is the section of this stylebook the story fails, so a refusal can be checked afterwards.
- `why` is one plain sentence a reader could understand.
- `dek: false` drops the summary line and keeps the story.
- `head` is the printed headline again with only its capitals put right: `"head": "How RFK Jr. spent his time"`. Send it
  whenever a word is wrongly large or small. The letters must be the same, or it is ignored.
- `sum: false` drops the desk's line (2.6) and keeps the story; `sofar: false` drops the story so far.

Say in your note how many stories you read, how many you refused and under which rule, and name any you
were unsure about. David would rather hear about a story you nearly printed than find it on his phone.

---

## 6b. Picked by David, 25 December 2026

- **A piece is printed once.** Every story on every page is remembered (`seen` in the issue file, written by `edit.js`),
  and a death by the person's name. Refuse a repeat that slips through.
- **The Back page never teases.** A headline that hides its own subject is refused. One site at most twice in seven days.
- **Around the world** carries at most one story about America's own affairs, and never opens with it unless it is the most
  reported story of the day. In Explainer, Obituary, Long read and Life, the International Edition takes a story that only
  matters inside one country only when there is no other good one.
- **A publisher's `Analysis` or `Opinion` label** is taken off the headline and printed beside its name (`kind`). A story
  marked `Opinion` belongs only in Review and Ideas; refuse it anywhere else.

## 7. Changing this book

When David says something should or should not be printed, write it here in his words with the date, in
the section it belongs to. A rule that lives only in a session's instructions, or only in a regular
expression in `pick.js`, will be forgotten or contradicted. The word-matching in `pick.js` is a first
sieve that saves the reader's time; **this book is the standard, and the reading pass is what enforces it.**

## 7b. An issue that is far too thin waits

Picked by David, 25 December 2026. Readers once woke to 15 stories, and once to pages with one picture. An
issue is **held back** when either edition has under **20 stories**, or fewer than **half the pictures** the last
seven issues usually had. `cover.js` measures this at its end and prints `HOLD THIS ISSUE BACK` (exit code 4).

Its two news pages count too (David's pick, 27 December 2026): under **three stories** on Home, World or Around the world the
issue waits, unless the issue already up is more than 18 hours old. `both.js` first prints the day's biggest stories, and
fills a page under three, from the other edition. In the note after the build, repeat what `edit.js` says about a missing
Long read or spoken briefing, and what is on the shelf.

When it does, on the last run of `cover.js` before publishing:

1. Publish nothing. Put the two edition files back (`git checkout -- docs/app/world-edition.json
   www/world-edition.json`). The full issue already up stays up.
2. Send David one short notification (the PushNotification tool): what is short, and why, in plain words. For
   example: "World Edition held back: 15 stories instead of 30, because the duplicate check refused too many."
3. Do not start another build. The two-hour check tries once more by itself, and the next regular issue comes as usual.

## 8. The voice: how the issue is said

**(David, 2026-11-30: "are we making sure to teach the TTS the right way to pronounce words and phrases while
also giving it the right prosody?" — "Yes do both.")** Many readers listen to the magazine. Both of the app's
voices read every line through one swap list, and the editor writes this issue's part of it. Do it **after
the verdicts are written in, before the photographs**, from the stories you KEPT.

Write `tmp-say.json`: `{"say": [["as printed", "as said"], ...], "read": [["as printed", "as said"], ...]}`.
Then `node scripts/edition/say.js --edition docs/app/world-edition.json --list tmp-say.json --gathered "$PWD/tmp-got.json"`,
read what it refuses, fix your file, and run it again with `--write`. Delete `tmp-say.json`.

**`say` — names and words the voice will not know.** People, places, organisations, brands, foreign words and
acronyms spoken as words: `["Feijóo", "fay-HOH-oh"]`, `["Umm Kulthum", "oom kul-THOOM"]`, `["KATSEYE", "cat's eye"]`,
`["Nguyen", "win"]`. Common acronyms (NASA, FBI, NATO) need nothing.
- Respell in plain English syllables, hyphens between them, the stressed one in capitals. No phonetic alphabet,
  no markup, nothing but letters, digits, spaces, hyphens, apostrophes, full stops and commas.
- **Only what you are sure of.** A wrong pronunciation printed into every reader's ear is worse than the
  voice's own guess. If you do not know how a name is said, leave it out.
- Not ordinary English words, not names any English speaker knows (Trump, London, Google).
- Write the name as it is printed, including accents; a possessive is matched for you ("Feijóo's").

**`read` — text the reading rules get wrong.** How a careful newsreader would say it:
- money with letters: `["$83.5M", "83.5 million dollars"]`, `["£2bn", "2 billion pounds"]`;
- version and model numbers: `["27.04", "twenty-seven oh four"]`, `["iOS 26", "i O S twenty-six"]`;
- scores and ranks: `["2-1", "two one"]`, `["No. 6", "number six"]`;
- symbols read as words: `["&", "and"]` only inside a name where it is said ("AT&T" → "A T and T").
- Never change what the sentence means, never add words that are not there, never "fix" a quotation.

**Rhythm is not yours to change.** The app already reads headlines slower and weightier, sets quotations apart
and pauses between paragraphs; the voices have no other control. Do not add punctuation to stories.
