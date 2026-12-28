# A second look at the app change

Read Dec 27, 5:13 PM Pacific, against `origin/main` (50,944 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** The warm-up checks `!srch.classList.contains('open')`, but `srch` is not shown and looks like a misspelling of a defined name, so the check can throw a ReferenceError.  
  `const awOk=()=>{const m=$('main'),h=document.documentElement.classList;return S.sel==='today'&&!document.hidden`
- **Likely wrong:** `grew` is assigned without any visible declaration here; in strict mode this throws ReferenceError and breaks the edition build.  
  `if(!ed.lk&&!now.some(a=>S.read[a.link])&&($('main')||{scrollTop:0}).scrollTop<60){grew=1;ed.ln=null}`
- **Likely wrong:** The replacement text uses a `{mt}` placeholder that the old template never supplied, so readers may see the literal "{mt}".  
  `{id:'b4',t:'About {mt} in all.',ok:x=>x.n<=2}`
