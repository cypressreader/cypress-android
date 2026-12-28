# A second look at the app change

Read Dec 27, 6:46 PM Pacific, against `origin/main` (1,534 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Reading time for RTL stories is formatted in the reader's own language, but `m` may be a string (it is concatenated with '-min read' in the other branch), and rtlLg returns a language that may not support unit formatting, giving wrong or odd output.  
  `new Intl.NumberFormat(rtlLg(a.title),{style:'unit',unit:'minute',unitDisplay:'long'}).format(m)`
