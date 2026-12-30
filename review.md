# A second look at the app change

Read Dec 30, 12:21 PM Pacific, against `origin/main` (100,720 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The new filter is `x===best||x.className===bc&&...` where && binds tighter than ||, so the exclusions (no h1, not inside related/comment blocks) are skipped for `best` itself and the earlier best-contains checks are also now bypassed in a confusing way.  
  `&&(lp(x)>=2||[...x.querySelectorAll('p')].filter(p=>SENT(p.textContent.trim())).length>=3)&&!x.querySelector('h1')`
- **Likely wrong:** The `return` inside the g[1].forEach callback only skips this key, which is intended, but keys like '[data-fs]' and 'X:...' unknown names fall through to querySelector with an invalid selector such as 'X:aa' (when not in SET_MAKE) and throw a SyntaxError that aborts the whole settings build.  
  `c=document.querySelector((l=>l.map(x=>x+' '+(/^[a-z]\w*$/i.test(k)?'[data-tg="'+k+'"]':k)).join())(['#setlegacy','#s-notif','#s-app']));if(!c)return;`
