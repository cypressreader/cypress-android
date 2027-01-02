# A second look at the app change

Read Jan 2, 8:11 AM Pacific, against `origin/main` (4,993 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Uses :has() in CSS for the Add a site dialog, which breaks the rule against :has() in story-page CSS and is unsupported on older Android WebViews.  
  `:is(.atp,.abox:not(:has(>:only-child))):where(.atp),#dlg :is(.atp,.abox:not(:has(>:only-child))):where(.abox){display:grid`
- **Likely wrong:** Hiding #ok's parentNode may hide the whole form (#frm or the dialog container) rather than just the row, making the dialog content disappear.  
  `$('#ok').parentNode.hidden=$('#ok').hidden=!q||list.length>0`
