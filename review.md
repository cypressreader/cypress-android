# A second look at the app change

Read Dec 22, 8:26 AM Pacific, against `origin/main` (5,998 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** R.noClick is read from R without being shown as set anywhere in the change, so the guard likely never works (name looks invented).  
  `if(!R.noClick)advanceNext()},true);`
