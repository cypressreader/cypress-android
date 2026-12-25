# A second look at the app change

Read Dec 25, 10:58 AM Pacific, against `origin/main` (408,952 characters added; ONLY THE FIRST PART was read, the change is too big for one look). These are things to look at, not verdicts: each one quotes the added text it is about.

- **Likely wrong:** __CYB is set to an empty string, so __cyBad returns immediately and the fault-counting and last.html fallback described in the comment never run.  
  `window.__CYB='';window.__cyBad=function(){if(!window.__CYB||window.__cyCounted)return;`
- **Likely wrong:** The new cook-mode dialog is created without role="dialog", which the app's rules require for all dialogs.  
  `d=document.createElement('dialog');d.id='cook';d.setAttribute('aria-labelledby','cook-t');`
- **Likely wrong:** Offline mode blocks every cross-origin fetch, including the app's own helper and relay requests and local file URLs in the Android wrapper, so features that must work offline (paper files via convertFileSrc, saved text) may break.  
  `if(S.offline&&/^https?:/i.test(l)&&new URL(l).origin!==location.origin)return Promise.reject(new TypeError('Offline mode'))`
- **Likely wrong:** A CSP meta added at run time cannot be removed, and it blocks the Android wrapper's capacitor/file image sources, so pictures and audio stored on the phone may not display after turning Offline mode on.  
  `m.content="img-src 'self' data: blob:; media-src 'self' data: blob:; frame-src 'self' data: blob:";`
- **Likely wrong:** savedView may be referenced before it is defined in this part of render, which would throw a ReferenceError and blank the list.  
  `if(S.hideRead&&!savedView&&!q)cur=cur.filter(a=>!S.read[a.link]);`
