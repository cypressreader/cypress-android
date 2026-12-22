# How well the app reads the sites in its own lists

Two fresh stories from each of 120 sites (of 341; the sample moves on every run), read by the app's own reader. No story text is kept.

**72 OK, 12 MIXED, 12 NOT READ, 8 PAID, 5 NOT AN ARTICLE, 4 NO LIST, 4 THIN, 2 MISSING, 1 LEFTOVERS**

| Site | Verdict | Story 1 | Story 2 |
|---|---|---|---|
| Saturday Morning Breakfast Cereal | NOT READ | NOT READ (page via allorigins-json: HTTP 429) | NOT READ (the backup reading service left too little text) |
| XKCD | NOT READ | NOT READ (page via allorigins-json: HTTP 429) | NOT READ (page via allorigins-json: timed out) |
| The Oatmeal | NOT READ | NOT READ (page via allorigins-json: HTTP 429) | NOT READ (page via allorigins-json: timed out) |
| Cyanide & Happiness | NOT READ | NOT READ (the backup reading service left too little text) | NOT READ (page via allorigins-json: HTTP 429) |
| Webcomic Name | NOT READ | NOT READ (the backup reading service left too little text) | NOT READ (page via allorigins-json: HTTP 429) |
| Cancer Today | NOT READ | NOT READ (page via allorigins-json: HTTP 429) | NOT READ (page via allorigins-json: timed out) |
| Anime Herald | NOT READ | NOT READ (page via allorigins-json: HTTP 429) | NOT READ (page via allorigins-json: HTTP 429) |
| Questionable Content | NOT READ | NOT READ (page via allorigins-json: HTTP 429) | NOT READ (the backup reading service left too little text) |
| The New Yorker | NOT READ | NOT READ (page via allorigins-json: timed out) | THIN, 98 words |
| Hacker News Front Page | NOT READ | NOT READ (page via allorigins-json: HTTP 429) | NOT READ (the backup reading service returned too little (1016 characters)) |
| Daily Mail | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (page via allorigins-json: HTTP 429) |
| Fast Company | NOT READ | NOT READ (page via allorigins-json: HTTP 429) | NOT READ (page via allorigins-json: HTTP 429) |
| History Extra | THIN | THIN, 110 words, by the "reader" route | NOT READ (page via allorigins-json: HTTP 429) |
| Washington Examiner | THIN | THIN, 111 words | THIN, 87 words |
| Daring Fireball | THIN | THIN, 121 words, 6 long paragraphs left out | NOT READ (page via allorigins-json: timed out) |
| Semafor | THIN | THIN, 120 words | THIN, 116 words |
| Android Police | MISSING | MISSING, 443 words, 4 long paragraphs left out | MISSING, 446 words, 4 long paragraphs left out |
| ProPublica | MISSING | MISSING, 497 words, 3 long paragraphs left out | MISSING, 3450 words, 2 long paragraphs left out |
| Forbes | LEFTOVERS | LEFTOVERS, 879 words, by the "reader" route, with a sign-up or newsletter box | NOT READ (the backup reading service returned too little (372 characters)) |
| The Polyglot Club | MIXED | OK, 2473 words | NOT READ (The text looked garbled, so it was not used (odd word lengths)) |
| OncLive | MIXED | OK, 899 words, with a "read more" or related list | LEFTOVERS, 445 words, with a share or follow row and a "read more" or related list |
| Drudge Report | MIXED | NOT READ (page via allorigins-json: timed out) | OK, 2619 words |
| Artsy | MIXED | NOT READ (page via allorigins-json: timed out) | OK, 292 words, by the "reader" route |
| The Daily Signal | MIXED | NOT READ (page via allorigins-json: timed out) | OK, 537 words, by the "reader" route |
| Mashable | MIXED | NOT READ (The text looked garbled, so it was not used (too many symbols)) | OK, 591 words, 1 long paragraph left out, with a cookie or rights notice |
| Six Colors | MIXED | NOT AN ARTICLE, a podcast episode | OK, 1305 words |
| Hacker News | MIXED | NOT READ (page via allorigins-json: timed out) | OK, 169 words, opening line from the list not found |
| Gizmodo | MIXED | NOT READ (the backup reading service returned too little (567 characters)) | OK, 351 words, by the "reader" route |
| CNN | MIXED | NOT READ (page via allorigins-json: timed out) | OK, 921 words, by the "reader" route |
| Science News | MIXED | NOT READ (page via allorigins-json: HTTP 429) | OK, 1038 words, by the "reader" route |
| HowStuffWorks | MIXED | NOT READ (page via allorigins-json: HTTP 429) | OK, 427 words, by the "reader" route |
| Der Spiegel International | PAID | PAID, 222 words | PAID, 426 words |
| Business Insider | PAID | PAID, 672 words | PAID, 320 words |
| The Verge | PAID | PAID, 519 words | PAID, 789 words |
| Fortune | PAID | PAID, 709 words | PAID, 1098 words |
| Inc. | PAID | PAID, 556 words, by the "reader" route, with a sign-up or newsletter box | PAID, 204 words, by the "reader" route, with a sign-up or newsletter box |
| New Scientist | PAID | PAID, 1202 words | PAID, 936 words |
| Live Science | PAID | PAID, 623 words | PAID, 1095 words |
| STAT | PAID | PAID, 513 words | PAID, 213 words, with a sign-up or newsletter box |
| Science Vs | NO LIST |  |  |
| Knitting Daily | NO LIST |  |  |
| SamMobile | NO LIST |  |  |
| ESPN | NO LIST |  |  |
| This American Life | NOT AN ARTICLE | NOT AN ARTICLE, a podcast episode | NOT AN ARTICLE, a podcast episode |
| Radiolab | NOT AN ARTICLE | NOT AN ARTICLE, a podcast episode | NOT AN ARTICLE, a podcast episode |
| Darknet Diaries | NOT AN ARTICLE | NOT AN ARTICLE, a podcast episode | NOT AN ARTICLE, a podcast episode |
| Kurzgesagt | NOT AN ARTICLE | NOT AN ARTICLE, a video | NOT AN ARTICLE, a video |
| Lex Fridman Podcast | NOT AN ARTICLE | NOT AN ARTICLE, a podcast episode | NOT AN ARTICLE, a podcast episode |

Read cleanly: EdSurge, One Mile at a Time, The Planet D, Chalkbeat, We Are Teachers, Cult of Pedagogy, Khan Academy Blog, Coursera Blog, Fluent in 3 Months, The Onion, The Hard Times, Inside Higher Ed, Mark Manson, Cal Newport, Tiny Buddha, PBF Comics, Calm Blog, Cancer Research Institute, Sleep Review, Anime Corner, Ness Labs, Penny Arcade, Home Designing, Emily Henderson, Centsational Style, The Conversation, Rest of World, Home Stratosphere, Channel News Asia, Tom's Guide, MS NOW, The Inspired Room, New York Post, Le Monde in English, Sports Illustrated, TechCrunch, Ars Technica, ProFootballTalk, Engadget, Wired, CNET, TechRadar, Tom's Hardware, ZDNet, MIT Technology Review, Android Authority, 9to5Google, XDA, MacRumors, 9to5Mac, BBC World, The Guardian World, Global News, NPR, CBS News, Fox News, PBS NewsHour, Al Jazeera, Deutsche Welle, CNBC, NBC News, The Hill, NASA, ScienceDaily, Quanta Magazine, Popular Science, Universe Today, Farnam Street, Aeon, Knowable Magazine, KFF Health News, Scientific American.

## Phrases the cleaner could learn

From this week's leftover lines, a model proposed phrases for the app's clean-up list; a script kept only those that match several leftover lines and not one of 223 real sentences from today's World Edition. None is in the app: say the word and they are added, tested, and go out with the next build.

- `^by (clicking\|providing\|signing up\|subscribing\|submitting\|entering)\b.{0,100}\b(you )?(agree\|confirm\|accept\|consent)\b.{0,100}\b(terms\|privacy)\b.{0,60}$`  
  Consent line under a sign-up form agreeing to terms and privacy policy. Would have removed 2 lines on mashable.com, globalnews.ca.
