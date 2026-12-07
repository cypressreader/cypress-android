# A second look at the app change

Read Dec 6, 5:15 PM Pacific, against `origin/main` (8,717 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** If no cluster was matched, best is -1 and the new story may not yet be pushed to out, so out.length-1 can point to the wrong (previous) cluster or -1.  
  `if(dg&&!dgi.has(dg))dgi.set(dg,best>=0?best:out.length-1);`
- **Likely wrong:** The text says "Four more sites" but names only three new sites.  
  `Four more sites to add: ScienceAlert, Futurism and The Race are new in the catalog`
