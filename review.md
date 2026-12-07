# A second look at the app change

Read Dec 7, 10:31 AM Pacific, against `origin/main` (3,384 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** A complex selector inside :not() is only valid in newer browsers, so on older Android WebViews the whole rule is dropped and the letter stays coral.  
  `html[data-theme^=coast] body #grid .card.noimg:not(.card.noimg+.card.noimg)::after{color:#fff!important}`
- **Likely wrong:** The name d is used in the condition but is not shown anywhere in this change and looks like a leftover or misspelled variable, so the walk may throw or never stop.  
  `if(d&&/^(inline|contents|ruby)/.test(getComputedStyle(ch[i]).display))break;K=ch[i];path.push(i);`
