# A second look at the app change

Read Dec 27, 3:23 PM Pacific, against `origin/main` (50,222 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Entries such as 'us':'U.S.' and 'u.s.':'U.S.' are fine, but the label for 'uk' maps to 'U.K.' while the SECOK fallback uppercases words by regexp (e.g. 'middle east' stays) — and `secT(x)` may return undefined for a missing section, so `.trim()` can throw.  
  `const SECL={'':'','tech':'Technology','elections':'Politics','election':'Politics','sport':'Sports'`
