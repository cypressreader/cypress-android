# A second look at the app change

Read Dec 15, 6:14 PM Pacific, against `origin/main` (1,699 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** This line was added in a context where `t` may not be defined or may not hold the downloaded page text, so it could throw a ReferenceError or test the wrong value.  
  `if(botPage(t))throw 'the site answered with a bot check instead of the story';`
