# A second look at the app change

Read Dec 27, 7:26 PM Pacific, against `origin/main` (1,825 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The reading time in RTL stories is rendered by Intl without the 'min read' meaning, and if rtlT(a.title) is true while the language falls back to 'ar' for Latin-digit locales the output may mix scripts; it also lacks any fallback if Intl unit style is unsupported on the older Android WebView, which   
  `new Intl.NumberFormat(rtlLg(a.title),{style:'unit',unit:'minute',unitDisplay:'long'}).format(m)`
