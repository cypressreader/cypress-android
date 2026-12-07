# A second look at the app change

Read Dec 7, 12:50 PM Pacific, against `origin/main` (5,609 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The filter calls note() on each story, which shifts f1/f2 and so changes what bad() sees for the next story. The filter also assigns to t, which is declared with const elsewhere in this fragment.  
  `{const s1=f1,s2=f2;t=t.filter(u=>bad(u)?0:(note(u.head),1));f1=s1;f2=s2}`
- **Likely wrong:** `d` is not shown anywhere in the change and looks like a misspelled or undefined name, so this line may throw a ReferenceError.  
  `if(d&&/^(inline|contents|ruby)/.test(getComputedStyle(ch[i]).display))break;`
- **Likely wrong:** A complex selector inside :not() is invalid in older engines, such as old Android WebView. The whole rule would then be dropped.  
  `html[data-theme^=coast] body #grid .card.noimg:not(.card.noimg+.card.noimg)::after{color:#fff!important}`
