# A second look at the app change

Read Dec 8, 4:59 PM Pacific, against `origin/main` (13,001 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The extra opening brace is never matched by a closing one (the block closes with `return}}`, which actually closes both), so braces may be unbalanced and the handler can fail to parse; at minimum the structure is wrong.  
  `$('#pop').addEventListener('click',e=>{{const cf=e.target.closest&&e.target.closest('[data-ccf]');`
- **Likely wrong:** The Daily Mail is mapped as a US edition by name, so the main UK Daily Mail feed is labeled as written for the US, which is wrong.  
  `'Daily Mail':'US'};`
