# A second look at the app change

Read Dec 15, 9:17 PM Pacific, against `origin/main` (2,233 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The comma makes this a media query list (OR), so the rule also applies on narrow but short screens, while the comment says it only applies where the stories sit side by side.  
  `@media (min-width:521px),(max-height:779px){.dcov .dcv-lines .dcv-l small{display:flex;align-items:flex-end;min-height:2.4em}}`
- **Likely wrong:** The rule that was meant to be restricted to non-High-Contrast now sets padding-left:0 with the grid-template-columns line removed, so the single-column override is lost for these cards and they may keep a multi-column layout.  
  `*)).noimg{padding-left:0!important}`
