# How well the app reads the sites in its own lists

Two fresh stories from each of 120 sites (of 349; the sample moves on every run), read by the app's own reader. No story text is kept.

**76 OK, 14 NOT READ, 12 MIXED, 11 PAID, 4 NO LIST, 2 LEFTOVERS, 1 NOT AN ARTICLE**

| Site | Verdict | Story 1 | Story 2 |
|---|---|---|---|
| Knowable Magazine | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (page via allorigins-json: HTTP 429) |
| Kotaku | NOT READ | NOT READ (page via allorigins-json: HTTP 429) | NOT READ (page via allorigins-json: timed out) |
| Apartment Therapy | NOT READ | NOT READ (the backup reading service returned too little (750 characters)) | NOT READ (page via allorigins-json: timed out) |
| The Kitchn | NOT READ | NOT READ (the backup reading service returned too little (739 characters)) | NOT READ (page via allorigins-json: timed out) |
| Serious Eats | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (page via allorigins-json: timed out) |
| The New York Times | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (page via allorigins-json: timed out) |
| YES! Magazine | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (page via allorigins-json: timed out) |
| The Economist | NOT READ | NOT READ (page via allorigins: timed out) | NOT READ (page via allorigins-json: timed out) |
| The Tyee | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (the backup reading service timed out) |
| CoinDesk | NOT READ | NOT READ (the backup reading service answered with an error (HTTP 429)) | NOT READ (the backup reading service answered with an error (HTTP 429)) |
| 9to5Linux | NOT READ | NOT READ (page via allorigins-json: HTTP 429) | NOT READ (the backup reading service returned too little (844 characters)) |
| NHK World | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (page via direct: timed out) |
| LWN.net | NOT READ | NOT READ (page via allorigins-json: timed out) | NOT READ (The text looked garbled, so it was not used (too many symbols)) |
| McKinsey Insights | NOT READ | NOT READ (page via allorigins: timed out) | NOT READ (page via allorigins-json: timed out) |
| Kyiv Independent | LEFTOVERS | LEFTOVERS, 597 words, by the "reader" route, with a "read more" or related list and a sign-up or newsletter box | LEFTOVERS, 600 words, by the "reader" route, with a "read more" or related list and a sign-up or newsletter box |
| Politico Europe | LEFTOVERS | LEFTOVERS, 383 words, by the "reader" route, with a "read more" or related list | NOT READ (page via allorigins-json: HTTP 429) |
| Formula 1 | MIXED | OK, 665 words | PAID, 118 words |
| Pitchfork | MIXED | OK, 412 words, by the "reader" route | PAID, 197 words, by the "reader" route |
| GameSpot | MIXED | OK, 1547 words, by the "reader" route | NOT READ (the backup reading service timed out) |
| Smashing Magazine | MIXED | OK, 3628 words, with a share or follow row | NOT READ (The text looked garbled, so it was not used (too many symbols)) |
| Longreads | MIXED | LEFTOVERS, 788 words, by the "reader" route, with a share or follow row and a cookie or rights notice | OK, 1407 words |
| Car and Driver | MIXED | OK, 556 words | NOT READ (page via allorigins-json: HTTP 429) |
| Budget Bytes | MIXED | NOT READ (the backup reading service answered with an error (HTTP 429)) | OK, 2760 words, by the "reader" route |
| Evening Standard | MIXED | OK, 741 words | NOT AN ARTICLE, a video |
| Straits Times | MIXED | THIN, 132 words | OK, 321 words |
| Middle East Eye | MIXED | OK, 614 words, with a sign-up or newsletter box | NOT READ (page via allorigins: timed out) |
| National Review | MIXED | NOT AN ARTICLE, a picture post (a comic or a photo) | OK, 3940 words, by the "reader" route |
| The Mortgage Reports | MIXED | OK, 3518 words, by the "reader" route | NOT AN ARTICLE, a podcast episode |
| STAT | PAID | PAID, 172 words | PAID, 175 words, with a sign-up or newsletter box |
| Deadline | PAID | PAID, 914 words | PAID, 533 words |
| Rolling Stone | PAID | PAID, 348 words | PAID, 613 words |
| The Hollywood Reporter | PAID | PAID, 606 words | PAID, 3400 words |
| Billboard | PAID | PAID, 481 words | PAID, 349 words |
| Vox | PAID | PAID, 469 words | PAID, 820 words, with a sign-up or newsletter box |
| Slate | PAID | PAID, 768 words | PAID, 871 words |
| Hyperallergic | PAID | PAID, 183 words | PAID, 145 words |
| The Pragmatic Engineer | PAID | PAID, 222 words | NOT AN ARTICLE, a podcast episode |
| Toronto Star | PAID | PAID, 76 words | PAID, 435 words |
| NZ Herald | PAID | PAID, 568 words | PAID, 598 words |
| ESPN | NO LIST |  |  |
| Positive News | NO LIST |  |  |
| Sustainability by Numbers | NO LIST |  |  |
| Wolf Street | NO LIST |  |  |
| The Globe and Mail | NOT AN ARTICLE | NOT AN ARTICLE, a picture post (a comic or a photo) | PAID, 582 words |

Read cleanly: Farnam Street, Aeon, KFF Health News, CBS Sports, MLB, Scientific American, Variety, Sky Sports, /Film, SB Nation, Vulture, IndieWire, The A.V. Club, IGN, Polygon, PC Gamer, VGC, Nintendo Life, Push Square, Game Informer, Rock Paper Shotgun, It’s Nice That, Eurogamer, Design Milk, Dezeen, Destructoid, Colossal, designboom, Open Culture, Electrek, Creative Bloq, Jalopnik, Motor1, The Atlantic, GitHub Blog, Stack Overflow Blog, Cloudflare Blog, Simon Willison, Martin Fowler, DEV Community, freeCodeCamp, Lifehacker, Lobsters, InsideEVs, Bon Appétit, Condé Nast Traveler, The Optimist Daily, Reasons to Be Cheerful, Good News Network, Our World in Data, ABC News, RNZ, CityNews, The Jerusalem Post, Los Angeles Times, Ukrainska Pravda, The Moscow Times, Meduza, Hindustan Times, Dawn, The Diplomat, Euronews, Salon, Mother Jones, The Federalist, SCOTUSblog, Above the Law, The Volokh Conspiracy, Marginal Revolution, Y Combinator Blog, Crunchbase News, Cointelegraph, Decrypt, HousingWire, The Block, Linux Journal.

## Phrases the cleaner could learn

From this week's leftover lines, a model proposed phrases for the app's clean-up list; a script kept only those that match several leftover lines and not one of 204 real sentences from today's World Edition. None is in the app: say the word and they are added, tested, and go out with the next build.

- `^related (tags\|topics\|countries\|people\|organi[sz]ations\|articles\|stories\|queries\|links\|coverage)\b.{0,30}$`  
  related-content section headings. Would have removed 4 lines on politico.eu.
