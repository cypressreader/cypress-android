# A second look at the app change

Read Dec 29, 11:06 AM Pacific, against `origin/main` (45,031 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The for-loop declares `w` with const but never updates it, and the loop body sets `big=''` after the first pass, so this only runs once; more importantly if `big` is empty `w` is falsy and nothing is marked, which is fine, but `groups[q]` may be undefined for a missing bucket and throws.  
  `for(const w=big.toLowerCase();w&&big;big='')for(const q of ['new','hour','morning','today','earlier'])for(const u of groups[q])`
- **Likely wrong:** `L` is used as a function here, but elsewhere in the same change `L` is a local variable name for the library string and arrays, so this call is likely to fail with a TypeError.  
  `if(d.rps!=null)d.rps=L(d.rps).filter(x=>O(x)&&x.id)`
- **Likely wrong:** The loop does not check that `a` is an object, so a null or non-object entry in `saved` throws on `a.date` and stops start-up.  
  `if(typeof a.title!=='string')a.title=String(a.title??'')}`
