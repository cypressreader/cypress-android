# A second look at the app change

Read Dec 29, 11:14 PM Pacific, against `origin/main` (55,296 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Keys like 'X:...' or '[data-fs]' and ids with a leading '#' are fine, but keys such as 'gtop' or 'bigtap' go through a [data-tg] selector, while 'X:sch' is not in SET_MAKE for all keys (e.g. 'X:fpst' used before 'X:trl'), so an unrecognized 'X:' key yields an invalid selector and throws.  
  `c=document.querySelector((l=>l.map(x=>x+' '+(/^[a-z]\w*$/i.test(k)?'[data-tg="'+k+'"]':k)).join())(['#setlegacy','#s-notif','#s-app']));if(!c)return;`
- **Likely wrong:** Turning high contrast off when the theme was already Black & White leaves theme as eink with S.hc false, and hcWas is never restored, so the switch off does nothing visible and 'your own theme comes back' is false.  
  `if(k==='hc'){if(S.hc){if(S.theme!=='eink'){S.hcWas=S.theme||'halcyon';S.theme='eink'}else delete S.hcWas}else if(S.hcWas&&S.hcWas!=='eink')S.theme=S.hcWas;`
