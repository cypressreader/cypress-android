# A second look at the app change

Read Dec 29, 11:34 AM Pacific, against `origin/main` (46,349 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Will break:** The template literal is mixed with single-quote string concatenation, so the text '+rtlLg(a.title)+' is printed literally into the class attribute and the lang is wrong/broken markup.  
  `rtl" lang="'+rtlLg(a.title):''}">${(()=>{`
- **Likely wrong:** The argument was inverted from !am to am, so the morning and evening artwork are swapped.  
  `${edArtSvg(am)}</div><div`
