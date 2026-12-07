# A second look at the app change

Read Dec 7, 11:50 AM Pacific, against `origin/main` (2,642 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** `d` is not defined in the shown change, so the condition probably refers to a misspelled or missing name and throws a ReferenceError; the walk can also stop at the container without ever setting K.  
  `if(d&&/^(inline|contents|ruby)/.test(getComputedStyle(ch[i]).display))break;K=ch[i];path.push(i);`
- **Likely wrong:** A complex selector inside :not() is not supported in older Android WebViews, so the whole rule is dropped and the letter stays muddy coral.  
  `html[data-theme^=coast] body #grid .card.noimg:not(.card.noimg+.card.noimg)::after{color:#fff!important}`
- **Likely wrong:** The button is only made transparent and not hidden, so it stays in the tab order and screen-reader tree while invisible.  
  `body.tabtuck #totop:not(:focus-visible){opacity:0;pointer-events:none}`
