# A second look at the app change

Read Dec 25, 3:26 AM Pacific, against `origin/main` (86,533 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Patching DOMParser.prototype.parseFromString globally runs a regex over every parsed HTML string at start-up, which is heavy and changes behavior for all callers.  
  `the mark is renamed before the page is read; the app never looks at it */{const P=DOMParser.prototype,p=P.parseFromString;`
- **Likely wrong:** The dialog's cancel button now returns falsy and aborts, but the 'alt' button's return value is never defined to be anything other than true, so 'Until I unmute it' may be treated as cancel and nothing is muted.  
  `if(!wk)return;const wkk=wk===true;S.mute.push(w);`
