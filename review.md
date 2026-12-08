# A second look at the app change

Read Dec 8, 12:40 AM Pacific, against `origin/main` (2,204 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** The `const` declaration was dropped, so `gh` is assigned as an undeclared global, which throws a ReferenceError in strict mode; the closing braces no longer match the original `else{` structure either.  
  `gh=url.match(/(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/);if(gh)url='https://github.com/'+gh[1]+'/'+gh[2]+'/releases.atom'}`
- **Likely wrong:** `stop` is not shown and looks like a misspelling or an unintended call; on failure it also does not fall through cleanly to the normal path.  
  `try{return{url:t,xml:await fetchText(t,isFeed,q())}}catch(e){stop()}}`
