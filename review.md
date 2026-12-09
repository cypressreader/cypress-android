# A second look at the app change

Read Dec 8, 4:32 PM Pacific, against `origin/main` (10,299 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** The click handler opens an extra block with '{{' and the closing braces '}}' only cover the inner block, so the handler's brackets do not balance and the script fails to parse.  
  `$('#pop').addEventListener('click',e=>{{const cf=e.target.closest&&e.target.closest('[data-ccf]');`
