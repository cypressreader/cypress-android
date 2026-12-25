# A second look at the app change

Read Dec 25, 1:41 AM Pacific, against `origin/main` (8,786 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Luminance threshold .24 does not correspond to a 4.5:1 contrast on dark backgrounds as the comment claims (needs roughly .30 for black, more for lighter night backgrounds), so text can fail contrast.  
  `if(.2126*L[0]+.7152*L[1]+.0722*L[2]>=.24)return 'rgb('+v.map(Math.round)+')'`
