# How well the app reads the sites in its own lists

Two fresh stories from each of 120 sites (of 349; the sample moves on every run), read by the app's own reader. No story text is kept.

**78 OK, 15 MIXED, 11 NOT READ, 7 NOT AN ARTICLE, 5 PAID, 3 NO LIST, 1 THIN**

| Site | Verdict | Story 1 | Story 2 |
|---|---|---|---|
| Neowin | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (page via allorigins-json: timed out) |
| Science Magazine News | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (page via allorigins-json: timed out) |
| eLife | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (page via allorigins-json: timed out) |
| Cell Press | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (page via allorigins-json: timed out) |
| Typewolf | NOT READ | NOT READ (page via allorigins-json: HTTP 429) | NOT READ (the backup reading service left too little text) |
| Artnet News | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (page via allorigins-json: HTTP 429) |
| Surfer | NOT READ | NOT READ (the backup reading service timed out) | NOT READ (page via allorigins-json: timed out) |
| History Extra | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (page via allorigins-json: timed out) |
| The Oatmeal | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (page via allorigins-json: timed out) |
| Saturday Morning Breakfast Cereal | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (page via allorigins-json: timed out) |
| Cyanide & Happiness | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (page via allorigins-json: timed out) |
| Ravelry Blog | THIN | THIN, 103 words | THIN, 127 words |
| Python Insider | MIXED | NOT READ (The text looked garbled, so it was not used (stray characters)) | OK, 815 words |
| Physics World | MIXED | PAID, 793 words | OK, 1294 words |
| Nature News | MIXED | OK, 480 words, by the "reader" route | THIN, 127 words |
| Planet Python | MIXED | OK, 935 words | NOT READ (page via allorigins-json: timed out) |
| Tricycle | MIXED | PAID, 1849 words | OK, 2553 words |
| Locus Online | MIXED | OK, 202 words | THIN, 110 words, by the "wp-json" route |
| House Beautiful | MIXED | OK, 1371 words | PAID, 1488 words |
| Popular Woodworking | MIXED | PAID, 223 words | OK, 318 words |
| King Arthur Baking | MIXED | LEFTOVERS, 1001 words, with a cookie or rights notice | OK, 685 words |
| Whole Dog Journal | MIXED | PAID, 140 words | OK, 604 words |
| Sportsnet | MIXED | NOT READ (the backup reading service left too little text) | OK, 878 words |
| The Hockey News | MIXED | OK, 188 words, by the "reader" route | NOT READ (page via allorigins-json: HTTP 429) |
| Pinkbike | MIXED | NOT READ (page via allorigins-json: HTTP 429) | OK, 4625 words, by the "reader" route |
| Tabletop Gaming News | MIXED | THIN, 141 words | OK, 229 words |
| XKCD | MIXED | OK, 321 words, by the "reader" route | NOT READ (page via allorigins-json: timed out) |
| ARTnews | PAID | PAID, 996 words | PAID, 259 words |
| Adventure Journal | PAID | PAID, 160 words | PAID, 135 words |
| CyclingTips | PAID | PAID, 202 words | PAID, 701 words |
| Climbing Magazine | PAID | PAID, 684 words | PAID, 1256 words |
| Triathlete | PAID | PAID, 2373 words | PAID, 757 words |
| Singletrack | NO LIST |  |  |
| Chess.com News | NO LIST |  |  |
| Science Vs | NO LIST |  |  |
| Numberphile | NOT AN ARTICLE | NOT AN ARTICLE, a podcast episode | NOT AN ARTICLE, a podcast episode |
| Backpacker | NOT AN ARTICLE | NOT AN ARTICLE, a picture post (a comic or a photo) | PAID, 2123 words |
| This American Life | NOT AN ARTICLE | NOT AN ARTICLE, a podcast episode | NOT AN ARTICLE, a podcast episode |
| Radiolab | NOT AN ARTICLE | NOT AN ARTICLE, a podcast episode | NOT AN ARTICLE, a podcast episode |
| Darknet Diaries | NOT AN ARTICLE | NOT AN ARTICLE, a podcast episode | NOT AN ARTICLE, a podcast episode |
| Lex Fridman Podcast | NOT AN ARTICLE | NOT AN ARTICLE, a podcast episode | NOT AN ARTICLE, a podcast episode |
| Kurzgesagt | NOT AN ARTICLE | NOT AN ARTICLE, a video | NOT AN ARTICLE, a video |

Read cleanly: Swift.org Blog, Figma Blog, iMore, 9to5Toys, Drone DJ, Kotlin Blog, CleanTechnica, Electric Bike Report, PLOS Biology, Oceana, Audubon, Healthline, Cancer Research UK, Mindful, Nutrition Facts, Soompi, Comic Book Resources, Bleeding Cool, File 770, Koreaboo, MyAnimeList News, My Modern Met, The Art Newspaper, Museum Next, Philosophy Now, Daily Nous, Domino, I Love Typography, The Wood Whisperer, Quilting Daily, Fine Gardening, Fine Woodworking, Garden Rant, Epic Gardening, Houseplant Journal, The Perfect Loaf, Sprudge, VinePair, Perfect Daily Grind, Punch, Decanter, American Homebrewers Association, The Minimalists, Cat Behavior Associates, Modern Farmer, Fatherly, Janet Lansbury, Daily Coffee News, Rugby World, Lichess Blog, ChessBase, REI Co-op Journal, Autosport, SwimSwam, VG247, Pure Xbox, Hardcore Gaming 101, Dicebreaker, Game Developer, The Escapist, LetsRun, The Planet D, One Mile at a Time, EdSurge, Chalkbeat, Inside Higher Ed, Cult of Pedagogy, Khan Academy Blog, Coursera Blog, We Are Teachers, The Polyglot Club, Fluent in 3 Months, The Hard Times, The Onion, PBF Comics, Cal Newport, Tiny Buddha, Mark Manson.

## Phrases the cleaner could learn

From this week's leftover lines, a model proposed phrases for the app's clean-up list; a script kept only those that match several leftover lines and not one of 240 real sentences from today's World Edition. None is in the app: say the word and they are added, tested, and go out with the next build.

- `^do you (receive\|get) (the \|our )?.{0,40}\b(by email\|newsletter)\b.{0,20}\?.{0,5}\s?(sign up\|subscribe\|join)\b.{0,20}$`  
  newsletter sign-up question with call to action. Would have removed 2 lines on finegardening.com.
