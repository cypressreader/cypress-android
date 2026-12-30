# A second look at the app change

Read Dec 30, 12:49 PM Pacific, against `origin/main` (103,534 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The #seal button is only created when SET_PAGES lacks a 'prv' page, and #prv may not exist or may be null in some builds, so tapping it throws.  
  `if(t.closest('#seal')){$('#prv').showModal();return}`
- **Likely wrong:** Picking the High contrast eink theme directly never sets hc, and picking any other theme silently clears hc without restoring hcWas, leaving stale hcWas that a later toggle restores wrongly.  
  `if(S.theme!=='eink')S.hc=false;applyTheme.did=0;`
- **Likely wrong:** The old swipe sheet CSS only defines #rd.swn.swl and #rd.swn.swu; no 'swr' style exists so the right swipe leaf gets no distinct shadow, and rdShell clones #rd including its ids, producing duplicate ids (#sheet, #cl, #st) in the document.  
  `if(!reduced())g.el=rdShell(n,g.dir<0?'swl':'swr')}`
- **Likely wrong:** A 'return' inside the forEach callback for a missing control is fine, but keys like 'X:...' or '[data-fs]' pass through as selectors and 'X:sch' style names not in SET_MAKE become invalid CSS selectors that throw a SyntaxError.  
  `c=document.querySelector((l=>l.map(x=>x+' '+(/^[a-z]\w*$/i.test(k)?'[data-tg="'+k+'"]':k)).join())(['#setlegacy','#s-notif','#s-app']));if(!c)return;`
- **Likely wrong:** When turning off high contrast with no saved hcWas the theme stays eink, and S.hcWas is never deleted after restore, so the switch can't turn off and stale values linger.  
  `if(k==='hc'){if(S.hc){if(S.theme!=='eink'){S.hcWas=S.theme||'halcyon';S.theme='eink'}else delete S.hcWas}else if(S.hcWas&&S.hcWas!=='eink')S.theme=S.hcWas;`
