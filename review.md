# A second look at the app change

Read Dec 8, 4:34 PM Pacific, against `origin/main` (10,589 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** The extra opening brace creates a bare block that is closed early, so the handler's braces and parentheses no longer match and the script has a syntax error.  
  `$('#pop').addEventListener('click',e=>{{const cf=e.target.closest&&e.target.closest('[data-ccf]');`
- **Likely wrong:** The None chip's template literal is built with mismatched nested quotes and backticks, which makes the surrounding template string malformed and may break the whole script.  
  `class="chip${fv===''&&!so?' on':''}" data-fo=""${soc?' data-socno="${esc(x.u)}"':''} aria-pressed="${fv===''&&!so}">None</button>`
