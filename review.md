# A second look at the app change

Read Dec 28, 1:03 PM Pacific, against `origin/main` (1,423 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** This container query is nested inside a min-width:700px media query, so it only applies on wide viewports, and a stacked layout below 700px never gets the single-column rule it was meant to provide.  
  `@container feed (max-width:479px){html #grid .fd-decks.fd-decks{grid-template-columns:minmax(0,1fr)!important}}}`
