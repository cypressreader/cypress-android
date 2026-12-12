# A second look at the app change

Read Dec 12, 12:58 PM Pacific, against `origin/main` (10,948 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Undo restores a backup of JSON.stringify(S) (full library inline) after libDrop() but the code reloading calls libJoin with S._split missing, which is fine; however the restore path in the backup import sets 'folio' to d (no _split) after libDrop, fine, but folio-prev was saved with S that may alrea  
  `libDrop();localStorage.setItem('folio',prev);localStorage.removeItem('folio-prev')`
- **Likely wrong:** The replacement object for the library string only has length; if later code uses lf as a string (e.g. slice or parse) it will fail, and the size now omits the four split parts when LIBSZ is not yet set.  
  `lf={length:LIBSZ||(localStorage.getItem('folio')||'').length};let`
- **Likely wrong:** If the site's color has an alpha or non-hex form, rgb values may be fractional or out of range, and #fscol keeps the previous site's color when r is null, showing the wrong color for this site.  
  `if(r)$('#fscol').value='#'+r.slice(0,3).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')`
- **Likely wrong:** The ::after is positioned against .star but only list-row stars are set position:relative, so on other cards the 48px tap area attaches to a different ancestor and can cover the card.  
  `html .star::after{content:'';position:absolute;left:50%;top:50%;width:48px;height:48px;transform:translate(-50%,-50%)}`
