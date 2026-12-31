# A second look at the app change

Read Dec 31, 8:59 AM Pacific, against `origin/main` (61,039 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** ed.fx holds the stored Long Look text, but ed.ft is the link being matched. Neither is ever saved as ed.ft (the code saves S.edn.ft), so the stored pick is never restored and the story can change under the reader.  
  `ft=ed.fx&&rest.find(a=>a.link===ed.ft)||null;`
