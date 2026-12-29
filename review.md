# A second look at the app change

Read Dec 29, 3:01 PM Pacific, against `origin/main` (6,852 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Reader-visible text uses the banned word "free".  
  `<small>The fonts and free software inside CyPress</small>`
- **Likely wrong:** The normal-style faces still point at the old 400 static files while declaring weight range 200-900, so weights 350 and 600 are synthesized rather than real variable weights.  
  `4';font-style:italic;font-weight:200 900;font-display:swap;src:url(fonts/SourceSerif4-italic-200-900-latin-ext.woff2)`
