# A second look at the app change

Read Dec 8, 1:07 AM Pacific, against `origin/main` (2,658 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** The `const` declaration was dropped from `gh`, so this assigns to an undeclared variable, which throws a ReferenceError in strict mode and leaks a global otherwise.  
  `gh=url.match(/(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/);if(gh)url='https://github.com/'+gh[1]+'/'+gh[2]+'/releases.atom'}`
- **Likely wrong:** A failure fetching the hashtag feed calls `stop()` instead of falling through to the normal discovery path, so the add can end without a useful result.  
  `catch(e){stop()}}`
