# A second look at the app change

Read Dec 22, 1:52 AM Pacific, against `origin/main` (125,996 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Date.parse(0) yields NaN for a missing rev, so the age test is false and a stale or undated World Edition is treated as fresh.  
  `if(!d||Date.now()-Date.parse(d.rev||0)>864e5)return null;`
- **Likely wrong:** Operator precedence makes `r.c||LOC.st!=='ok'` evaluate as `(r.c||LOC.st!=='ok')`, so the folder is the city or site name, and for rows with r.c set it passes the city name instead of r.c.  
  `data-c="${esc(r.c||LOC.st!=='ok'?LOC.city||r.n:LOC.city)}">Add</button>'}${extra||''}</div>'};`
