# A second look at the app change

Read Jan 2, 10:32 AM Pacific, against `origin/main` (3,143 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The headline element h can be null (for example a cover without .wcv-h), so h.style.removeProperty throws a TypeError in weCvFit.  
  `const h=c.querySelector('.wcv-h'),t=$('#tabs'),y=()=>c.getBoundingClientRect().bottom`
