# A second look at the app change

Read Dec 15, 6:50 PM Pacific, against `origin/main` (2,347 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The first cur.find has no null guard (x.link) while later code guards x&&, so a null entry in cur throws.  
  `cur.find(x=>x.link===l)||Object.values(items).flat().find(x=>x&&x.link===l)||null:(c&&cur[+c.dataset.i])||null};`
