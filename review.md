# A second look at the app change

Read Dec 29, 11:12 AM Pacific, against `origin/main` (45,812 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** Inside a template literal the expression mixes '+' string concatenation with a missing closing quote when not RTL, producing a broken class attribute (the lang quote is left unbalanced).  
  `rtl" lang="'+rtlLg(a.title):''}">${(()=>{/*`
- **Will break:** The replacement string is split across lines with a literal newline inside a quoted string, which is a syntax error that stops the whole script.  
  `hit.rate=postRate(l).replace(/^about (\d+) /,'About $1`
- **Likely wrong:** `for(const w=...)` loop clears big after one pass but `big` is declared with `let` in a comma-list with bs; fine, yet `const w` is fixed so the loop works once; however `groups[q]` may be undefined for a missing key and throws, breaking the page.  
  `for(const w=big.toLowerCase();w&&big;big='')for(const q of ['new','hour','morning','today','earlier'])for(const u of groups[q])`
