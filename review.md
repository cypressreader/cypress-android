# A second look at the app change

Read Dec 27, 10:56 AM Pacific, against `origin/main` (6,337 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The loop starts at row 30 and runs to the end of the data, so the row count depends on H; dividing by a fixed 10*W is correct only if H is exactly 40, otherwise the foot brightness and variance are wrong.  
  `fs/=10*W;const ft=fs<65&&fq/(10*W)-fs*fs<1600?`
- **Likely wrong:** The color average divides by 4*W later, which assumes exactly 4 rows (rows 36 to 39) counted from the loop start; if the sample height differs the foot color is wrong.  
  `fc[c]+=d[k+c]}fs/=10*W`
- **Likely wrong:** A bare block starting with `{` placed in a statement position after other code can be parsed as a block, but if it follows an expression without a semicolon it is a syntax error or ASI hazard, breaking the script.  
  `{/* 27 Dec 2026: the picture-less cover's right-hand page is set from the foot upward`
