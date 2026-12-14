# A second look at the app change

Read Dec 13, 6:07 PM Pacific, against `origin/main` (50,763 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The write helper is used as a promise (.then) but the old code called idbTx without using a return value; if idbTx returns undefined this throws a TypeError and the save path breaks.  
  `if(ok===null&&AC[l]===e){delete AC[l];document.querySelectorAll('#grid .card.rdp')`
- **Likely wrong:** The app's rule is that state uses aria-pressed; this replaces aria-pressed with role=switch/aria-checked on the toggle buttons.  
  `fb.setAttribute('role','switch');fb.setAttribute('aria-checked',String(fo));fb.textContent=fo?'On':'Off'`
- **Likely wrong:** State is expressed with aria-checked instead of the required aria-pressed.  
  `sp.setAttribute('role','switch');sp.setAttribute('aria-checked',String(so));sp.textContent=so?'On':'Off';`
- **Likely wrong:** The new site-sheet switches use role=switch/aria-checked rather than aria-pressed, breaking the state rule.  
  `b.setAttribute('role','switch');const lb=s.closest('.line')&&s.closest('.line').querySelector('.lb');`
