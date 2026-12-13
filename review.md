# A second look at the app change

Read Dec 13, 2:20 PM Pacific, against `origin/main` (1,917 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The last-page check sits inside the 'furthest page so far' condition, so reaching the last page when it is not a new furthest page (or when the magazine opens there) is never counted.  
  `if(S.sel==='we'&&i>(WE.far||0)){WE.far=i;use1('magpg');if(b>=sc.children.length-1&&!WE.end){WE.end=1;use1('magend')}}`
