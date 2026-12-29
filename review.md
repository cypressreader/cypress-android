# A second look at the app change

Read Dec 29, 10:26 AM Pacific, against `origin/main` (28,197 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The rewritten rate string is built by chained replaces that drop the 'a day/a week' text and the old guard for fewer than 3 items, so rates can display wrong or broken wording and the code splits strings oddly.  
  `hit.rate=postRate(l).replace(/^about (\d+) /,'About $1`
