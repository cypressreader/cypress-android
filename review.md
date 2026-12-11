# A second look at the app change

Read Dec 11, 2:57 AM Pacific, against `origin/main` (15,207 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** q can be null (nrQuoteText returns null for some stories), so reading q.real throws and breaks rendering of the Daily.  
  `if(!q.real){const t='<b class="dpq-t">${esc(a.title)}</b>';`
- **Will break:** An extra closing brace was added after the original 'if(s)return s}', so the braces no longer balance and the script breaks.  
  `if(s){cvHeld=1;return s}}`
- **Likely wrong:** The change is written to add ' ago' to the old output, but ago(d) may already include 'ago', and the 'ago' text is appended only for the under-a-week branch, so readers could see 'ago ago' or inconsistent wording.  
  `ago(d)+' ago'/* type review 11, Dec 2026: beside '2-min read', a bare '1 min' read as a length too */;const`
