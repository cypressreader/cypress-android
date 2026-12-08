# A second look at the app change

Read Dec 8, 1:22 PM Pacific, against `origin/main` (5,713 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The new early return runs before the existing `if(R.T){D=null;endTurn(false)}` cleanup, so an open page-turn is never ended when a social post goes to the browser.  
  `if(w.hidden&&curA&&socPost(curA.link)){extOpen(curA.link);return}`
- **Likely wrong:** A feed made only of social posts now falls through to the early return with no result, so the add-feed check quietly gives no answer instead of accepting it as OK.  
  `list.length<3||list.every(a=>socPost(a.link)))return`
