# A second look at the app change

Read Dec 11, 2:08 AM Pacific, against `origin/main` (3,559 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The added text is placed after `return` with a comment before `;const`, and ago(d) probably already returns a string that may include 'ago', so readers may see 'ago ago'.  
  `ago(d)+' ago'/* type review 11, Dec 2026: beside '2-min read', a bare '1 min' read as a length too */;const`
