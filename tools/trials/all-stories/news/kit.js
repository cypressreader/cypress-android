/* mount(html): puts a design between the app's own top bar and tabs. esc() before printing any story text. */
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const night=v=>document.documentElement.toggleAttribute('data-dark',!!v);
const site=v=>document.documentElement.toggleAttribute('data-site',!!v);if(/dark/.test(location.hash))night(1);if(/site/.test(location.hash))site(1);addEventListener('message',e=>{if(e.data&&'dark' in e.data)night(e.data.dark)});
function mount(h){document.body.innerHTML='<div class="top"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>All Stories<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/></svg></div>'+h+'<div class="tabs"><span>The Daily</span><span>World Edition</span><b>All Stories</b><span>Saved</span><span>Search</span></div>'}
