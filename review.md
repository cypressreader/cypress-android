# A second look at the app change

Read Dec 10, 2:24 AM Pacific, against `origin/main` (1,243 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The clip-path line is cut off: the closing text of inset(0 -100vmax -16px) leaves the earlier inset( with a stray pasted value, and container-type:scroll-state is declared on the same element that the @container rule then styles, so the stuck query never matches its own pseudo-element's container an  
  `-100vmax -16px);container-type:scroll-state}`
- **Likely wrong:** cqi units only resolve against a container ancestor; without a size container they fall back to the small viewport, so lead headlines may be sized wrong.  
  `h3{font-size:calc(clamp(1.65rem,7.2cqi,2rem)*var(--csz,1))!important;line-height:1.08!important;letter-spacing:-.015em}}`
- **Likely wrong:** cqi units need a size container ancestor; if none exists the headline size is computed from the wrong base and may be wrong.  
  `h3{font-size:calc(clamp(1.75rem,7.6cqi,2.4rem)*var(--csz,1))!important;line-height:1.06!important;max-width:none;margin:4px`
