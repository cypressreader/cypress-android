# A second look at the app change

Read Dec 9, 3:33 PM Pacific, against `origin/main` (2,178 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** WEOL is declared with const after code that uses it, so if that code runs earlier the temporal dead zone throws a ReferenceError.  
  `const WEOL=[];`
- **Likely wrong:** Clearing the paywall flags for any story of 350+ words also clears them for real truncated previews that are long, and the following check then skips the publisher-copy lookup.  
  `if(n&&(n.pw||n.gated_preview)&&!PAYRE.test(pwHost(a.link))&&nw>=350){n.pw=false;n.gated_preview=false}`
