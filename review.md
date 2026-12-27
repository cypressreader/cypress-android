# A second look at the app change

Read Dec 27, 10:36 AM Pacific, against `origin/main` (2,431 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The loop removes the last child while the list's top is above the limit, but removing the last item from a list set from the foot upward does not move its top downward, or may not change it, so it can strip every line down to one needlessly.  
  `while(l&&l.children.length>1&&l.getBoundingClientRect().top<lim)l.lastElementChild.remove()}`
- **Likely wrong:** The firstElementChild of the cover may not be the .we-ci element that has the padding-top rule, so the computed limit can be wrong or NaN, which makes the comparison false and the check silently never runs.  
  `lim=l&&b.getBoundingClientRect().top+parseFloat(getComputedStyle(b.firstElementChild).paddingTop)-1`
