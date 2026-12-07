# A second look at the app change

Read Dec 6, 8:38 PM Pacific, against `origin/main` (23,631 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The cache hash covers only link, title, feedId and date, so cached index groups can be reused for a different list with the same hash but different order or length, mapping to the wrong stories.  
  `if(!G||group.k!==h||group.d!==d){const ix=new Map(list.map((a,i)=>[a,i]));G=group0(list).map(o=>o.all.map(a=>ix.get(a)));`
