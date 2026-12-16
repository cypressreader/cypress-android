# A second look at the app change

Read Dec 15, 9:15 PM Pacific, against `origin/main` (2,332 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The CSS only changes narrow-body medium cards with .noimg:not(.nr), nothing search-specific, so this changelog line doesn't match the change and states a fix the code doesn't make.  
  `A story with no picture no longer leaves an empty dark band above its headline in search.`
- **Likely wrong:** No change in this diff touches the magazine cover or photo credit, so this changelog entry describes a fix that was not made.  
  `On a small phone with large text, the photo credit on the magazine cover`
- **Likely wrong:** The old rule is replaced by a rule that zeroes padding-left on every matching card, including in High Contrast, where the added rule says the 12px gap must be kept, so words touch the box there.  
  `*)).noimg{padding-left:0!important}`
