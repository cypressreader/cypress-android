# A second look at the app change

Read Dec 7, 10:21 AM Pacific, against `origin/main` (2,430 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The :not() argument is a complex selector with a combinator (Selectors Level 4), which older Android WebViews do not support, so the whole rule gets dropped and the letter stays muddy there.  
  `html[data-theme^=coast] body #grid .card.noimg:not(.card.noimg+.card.noimg)::after{color:#fff!important}`
- **Likely wrong:** The variable `d` is not shown in this change and may be undefined here, which would throw a ReferenceError; also the getComputedStyle call runs for every step of the walk, which is heavy.  
  `if(d&&/^(inline|contents|ruby)/.test(getComputedStyle(ch[i]).display))break;K=ch[i];path.push(i);`
