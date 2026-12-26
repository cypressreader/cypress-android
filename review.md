# A second look at the app change

Read Dec 26, 11:06 AM Pacific, against `origin/main` (1,825 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** If lim's fallback or gnResolve resolves to null or undefined, `real` becomes empty and fetchText and the report address break; it also runs before the try block, so a throw aborts the whole send.  
  `const real=await lim(gnResolve(a.link).catch(()=>a.link),a.link);`
- **Likely wrong:** With an empty path (q.length 0), q[0] is undefined, which is handled, but the check treats any article under /topics/x as junk only if fewer than 3 segments, which can drop real stories like /category/story-slug.  
  `q.length<3&&/^(tags?|topics?|category|categories|authors?)$/i.test(q[0]||'')`
