# A second look at the app change

Read Dec 27, 2:27 PM Pacific, against `origin/main` (49,852 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Builds the whole All Stories page on start-up; this is heavy start-up work that also freezes the main thread.  
  `{let n=0;const go=()=>{if(++n>60)return;if(!awOk())return void setTimeout(go,3000);iiIdle().then(()=>awOk()?allWarm():setTimeout(go,3000))};setTimeout(go,9000)}`
