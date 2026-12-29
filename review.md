# A second look at the app change

Read Dec 29, 3:24 PM Pacific, against `origin/main` (8,856 characters added). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** Reader-visible text uses the word "free", which the app's wording rules forbid.  
  `class="lb">Open source licenses<small>The fonts and free software inside CyPress</small></span>`
- **Likely wrong:** The normal-style files are still the 400-weight static files but are now declared as a 200-900 variable range, so weights like 350 and 600 will be faked or wrong.  
  `4';font-style:normal;font-weight:200 900;font-display:swap;src:url(fonts/SourceSerif4-normal-400-latin-ext.woff2)`
- **Likely wrong:** If the fetch failed earlier, the error message is longer than 99 characters, so the cached-text check treats it as loaded and never retries.  
  `$('#licb').onclick=async()=>{$('#lic').showModal();const p=$('#licp');if(p.textContent.length>99)return;`
