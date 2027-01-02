# A second look at the app change

Read Jan 2, 9:43 AM Pacific, against `origin/main` (5,604 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The selector uses :has(), which the rules forbid in story-page CSS, and the :has() support it relies on is not guaranteed in the Android wrapper.  
  `:is(.atp,.abox:not(:has(>:only-child))):where(.atp),#dlg :is(.atp,.abox:not(:has(>:only-child))):where(.abox){display:grid`
- **Likely wrong:** The headline length comes from L.h||L.t, which may be empty or undefined; a zero length gives Infinity (fine) but undefined throws and sends the cover to the catch path, returning an empty cover.  
  `style="--wl:${Math.min(1,(72/(L.h||L.t).length)**.7).toFixed(2)}"`
- **Likely wrong:** atile no longer checks that AIC[c] exists, so an unknown category name renders the text 'undefined' inside the icon, and the letter fallback is gone.  
  `aria-hidden="true">${AIC[c]}</svg>';`
- **Likely wrong:** This hides the parent of #ok (the .row bar), but the CSS rule for hiding #ok was changed to .row[hidden], and the parent may be a shared container holding other controls like Cancel, which would vanish.  
  `$('#ok').parentNode.hidden=$('#ok').hidden=!q||list.length>0||isU||WS.q===q&&!!(WS.res&&WS.res.length)`
