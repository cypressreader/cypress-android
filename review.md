# A second look at the app change

Read Dec 12, 2:46 PM Pacific, against `origin/main` (23,059 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The masthead badge now says 'new' for a count that is the unread total, while the regex right after still tests for 'N unread.' text, so the two disagree.  
  `<small>new</small></span>'}</header>${/^\d+`
