# A second look at the app change

Read Dec 8, 10:03 AM Pacific, against `origin/main` (15,468 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Choosing Reader view now sets f.rv=1, but the dialog shows 'Reader view' for any non-web site that is not previewing, and choosing 'Preview' on a site with global tzpv is fine; however picking 'Site view' wipes f.rv, so a previously saved reader preference is lost and the select can't distinguish th  
  `if(t.id==='fsweb'){f.web=t.value==='1';delete f.rv;delete f.tz;if(t.value==='0')f.rv=1;if(t.value==='p')f.tz=1}`
- **Likely wrong:** The blue coefficient in the luminance formula is .0722 which is correct, but the check for the accent compares accent luminance over ground luminance, which is right only when the accent is lighter; a darker accent gives a ratio under 1 and is rejected, though contrast ratio should use max/min.  
  `return (L('#f3ecdc')+.05)/(L(t.g)+.05)>=7&&(L(t.a)+.05)/(L(t.g)+.05)>=4.5?`
