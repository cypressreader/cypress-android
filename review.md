# A second look at the app change

Read Dec 29, 5:45 PM Pacific, against `origin/main` (57,128 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** This hides the #tlp control for every phone-sized screen between 521px and 570px wide, so those readers lose that control.  
  `@media(min-width:521px) and (max-width:570px){#tlp{display:none}}`
