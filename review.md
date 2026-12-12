# A second look at the app change

Read Dec 11, 4:47 PM Pacific, against `origin/main` (5,498 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The variable `po` (play order) is incremented here without being shown as declared in scope for this branch, and pt(c) calls inside may also increment it, so the group navPoint's playOrder can collide or run out of order with the child entries.  
  `if(sc){tocHtml+='<li><span>${xe(sc)}</span><ol>${cs.map(ent).join('')}</ol></li>';po++;const gid=po;`
