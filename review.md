# A second look at the app change

Read Dec 30, 7:51 PM Pacific, against `origin/main` (252,778 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** This declares `t` with const in the same function scope as another `t`, which would throw a redeclaration SyntaxError if the surrounding function also declares t.  
  `const t=document.createElement('span');t.className='pqt';t.textContent=q;d.append(t);`
