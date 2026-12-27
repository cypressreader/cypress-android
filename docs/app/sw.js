/* CyPress web app: keeps the app itself available offline. Feeds are never cached here. */
const V = 'cyp-web-16';
/* deep dive 3: './' only; an 'index.html' copy doubled the 2.6 MB app and was never refreshed */
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'icon-mono-512.png'];
/* one missing icon must not stop the offline copy from installing */
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting())); });
/* the bundled fonts never change: they move to the new cache before the old one is deleted, so an update never re-downloads them or leaves them missing offline */
const keepFonts = async k => { try { const o = await caches.open(k), n = await caches.open(V); for (const q of await o.keys()) if (/\/fonts\//.test(q.url) && !(await n.match(q))) { const m = await o.match(q); if (m) await n.put(q, m); } } catch (e) {} };
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k.startsWith('cyp-web')).map(k => keepFonts(k).then(() => caches.delete(k))))).then(() => self.clients.claim())); });
/* the background check asks "changed since my copy?" (ETag / Last-Modified): an unchanged app answers 304 with no body
   instead of the whole file; only a real change is downloaded and compared. The version it carries is kept beside it
   (VER), so the page asks the worker "which version is saved?" instead of reading or downloading 3 MB itself (x26) */
const VER = new URL('__ver', self.registration.scope).href;
const verOf = t => (t.match(/const APP_VERSION='([^']+)'/) || [])[1] || '';
const pull = (r, k0) => caches.open(V).then(async c => {
    const old = await c.match(k0), et = old && old.headers.get('ETag'), lm = old && old.headers.get('Last-Modified');
    const res = await fetch(et || lm ? new Request(r.url, { headers: et ? { 'If-None-Match': et } : { 'If-Modified-Since': lm }, cache: 'no-store' }) : r);
    if (res.status === 304 && old) return old;
    /* a redirect (captive portal, sign-in page) or a cross-origin answer must never replace the saved app */
    if (!res.ok || res.redirected || res.type !== 'basic') throw 0;
    const fresh = res.clone();
    let changed = false, v = '';
    /* the page itself must really be the app, not an error or placeholder page served with 200 */
    if (/index\.html$|\/$/.test(k0.url)) {
      const y = await res.clone().text();
      if (!y.includes('const APP_VERSION=')) throw 0;
      v = verOf(y);
      if (old) { try { changed = (await old.clone().text()) !== y; } catch (e) {} }
    }
    await c.put(k0, fresh).catch(() => {});
    /* the magazine's drawings: about three issues' worth are kept (the oldest saved go first); they used to pile up until the next app version */
    if (/\/we-art\//.test(k0.url)) { try { const ks = (await c.keys()).filter(q => /\/we-art\//.test(q.url)); for (const q of ks.slice(0, Math.max(0, ks.length - 72))) await c.delete(q); } catch (e) {} }
    if (v) await c.put(VER, new Response(v)).catch(() => {});
    if (changed) self.clients.matchAll({ type: 'window' }).then(cs => cs.forEach(w => w.postMessage({ type: 'update-ready', v })));
    return res;
  });
/* the page's "is there a newer version?": refresh the saved app (a 304 when nothing changed), then answer with its version */
self.addEventListener('message', e => {
  if (!e.data || e.data.type !== 'check' || !e.source) return;
  const k0 = new Request(new URL(self.registration.scope).href);
  e.waitUntil(pull(new Request(k0.url, { cache: 'no-store' }), k0).catch(() => {}).then(async () => {
    const c = await caches.open(V);
    let m = await c.match(VER), v = m ? await m.text() : '';
    /* a copy saved before VER existed: read its version once, here, off the page's thread */
    if (!v) { const p = await c.match(k0); if (p) { v = verOf(await p.text()); if (v) await c.put(VER, new Response(v)).catch(() => {}); } }
    e.source.postMessage({ type: 'ver', v });
  }).catch(() => {}));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), base = new URL(self.registration.scope).pathname;
  /* the bundled fonts never change: answer from the phone, fetch only the first time
     (the app no longer asks Google for site icons, so that cache is gone; the old one is deleted on activate) */
  if (r.method === 'GET' && u.origin === location.origin && u.pathname.startsWith(base + 'fonts/')) {
    e.respondWith(caches.open(V).then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()).catch(() => {}); return res; }))));
    return;
  }
  /* the magazine's drawings have unique names and never change: the saved copy answers and the network is not asked again (the saved set is trimmed in pull()) */
  if (r.method === 'GET' && u.origin === location.origin && u.pathname.startsWith(base + 'we-art/')) {
    const k = new Request(u.origin + u.pathname);
    e.respondWith(caches.open(V).then(c => c.match(k).then(m => m || pull(r, k))).catch(() => fetch(r)));
    return;
  }
  if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(base)) return;
  /* the app's own "is there a newer version?" check asks with cache:'no-store': it must see the network, not the saved copy */
  if (r.cache === 'no-store') return;
  /* every shortcut (?view=today, ?view=brief…) is the same page, and query strings never change a file: one cached copy per path */
  const k0 = (r.mode === 'navigate' && (u.pathname === base || u.pathname === base + 'index.html')) ? new Request(u.origin + base) : new Request(u.origin + u.pathname);
  /* only a page asked for by the browser falls back to the saved app; a data file the app asks for (world-edition.json) must not be answered with the app's own HTML */
  const cached = () => caches.match(k0).then(m => m || (r.mode === 'navigate' ? caches.match('./').then(x => x || caches.match('index.html')) : null));
  /* shell first: the saved copy answers at once, the network copy refreshes the cache in the background;
     when a different index.html lands, open pages are told so the "new version" bar can show */
  const net = pull(r, k0);
  /* nothing saved yet and the answer was refused for saving: show the network answer as the browser would */
  e.respondWith(cached().then(m => m || net).catch(() => cached().then(m => m || fetch(r))));
  e.waitUntil(net.catch(() => {}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const u = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ('focus' in c) return c.focus();
    return self.clients.openWindow ? self.clients.openWindow(u) : null;
  }));
});
