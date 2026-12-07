# A second look at the app change

Read Dec 7, 7:40 AM Pacific, against `origin/main` (10,775 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** Eagerly loading the first forty images on start-up is heavy and breaks the rule against heavy start-up work.  
  `loading="${i<(DEV.dataSaver?2:40)/* the first forty pictures are fetched with the page`
- **Likely wrong:** A page with class smon is not guaranteed to have a direct .smore child, so querySelector can return null and throw when setting open.  
  `g.querySelector(':scope>.smore').open=false});`
- **Likely wrong:** 'const own' is declared inside what appears to be an if/else chain right before body is assigned; it is a declaration in a branch that may be a non-block else, causing a syntax error.  
  `const own=OB.own||OB.rerun||OB.topics.size;`
