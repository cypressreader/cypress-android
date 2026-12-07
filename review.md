# A second look at the app change

Read Dec 6, 5:45 PM Pacific, against `origin/main` (2,481 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** If x.d is missing the date shows 'Invalid Date' to the reader, since only x.t and x.l are validated in the filter.  
  `esc(new Date(x.d+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}))`
- **Likely wrong:** for(const k of j[n]) throws a TypeError if j[n] is not an array, aborting the loop silently via the catch and dropping later site words; also TOPICS[k] with keys like 'constructor' hits prototype properties.  
  `if(typeof k==='string'){const l=TOPICS[k]=TOPICS[k]||[];if(!l.includes(n))l.push(n)}FIDX=null}`
