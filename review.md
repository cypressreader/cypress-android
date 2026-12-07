# A second look at the app change

Read Dec 7, 12:50 PM Pacific, against `origin/main` (6,307 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The filter calls note(), which pushes onto c.vf, and then f1/f2 are restored, so vf gets entries for stories that may later be dropped or double-noted, and the filter's bad() check uses the shifting f1/f2 inconsistently.  
  `t=t.filter(u=>bad(u)?0:(note(u.head),1));f1=s1;f2=s2}`
- **Likely wrong:** Popped stories are removed from t but were already taken out of the mixed order, so they are lost from the feed instead of being put back into us.  
  `while(t.length>2&&run3(t))t.pop()}`
- **Likely wrong:** The variable d is not defined or shown anywhere in this change and looks like a misspelling, so this may throw a ReferenceError.  
  `if(d&&/^(inline|contents|ruby)/.test(getComputedStyle(ch[i]).display))break;`
