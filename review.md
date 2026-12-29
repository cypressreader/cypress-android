# A second look at the app change

Read Dec 28, 7:27 PM Pacific, against `origin/main` (683 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** undo now dereferences hs without checking it exists (it only guards on im), so it throws if hs is null or undefined, and a throw here leaves the layout half-restored.  
  `hs.style.removeProperty('--gh');hs.style.removeProperty('--dh')}};`
- **Likely wrong:** hs is used with no null check, and objectFit is now set to cover only when the mode is not 'glow', so in glow mode the photo is not cropped as before, which contradicts the earlier undo/shrink behavior.  
  `hs.style.setProperty('--gh',h+'px');hs.style.setProperty('--dh',h+'px');if(hs.dataset.m!=='glow')im.style.objectFit='cover';`
