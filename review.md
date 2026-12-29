# A second look at the app change

Read Dec 29, 9:57 AM Pacific, against `origin/main` (19,942 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The old code only set the rate when d.length>=3 and used a local list; now postRate(l) runs unconditionally and a later replace chain with 'Only a few times' text appears mangled, likely producing wrong or undefined rate text.  
  `hit.rate=postRate(l).replace(/^about (\d+) /,'About $1`
- **Likely wrong:** Back-handling for the 'fcs' layer: focusTog(true) toggles focus, but if focus was already closed by the Focus button, a stale layer remains and Back would turn focus mode on again.  
  `if(top==='find'){closeFind(true);return}if(top==='fcs'){focusTog(true);return}`
