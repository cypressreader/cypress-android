# A second look at the app change

Read Dec 25, 12:01 AM Pacific, against `origin/main` (8,048 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The doubled .we-ng class is a specificity hack and makes the Contents bar absolutely positioned inside an element whose children are forced position:relative, with no top/bottom offsets, so it will sit at an arbitrary static position.  
  `.we-op.we-ng.we-ng>.we-in>.we-ex{position:absolute}`
- **Likely wrong:** When a.date is missing this produces 'Invalid Date' or throws a RangeError, breaking the card rendering.  
  `'${a.more.length+1} sites, ${esc(new Date(a.date).toLocaleDateString([],{weekday:'long'}))}'`
