# A second look at the app change

Read Dec 8, 5:20 PM Pacific, against `origin/main` (14,685 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The handler body starts with a doubled '{{' and the matching closing brace is not shown, so the extra block may leave brackets unbalanced and cause a script error.  
  `$('#pop').addEventListener('click',e=>{{const cf=e.target.closest&&e.target.closest('[data-ccf]');`
- **Likely wrong:** Daily Mail is labelled a US edition by name, so the UK-based paper's own site will show 'UK · US edition' wrongly.  
  `const CCED={'The Guardian US':'US','BBC US & Canada':'US','The Guardian Australia':'Australia','Daily Mail':'US'};`
