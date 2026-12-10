# A second look at the app change

Read Dec 10, 8:36 AM Pacific, against `origin/main` (1,684 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The clip-path inset (0 -100vmax -16px) is missing its closing parts and the `0 -100vmax` order is inconsistent with the earlier value; more importantly, container-type:scroll-state on the sticky element makes it query itself, but the @container rule styles its own ::after, which cannot match because  
  `-100vmax -16px);container-type:scroll-state}`
- **Likely wrong:** The ::after is absolutely positioned but .bmseg.dtabs is not shown to be positioned (sticky is assumed), and a container query on the element itself never applies to its own pseudo-element, so the fade will not show.  
  `@container scroll-state(stuck:top){.bmseg.dtabs::after{content:'';position:absolute;`
