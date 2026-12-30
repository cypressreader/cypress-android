# A second look at the app change

Read Dec 29, 5:44 PM Pacific, against `origin/main` (57,059 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Declares a 200-900 weight range for a font file named for the static 400 weight, so the 350/440 weights used by Newsprint will be synthesized or fall back instead of using a variable file.  
  `4';font-style:normal;font-weight:200 900;font-display:swap;src:url(fonts/SourceSerif4-normal-400-latin-ext.woff2)`
