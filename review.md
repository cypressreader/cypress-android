# A second look at the app change

Read Dec 30, 10:54 AM Pacific, against `origin/main` (96,051 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The sorting step drops any rows in the box that lack dataset.k, and `c` can be null for the querySelector result chain so `box._x` is accessed on a null box when a group index has no matching element.  
  `if(!ok){const run=e=>{const o=[e];for(let x=e.nextElementSibling;x&&!x.dataset.k;x=x.nextElementSibling)o.push(x);return o};`
