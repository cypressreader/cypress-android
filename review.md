# A second look at the app change

Read Dec 30, 1:11 PM Pacific, against `origin/main` (123,825 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** querySelector with k like 'X:xyz' or a key with a colon builds an invalid selector or throws, and the unguarded querySelector can throw SyntaxError during Settings build.  
  `c=document.querySelector((l=>l.map(x=>x+' '+(/^[a-z]\w*$/i.test(k)?'[data-tg="'+k+'"]':k)).join())(['#setlegacy','#s-notif','#s-app']));`
- **Likely wrong:** A new data-ssite button is rendered but no click handler for it is added in this change, so the Open button does nothing.  
  `<button type="button" class="tx2" data-ssite="${f.id}" aria-label="Open ${esc(f.title)}">Open</button>`
