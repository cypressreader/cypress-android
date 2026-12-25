/* Runs before the app inside docs/demo.html. It makes the app a self-contained sample:
   everything stays in memory (nothing touches the visitor's own CyPress Reader data),
   the network is switched off, and the stories come from the made-up sample edition. */
(function () {
  var D = /*DATA*/null;
  var root = document.documentElement;
  root.classList.add('demo');

  /* 1. memory-only storage, and a hard stop if that could not be set up */
  function Mem() {
    var m = {};
    return {
      __mem: true,
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null; },
      setItem: function (k, v) { m[k] = String(v); },
      removeItem: function (k) { delete m[k]; },
      clear: function () { m = {}; },
      key: function (i) { return Object.keys(m)[i] || null; },
      get length() { return Object.keys(m).length; }
    };
  }
  ['localStorage', 'sessionStorage'].forEach(function (n) {
    try { Object.defineProperty(window, n, { configurable: true, value: Mem() }); } catch (e) {}
  });
  ['indexedDB', 'caches'].forEach(function (n) {
    try { Object.defineProperty(window, n, { configurable: true, value: undefined }); } catch (e) {}
  });
  try { delete Navigator.prototype.serviceWorker; } catch (e) {}
  try { if ('serviceWorker' in navigator) Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: undefined }); } catch (e) {}
  var ok = false;
  try { ok = window.localStorage && window.localStorage.__mem === true; } catch (e) {}
  if (!ok) {
    document.documentElement.innerHTML = '<body style="font:16px system-ui;padding:24px">The demo is not available in this browser.</body>';
    throw new Error('demo: memory storage could not be set up');
  }

  /* 2. the sample edition, served through the app's normal feed route */
  var NOW = Date.now();
  var AUTH = ['Mara Quill', 'Tom Ashby', 'Ines Varga', 'Leo Marsh', 'Priya Nand', 'Jonas Reed'];
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  /* the pictures are kept next to the demo: the magazine's own studio paintings where one fits the story (art-N.jpg), a flat drawing for the rest (art-N.svg) */
  var PAINTED = [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23], STUDIO = 'CyPress Studio · Made with AI';
  function isP(n) { return PAINTED.indexOf(n) > -1; }
  function artUrl(n) { return new URL('/demo/art-' + n + (isP(n) ? '.jpg' : '.svg'), location.href).href; }
  var NOTE = 'Sample story: invented for the CyPress Reader demo. It is not real news.';
  function inline(t) { return esc(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); }
  /* turns the story markup in scripts/demo-content.js into article HTML */
  function body(f, i) {
    return f.stories[i].body.split(/\n\s*\n/).map(function (blk) {
      blk = blk.trim();
      if (!blk) return '';
      if (blk.indexOf('## ') === 0) return '<h2>' + inline(blk.slice(3)) + '</h2>';
      if (blk.indexOf('> ') === 0) return '<blockquote>' + inline(blk.slice(2)) + '</blockquote>';
      var fg = blk.match(/^!(\d+)\s*\|\s*([\s\S]*)$/);
      if (fg) return '<figure><img src="' + artUrl(+fg[1]) + '" alt="' + esc(fg[2]) + '" width="1600" height="1000"><figcaption>' + inline(fg[2]) + '</figcaption></figure>';
      if (blk.indexOf('- ') === 0) return '<ul>' + blk.split('\n').map(function (l) { return '<li>' + inline(l.replace(/^-\s*/, '')) + '</li>'; }).join('') + '</ul>';
      return '<p>' + inline(blk.replace(/\n/g, ' ')) + '</p>';
    }).join('');
  }
  function words(f, i) { return f.stories[i].body.replace(/^!\d+\s*\|/gm, ' ').replace(/^(##\s|>\s|-\s)/gm, ' ').split(/\s+/).filter(Boolean).length; }
  function pic(fi, i) { return fi * 6 + i; }
  function feedXml(f, fi) {
    var items = f.stories.map(function (st, i) {
      var when = new Date(NOW - (i * 95 + fi * 31 + 18) * 60000).toUTCString();
      var link = 'https://' + f.id + '.demo.invalid/a/' + i;
      var art = st.lead === false ? '' : '<media:content url="' + artUrl(pic(fi, i)) + '" medium="image" type="image/' + (isP(pic(fi, i)) ? 'jpeg' : 'svg+xml') + '" width="1600" height="' + (isP(pic(fi, i)) ? 960 : 1000) + '"/>';
      return '<item><title>' + esc(st.t) + '</title><link>' + link + '</link><guid>' + link + '</guid><pubDate>' + when + '</pubDate>' +
        '<dc:creator>' + AUTH[st.by % AUTH.length] + '</dc:creator><category>' + esc(st.sec) + '</category>' +
        '<description>' + esc(st.s) + '</description>' + art + '</item>';
    }).join('');
    return '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>' + f.name + ' (sample)</title><link>https://' + f.id + '.demo.invalid/</link><description>' + f.cat + ' sample stories, made up for the demo</description>' + items + '</channel></rss>';
  }
  function articleHtml(f, i) {
    var st = f.stories[i], t = esc(st.t);
    var n = pic(D.feeds.indexOf(f), i), lead = st.lead === false ? '' : isP(n) ? '<figure><img src="' + artUrl(n) + '" alt="" width="1600" height="960"><figcaption>' + STUDIO + '</figcaption></figure>' : '<img src="' + artUrl(n) + '" alt="" width="1600" height="1000">';
    return '<!doctype html><html><head><title>' + t + '</title></head><body><article><h1>' + t + '</h1>' + lead + '<p><em>' + NOTE + '</em></p>' + body(f, i) + '<p><em>' + NOTE + '</em></p></article></body></html>';
  }
  function respond(host, path) {
    var fi = -1;
    D.feeds.forEach(function (f, k) { if (f.id === host) fi = k; });
    if (fi < 0) return new Response('', { status: 404 });
    var f = D.feeds[fi], m = path.match(/^a\/(\d+)/);
    if (m && f.stories[+m[1]]) return new Response(articleHtml(f, +m[1]), { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } });
    return new Response(feedXml(f, fi), { status: 200, headers: { 'content-type': 'application/rss+xml; charset=utf-8' } });
  }
  /* the World Edition: the same made-up stories, as an issue of the magazine */
  function editionJson() {
    var day = new Date(NOW), p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var ph = function (fi, i) { return { url: artUrl(pic(fi, i)), credit: 'sample picture', w: 1600, h: 1000, people: false, q: 5, focus: [50, 50], clear: ['logo', 'text', 'child', 'body', 'grief', 'mugshot'] }; };
    var paint = function (n) { return { url: artUrl(n), w: 1000, h: 600 }; };
    var secs = D.edition.map(function (s) {
      return { name: s[0], stories: s[1].map(function (r) {
        var f = D.feeds[r[0]], st = f.stories[r[1]];
        var it = { t: st.t, o: f.name, l: 'https://' + f.id + '.demo.invalid/a/' + r[1], dek: st.s, fmt: 'feature' }, n = pic(r[0], r[1]);
        if (st.lead !== false) { if (isP(n)) it.art = paint(n); else it.photo = ph(r[0], r[1]); }
        return it;
      }) };
    });
    var c = D.edition[0][1][0];
    return { format: 1, date: day.getFullYear() + '-' + p2(day.getMonth() + 1) + '-' + p2(day.getDate()), rev: day.toISOString(), issue: 1, sampled: D.feeds.length, sample: true,
      method: ['This is a sample issue. Its stories, names and pictures were all made up for the demo.', 'In the app, the World Edition is put together from real news twice a day.'],
      editions: [{ id: 'us', name: 'Sample Edition', regions: ['US'], fallback: true, cover: { lead: [0, 0], mood: 'ordinary', shape: 'arc', accent: null, tint: { g: '#07180f', a: '#c9a24a' }, photo: isP(pic(c[0], c[1])) ? null : ph(c[0], c[1]), draw: isP(pic(c[0], c[1])) ? paint(pic(c[0], c[1])) : null, logo: 'top' }, sections: secs }] };
  }
  var realFetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (input, init) {
    var u = typeof input === 'string' ? input : (input && input.url) || '';
    var d = u; try { d = decodeURIComponent(u); } catch (e) {}
    if (/world-edition\.json/.test(d)) return Promise.resolve(new Response(JSON.stringify(editionJson()), { status: 200, headers: { 'content-type': 'application/json' } }));
    var m = d.match(/https?:\/\/([a-z]+)\.demo\.invalid\/([^\s&"]*)/);
    if (m) return Promise.resolve(respond(m[1], m[2]));
    if (realFetch && (u.charAt(0) === '/' || u.indexOf(location.origin) === 0 || u.indexOf('data:') === 0 || u.indexOf('blob:') === 0)) return realFetch(input, init);
    return Promise.reject(new TypeError('The demo works offline'));
  };

  /* 3. the starting state: opens on The Daily, no setup screens */
  var seed = {
    feeds: D.feeds.map(function (f, i) { return { id: 'f' + i, title: f.name + ' (sample)', url: 'https://' + f.id + '.demo.invalid/feed', folder: '' }; }),
    folders: [], sel: 'today', scroll: 'pages', ver: D.ver, smn: 1, intro: false, setall: 1, theme: 'halcyon', cvs: 'auto', tips: {}
  };
  seed.rt = {};
  D.feeds.forEach(function (f) { f.stories.forEach(function (st, i) { seed.rt['https://' + f.id + '.demo.invalid/a/' + i] = Math.max(1, Math.round(words(f, i) / 230)); }); });
  (D.tipKeys || []).forEach(function (k) { seed.tips[k] = 1; });
  window.localStorage.setItem('folio', JSON.stringify(seed));

  /* 4. nothing leaves the demo: outside links and windows just explain that this is a demo */
  function note() { try { if (window.toast) window.toast('This is a demo. Get CyPress Reader to read the real thing.'); } catch (e) {} }
  function isDemoHost(h) { try { return /\.demo\.invalid$/.test(new URL(h, location.href).hostname); } catch (e) { return false; } }
  /* links to real outside sites are stopped before anything else sees them */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/^(https?:|mailto:|tel:)/i.test(h) && h.indexOf(location.origin) !== 0 && !isDemoHost(h)) { e.preventDefault(); e.stopPropagation(); note(); }
  }, true);
  /* story links point at the sample sites: the app opens those in its own reader, and if it does not, nothing may navigate away */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || !isDemoHost(a.getAttribute('href') || '')) return;
    if (!e.defaultPrevented) { e.preventDefault(); note(); }
  }, false);
  window.open = function () { note(); return null; };
  /* say clearly, once the app is up, that nothing here is real news */
  window.addEventListener('load', function () { setTimeout(function () { try { if (window.toast) window.toast('Demo: these are made-up sample stories, not real news.'); } catch (e) {} }, 2500); });
})();
