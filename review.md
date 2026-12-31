# A second look at the app change

Read Dec 31, 1:57 PM Pacific, against `origin/main` (162,608 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** If card was declared with const or as a function declaration, reassigning it throws a TypeError at start-up.  
  `{const c0=card;card=function(a){const h=c0.apply(this,arguments);return a&&/[\p{L}\d]-\p{L}/u.test(a.title||'')?yrOld(h):h}}`
- **Likely wrong:** The hard-coded slice(14,-4) depends on yrOld preserving the wrapper exactly; if it alters the markup, the next-story title is clipped or broken.  
  `<b>${yrOld('<a class="cl">'+escT(nx.title)+'</a>').slice(14,-4)}</b>`
- **Likely wrong:** TPEND is assigned before its `let` declaration later in the script, which throws a ReferenceError (temporal dead zone) if this code runs before that line.  
  `TOPIC={w,sel:S.sel,y:($('main')||{}).scrollTop||0,an:RDANC};RDANC=o}TPEND=null;`
