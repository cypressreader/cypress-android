# A second look at the app change

Read Jan 1, 2:16 PM Pacific, against `origin/main` (56,204 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** Missing 'delete' before f.dataset.fit makes it the bare expression `f.dataset.fit;`, which does not remove the attribute, so the stale data-fit stays on the figure.  
  `f.dataset.fit;delete f.dataset.op});`
- **Likely wrong:** Uses :has(), which the app forbids (the rule says story-page CSS must not use it), and this popup is the story-page Text menu.  
  `body:has(#tmini:not([hidden])) #aapop#aapop{bottom:66px;border-radius:20px;border-bottom:1px solid var(--ln)}`
