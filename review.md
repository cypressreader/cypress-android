# A second look at the app change

Read Dec 29, 10:50 PM Pacific, against `origin/main` (16,659 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The first opening now waits up to six seconds on a blank skeleton when the World Edition file is missing, delaying start-up.  
  `if(!deskD())weIn({link:''});if(w>0){pool.slice(0,6).forEach(a=>{if(a.img)cvTest(a.img)})`
