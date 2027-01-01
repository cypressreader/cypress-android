# A second look at the app change

Read Jan 1, 2:08 PM Pacific, against `origin/main` (40,962 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Missing 'delete' before f.dataset.fit, so the fit flag is never cleared (the statement does nothing) while only data-op is deleted.  
  `f.dataset.fit;delete f.dataset.op});`
