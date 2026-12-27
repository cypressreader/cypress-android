# A second look at the app change

Read Dec 26, 7:38 PM Pacific, against `origin/main` (2,389 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** hmax is set at focus time to the full height, so hmin<hmax-80 and vh()>hmax-60 are only true after the keyboard has closed; but if the keyboard is already open at focus (vh small), hmax is the small value and the later full-height return makes hmax grow, so the close is never detected.  
  `clearTimeout(ht);ht=setTimeout(()=>{if(document.activeElement===q&&hmin<hmax-80&&vh()>hmax-60){gone=true;q.blur()}},500)`
