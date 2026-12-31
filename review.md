# A second look at the app change

Read Dec 30, 7:22 PM Pacific, against `origin/main` (242,050 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** `T` is assigned without a declaration (`...);T=new Set(...)` after `const P,all,W`), which throws a ReferenceError in strict mode.  
  `{const w=sigW(q);if(!w.some(x=>T.has(x))||w.filter(x=>W.has(x)).length<2&&!w.some(x=>T.has(x)&&q.includes(x)))continue}`
- **Likely wrong:** Uses `\s` inside an unescaped JS regex literal with doubled backslashes, so the pattern matches a literal backslash followed by `s` instead of whitespace and the number check will fail.  
  `const m=t.match(/(^|[\s(])((?:US|A|C)?[$£€])?(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)`
- **Likely wrong:** The cut-off focus rule drops the outline on .spe-li because `all:unset` is applied later in the cascade, so keyboard focus is invisible.  
  `.spe-li:focus-visible{outline:2px`
