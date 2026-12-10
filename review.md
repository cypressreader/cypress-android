# A second look at the app change

Read Dec 10, 12:36 AM Pacific, against `origin/main` (721 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The cqi unit only resolves against a container with container-type set; if #grid or an ancestor has none it falls back to the small viewport unit, so the lead headline size changes unpredictably.  
  `h3{font-size:calc(clamp(1.65rem,7.2cqi,2rem)*var(--csz,1))!important;line-height:1.08!important;letter-spacing:-.015em}}`
- **Likely wrong:** Same issue: cqi has no container shown, so the no-image lead headline may collapse to the minimum size or change from the vw behavior.  
  `h3{font-size:calc(clamp(1.75rem,7.6cqi,2.4rem)*var(--csz,1))!important;line-height:1.06!important;max-width:none;margin:4px`
