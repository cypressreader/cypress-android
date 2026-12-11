# A second look at the app change

Read Dec 10, 4:46 PM Pacific, against `origin/main` (460 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The original first color-mix mixed with #fff ("100%,#fff" then "10%"), but the added line now mixes with #000, so the highlight stop turns dark instead of light and the gradient look changes unintentionally.  
  `linear-gradient(150deg,color-mix(in srgb,var(--fx) 100%,#000`
