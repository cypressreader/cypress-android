# A second look at the app change

Read Dec 11, 1:10 PM Pacific, against `origin/main` (15,496 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** kSep removes the k0 class from the kick on every call, so a kick that should stay hidden is shown even when nothing else was added.  
  `k.append(kSep(k),mk('span','klab',lm[1].replace(/^./,x=>x.toUpperCase())))`
