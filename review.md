# A second look at the app change

Read Dec 28, 3:37 PM Pacific, against `origin/main` (1,471 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The added selector uses :has(), which story-page CSS must not use, and the .reading class implies story-page styling.  
  `body.tabtuck:not(.reading):not(:has(>#tabs`
