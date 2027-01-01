# A second look at the app change

Read Jan 1, 3:47 PM Pacific, against `origin/main` (1,928 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** When dayNewH is called again while a sort is pending, the new placeholder is added to the page but the scheduled fill may already have run or been skipped, so a placeholder can stay empty with a non-breaking space.  
  `if(!dayNewH.w){dayNewH.w=1;const go=()=>{dayNewH.w=0;const n=dayNew();for(const r of [document,`
