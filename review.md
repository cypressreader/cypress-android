# A second look at the app change

Read Dec 8, 8:32 AM Pacific, against `origin/main` (3,703 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** cvTn is emitted as a raw style attribute after a closing quote; this works, but when cvTn is empty nothing breaks. No issue here, however `we-csp` is now applied for drawings (cvFl) while the caption below still dereferences cvP.credit, which can be null for a drawing.  
  `we-cs2${cvFl?' we-csp':''}${cvTn?' we-tn':''}"${cvTn}`
