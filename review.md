# A second look at the app change

Read Dec 7, 10:49 AM Pacific, against `origin/main` (2,590 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The name `d` is used as a condition but is not shown and looks like a stray or misspelled variable, and calling getComputedStyle on each step during the walk is costly.  
  `if(d&&/^(inline|contents|ruby)/.test(getComputedStyle(ch[i]).display))break;K=ch[i];path.push(i);`
- **Likely wrong:** A complex selector inside :not() is only valid in newer browsers, so on older Android WebViews the whole rule is dropped and the letter stays muddy.  
  `html[data-theme^=coast] body #grid .card.noimg:not(.card.noimg+.card.noimg)::after{color:#fff!important}`
