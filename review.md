# A second look at the app change

Read Dec 10, 10:08 PM Pacific, against `origin/main` (4,234 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The fading layer is appended as a child of the bar, but it also uses currentColor box-shadow and z-index:-1; appending an element inside a bar whose children are counted (e.g. tabs) can shift layout and, with z-index:-1 and no stacking context on the bar, the layer falls behind the page background a  
  `o.style.background=o.style.color=was;e.append(o);`
