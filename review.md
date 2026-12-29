# A second look at the app change

Read Dec 29, 2:40 PM Pacific, against `origin/main` (636 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** When requestIdleCallback is missing, the fallback f=>f() runs the heavy grouping immediately inside the timer, and it ignores the timeout argument, so the work is not deferred to a quiet moment.  
  `(window.requestIdleCallback||(f=>f()))(()=>{try{if(!group.k)group(list)}catch(e){}},{timeout:3000})`
- **Likely wrong:** The early return skips stories that share fewer than two words, which drops valid matches whenever the headline has only one significant word, so such stories can never be grouped.  
  `if(k<2&&!(dk&&deskCov(b)===dk))return}`
