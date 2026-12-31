()=>{document.querySelectorAll('#grid .fd-deck').forEach(e=>{const s=e.querySelector('i').textContent.trim().replace(/^the\s+/i,'');e.dataset.l=s[0].toUpperCase()});
document.querySelectorAll('#grid .pw.tr').forEach(e=>{const m=e.textContent.match(/\d+/);if(m)e.textContent=`Also on ${m[0]} other ${m[0]==1?'site':'sites'}`})}
