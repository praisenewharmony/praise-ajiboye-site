/* Site content layer.
   Visitors: applies the owner's saved edits before the page scripts run.
   Owner (?edit=1, signed in): turns the page into an editor. */
(function () {
  'use strict';
  var SB_URL = 'https://hpmpnpbgtdcrtqatjrci.supabase.co';
  var SB_KEY = 'sb_publishable_xfdnWLqb0QaBBbNm8BTFNQ_99TcAWU1';
  var d = document;
  var EDIT = /[?&]edit=1/.test(location.search);
  var INLINE = { B: 1, STRONG: 1, I: 1, EM: 1, BR: 1, SPAN: 1, A: 1, SMALL: 1, U: 1, SUP: 1, SUB: 1 };
  var SKIP = { SCRIPT: 1, STYLE: 1, svg: 1, SVG: 1, BUTTON: 1, INPUT: 1, TEXTAREA: 1, SELECT: 1, NOSCRIPT: 1, IMG: 1, FORM: 1 };
  // repeating items the owner can move, duplicate and delete
  var CARD = '.pcards > .pc, .desks > .dk, .lately > li, .meetq > li, .mottos > li, .life > .lc, .traits > li, .facts > li, .mqrow > .mqi, .charts > .chart, .filmrow > a, .h7row > .h7c, .rz-job, .rz-list > li, .rz-sk > div, .seeallrow > a, .tile, .bc, .ldoc, .cs, .rows > li, .approach-steps > li, .ptrack > li, .jr, .cert, .edu > p, .rdoc, .steps > li, .results > div, .fq > div, .tags > span, .chips > span, .awards > .aw, .fcol > a, .links > a, .ctas > a, .hcta > a, .samplegrid > a';
  var MANAGED = '.ngrid, .vgrid';

  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
  function scopeOf(el) { var s = el.closest('section[id],footer,header'); return s ? (s.id || s.tagName.toLowerCase()) : 'page'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  // ---------- sanitisers ----------
  function okUrl(v) { v = String(v).trim(); if (/^(https?:|mailto:|tel:|#|\/)/i.test(v)) return true; return !/^[a-z][a-z0-9+.\-]*:/i.test(v); }
  function clean(node) { // inline text only
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) return;
      if (n.nodeType !== 1) { node.removeChild(n); return; }
      if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|SVG|IMG|LINK|META)$/i.test(n.tagName)) { node.removeChild(n); return; }
      clean(n);
      if (!INLINE[n.tagName]) {
        var frag = d.createDocumentFragment();
        if (/^(DIV|P)$/.test(n.tagName) && n.previousSibling) frag.appendChild(d.createElement('br'));
        while (n.firstChild) frag.appendChild(n.firstChild);
        node.replaceChild(frag, n); return;
      }
      Array.prototype.slice.call(n.attributes).forEach(function (a) {
        var k = a.name.toLowerCase();
        if (k === 'class') { stripCls(n); return; }
        if (n.tagName === 'A' && k === 'href' && okUrl(a.value)) return;
        if (n.tagName === 'A' && (k === 'target' || k === 'rel')) return;
        n.removeAttribute(a.name);
      });
    });
  }
  function stripCls(n) { if (!n.classList) return; Array.prototype.slice.call(n.classList).forEach(function (c) { if (/^cms-/.test(c)) n.classList.remove(c); }); if (!n.classList.length) n.removeAttribute('class'); }
  function sanitize(html) { var t = d.createElement('template'); t.innerHTML = String(html); clean(t.content); var w = d.createElement('div'); w.appendChild(t.content); return w.innerHTML.replace(/(<br>\s*)+$/i, '').trim(); }
  function cleanRich(node) { // whole cards: structure allowed, nothing executable
    Array.prototype.slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) return;
      if (n.nodeType !== 1) { node.removeChild(n); return; }
      var tag = n.tagName.toUpperCase();
      if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|LINK|META|BASE|FORM|INPUT|TEXTAREA|SELECT|FOREIGNOBJECT|ANIMATE|SET|USE)$/.test(tag) || tag.indexOf(':') > -1) { node.removeChild(n); return; }
      Array.prototype.slice.call(n.attributes).forEach(function (a) {
        var k = a.name.toLowerCase(), v = a.value;
        if (k.indexOf('on') === 0 || k === 'srcdoc' || k === 'contenteditable' || k === 'spellcheck' || k.indexOf('data-cms') === 0) { n.removeAttribute(a.name); return; }
        if ((k === 'href' || k === 'src' || k === 'xlink:href' || k === 'action' || k === 'formaction' || k === 'poster') && !okUrl(v)) { n.removeAttribute(a.name); return; }
        if (k === 'style' && /url\s*\(|expression|javascript:|@import/i.test(v)) n.removeAttribute(a.name);
      });
      stripCls(n);
      cleanRich(n);
    });
  }
  function sanitizeRich(html) { var t = d.createElement('template'); t.innerHTML = String(html); cleanRich(t.content); var w = d.createElement('div'); w.appendChild(t.content); return w.innerHTML; }

  // ---------- page model (built on the untouched page) ----------
  var keyed = [], imgs = [], regions = [], seen = {};
  function uniq(k) { seen[k] = (seen[k] || 0) + 1; return seen[k] > 1 ? k + '~' + seen[k] : k; }
  function isTextBlock(el) {
    if (!norm(el.textContent)) return false;
    var all = el.getElementsByTagName('*');
    for (var i = 0; i < all.length; i++) if (!INLINE[all[i].tagName]) return false;
    return true;
  }
  function isGroup(el) { if (!el.firstElementChild) return false; for (var n = el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && norm(n.nodeValue)) return false; return true; }
  function skip(el) {
    return SKIP[el.tagName] || el.getAttribute('aria-hidden') === 'true' || el.hasAttribute('data-noedit') || el.id === 'pal' || el.id === 'side' || el.id === 'qbar' || el.id === 'forbar' || (el.classList && (el.classList.contains('prog') || el.classList.contains('mock')));
  }
  function walk(el) {
    if (skip(el)) return;
    if (isTextBlock(el) && el.tagName !== 'BODY' && el.tagName !== 'MAIN' && el.tagName !== 'SECTION' && !isGroup(el)) {
      el._k = uniq(scopeOf(el) + ':' + hash(norm(el.textContent))); el._o = el.innerHTML; el._h = el.tagName === 'A' ? el.getAttribute('href') : null; keyed.push(el); return;
    }
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) walk(c);
  }
  function regionOf(el) { // outermost list container that holds this element
    var r = null;
    for (var p = el; p && p !== d.body; p = p.parentElement) if (p._rk) r = p;
    return r;
  }
  function findRegions() {
    var cnt = {};
    each(d.querySelectorAll(CARD), function (c) {
      var p = c.parentElement; if (!p || p._rk || p.closest(MANAGED) || p.matches(MANAGED) || p.closest('#side,#pal')) return;
      var base = 'r:' + scopeOf(p) + ':' + (p.classList[0] || p.tagName.toLowerCase()); cnt[base] = (cnt[base] || 0) + 1;
      p._rk = cnt[base] > 1 ? base + '~' + cnt[base] : base;
    });
    each(d.querySelectorAll('*'), function (p) { if (p._rk && !regionOf(p.parentElement || d.body)) regions.push(p); });
  }

  var content = {};
  function paras(body) { return String(body || '').split(/\n\s*\n/).map(norm).filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); }
  function applyAll(c) {
    content = c || {};
    var main = d.querySelector('main'), lay = content.layout || {};
    if (main && Array.isArray(lay.order)) lay.order.forEach(function (id) { var s = d.getElementById(id); if (s && s.parentElement === main && s.tagName === 'SECTION') main.appendChild(s); });
    each(d.querySelectorAll('main section[id]'), function (s) { s.classList.toggle('cms-hidden', (lay.hidden || []).indexOf(s.id) > -1); });
    findRegions();
    var rg = content.regions || {};
    regions.forEach(function (p) { if (rg[p._rk] != null) p.innerHTML = sanitizeRich(rg[p._rk]); });
    walk(d.body);
    each(d.querySelectorAll('main img, header img'), function (im) { if (im.closest('[aria-hidden="true"]') && !im.closest('.hfig')) return; im._src = im.getAttribute('src'); imgs.push(im); });
    var t = content.text || {}, hr = content.hrefs || {}, im2 = content.images || {}, links = content.links || {};
    keyed.forEach(function (el) {
      if (t[el._k] != null && !regionOf(el)) el.innerHTML = sanitize(t[el._k]);
      if (hr[el._k] != null && el.tagName === 'A' && okUrl(hr[el._k])) el.setAttribute('href', hr[el._k]);
    });
    imgs.forEach(function (i2) { var u = im2[i2._src]; if (u && /^https:\/\//.test(u)) { i2.removeAttribute('srcset'); i2.src = u; } });
    if (links.resume && /^https:\/\//.test(links.resume)) each(d.querySelectorAll('a[href$="resume.pdf"]'), function (a) { a.href = links.resume; });
    var ng = d.querySelector('#notebook .ngrid');
    if (ng && Array.isArray(content.notebook)) {
      var built = {}; [].forEach.call(ng.querySelectorAll('.nb.ess'), function (el) { built[el.id] = el.outerHTML; });
      ng.innerHTML = content.notebook.map(function (n) { if (built['note-' + n.id]) return built['note-' + n.id]; return '<article class="nb" id="note-' + esc(n.id) + '"><p class="nk">' + esc(n.category) + '</p><h3>' + esc(n.title) + '</h3>' + paras(n.body) + '</article>'; }).join('');
    }
    var vg = d.querySelector('#voices .vgrid');
    if (vg && Array.isArray(content.testimonials)) {
      vg.innerHTML = content.testimonials.map(function (q) { return '<figure class="vq"><blockquote><p>' + esc(q.quote) + '</p></blockquote><figcaption><span class="vi" aria-hidden="true">' + esc((q.name || '?').charAt(0)) + '</span><span>' + esc(q.name) + (q.title ? '<small class="vt">' + esc(q.title) + '</small>' : '') + '</span></figcaption></figure>'; }).join('');
    }
    if (ng) ng.setAttribute('data-managed', 'Blog'); if (vg) vg.setAttribute('data-managed', 'Testimonials');
  }
  var st = d.createElement('style');
  st.textContent = 'body:not(.cms-edit) .cms-hidden{display:none!important}.vt{display:block;font-weight:400;font-size:14px;opacity:.75}';
  d.head.appendChild(st);

  if (window.__CMS) applyAll(window.__CMS);
  else { // static fallback (no server-side content): best effort after load
    applyAll({});
    if (!EDIT) fetch(SB_URL + '/rest/v1/site_content?select=key,value', { headers: { apikey: SB_KEY } }).then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
      var c = {}; rows.forEach(function (r) { c[r.key] = r.value; });
      var t = c.text || {}; keyed.forEach(function (el) { if (t[el._k] != null && d.body.contains(el)) el.innerHTML = sanitize(t[el._k]); });
    }).catch(function () { });
  }
  if (!EDIT) return;
  if (!window.__CMS_EDIT) { location.href = '/admin'; return; }

  // =====================================================================
  // editor (owner only)
  // =====================================================================
  function script(src) { return new Promise(function (ok, no) { var s = d.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; d.head.appendChild(s); }); }
  script('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2').then(function () {
    var sb = window.supabase.createClient(SB_URL, SB_KEY);
    return sb.auth.getSession().then(function (r) {
      if (!r.data.session) { location.href = '/admin'; return; }
      return sb.rpc('is_site_admin').then(function (a) { if (a.data !== true) { location.href = '/admin'; return; } start(sb); });
    });
  }).catch(function () { location.href = '/admin'; });

  function start(sb) {
    var dirty = false, dirtyR = [], images = Object.assign({}, content.images || {}), hrefs = Object.assign({}, content.hrefs || {});
    var css = d.createElement('style');
    css.textContent = [
      'body.cms-edit{padding-bottom:110px}',
      'body.cms-edit .cms-hidden{opacity:.3}',
      'body.cms-edit [contenteditable=true]{outline:1px dashed transparent;outline-offset:3px;border-radius:4px;transition:outline-color .15s;cursor:text;min-width:1ch}',
      'body.cms-edit [contenteditable=true]:hover{outline-color:#C5AA7D}body.cms-edit [contenteditable=true]:focus{outline:2px solid #7A6238;background:rgba(197,170,125,.14)}',
      'body.cms-edit main img,body.cms-edit .hfig img{cursor:pointer}body.cms-edit main img:hover,body.cms-edit .hfig img:hover{outline:3px solid #C5AA7D;outline-offset:-3px}',
      'body.cms-edit [data-managed]{position:relative;outline:2px dashed #C5AA7D;outline-offset:8px}',
      'body.cms-edit [data-managed]::before{content:"Edit these in Admin \\2192  " attr(data-managed);position:absolute;top:-34px;left:0;font:500 13px Inter,system-ui,sans-serif;background:#191C20;color:#fff;padding:4px 10px;border-radius:6px;z-index:5}',
      '.cms-ui{font:500 13.5px Inter,system-ui,sans-serif;color:#fff}',
      '.cms-tb{position:fixed;z-index:9998;display:none;gap:2px;background:#191C20;border-radius:9px;padding:4px;box-shadow:0 10px 24px -8px rgba(0,0,0,.5)}',
      '.cms-tb button,.cms-pop button{font:inherit;color:#fff;background:transparent;border:0;border-radius:6px;padding:6px 9px;cursor:pointer;white-space:nowrap}',
      '.cms-tb button:hover,.cms-pop button:hover{background:rgba(255,255,255,.16)}',
      '.cms-pop{position:fixed;z-index:9999;display:none;align-items:center;gap:6px;background:#191C20;border-radius:10px;padding:8px;box-shadow:0 10px 24px -8px rgba(0,0,0,.5);max-width:calc(100vw - 16px)}',
      '.cms-pop input[type=text]{font:400 14px Inter,system-ui,sans-serif;width:300px;max-width:46vw;padding:7px 9px;border-radius:7px;border:1px solid #555;background:#fff;color:#191C20}',
      '.cms-pop .cms-go,.cms-bar .cms-go{background:#C5AA7D;color:#191C20}',
      '.cms-bar{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9997;display:flex;align-items:center;gap:10px;background:#191C20;border-radius:14px;padding:10px 12px 10px 18px;font-size:14.5px;box-shadow:0 18px 40px -12px rgba(0,0,0,.5);width:max-content;max-width:calc(100vw - 24px);flex-wrap:wrap}',
      '.cms-bar span{margin-right:6px}.cms-bar button,.cms-bar a{font:inherit;border-radius:9px;border:1px solid rgba(255,255,255,.3);background:transparent;color:#fff;padding:8px 13px;cursor:pointer;text-decoration:none}',
      '.cms-bar select{font:inherit;border-radius:9px;border:1px solid rgba(255,255,255,.3);background:#191C20;color:#fff;padding:8px 10px}.cms-bar .cms-go{border-color:#C5AA7D}.cms-bar button[disabled]{opacity:.45;cursor:default}'
    ].join('\n');
    d.head.appendChild(css);
    d.body.classList.add('cms-edit');

    function ui(cls, html) { var e = d.createElement('div'); e.className = 'cms-ui ' + cls; e.setAttribute('data-noedit', ''); e.innerHTML = html; d.body.appendChild(e); return e; }
    var bar = ui('cms-bar', '<select id="cms-pg" aria-label="Page to edit"></select><span id="cms-s">Click text to edit. Click an image to replace it. Hover a card to move, copy or delete it.</span><button type="button" class="cms-go" id="cms-save" disabled>Save changes</button><button type="button" id="cms-undo" disabled>Discard</button><a href="/admin">Admin</a><a id="cms-view" href="/">View page</a>');
    var tb = ui('cms-tb', '<button type="button" data-a="up" title="Move earlier">↑</button><button type="button" data-a="down" title="Move later">↓</button><button type="button" data-a="dup">Duplicate</button><button type="button" data-a="del">Delete</button><button type="button" data-a="reset" title="Put this whole list back to the original">Reset list</button>');
    var pop = ui('cms-pop', '<span>Link</span><input type="text" id="cms-href" aria-label="Link address" placeholder="https://… or #section"><button type="button" class="cms-go" data-a="ok">Apply</button><button type="button" data-a="file">Upload a file</button><button type="button" data-a="x" aria-label="Close">✕</button>');
    var PG = [['/', 'Home'], ['/about', 'About'], ['/work', 'Work'], ['/case-studies', 'Case studies'], ['/approach', 'Approach'], ['/blog', 'Blog'], ['/presentations', 'Presentations'], ['/resume', 'Résumé'], ['/contact', 'Contact']];
    var pgSel = bar.querySelector('#cms-pg');
    PG.forEach(function (x) { var o = d.createElement('option'); o.value = x[0]; o.textContent = 'Page: ' + x[1]; if (location.pathname.replace(/\/$/, '') === x[0].replace(/\/$/, '')) o.selected = true; pgSel.appendChild(o); });
    pgSel.addEventListener('change', function () { location.href = pgSel.value + '?edit=1'; });
    var sEl = bar.querySelector('#cms-s'), saveB = bar.querySelector('#cms-save'), undoB = bar.querySelector('#cms-undo');
    bar.querySelector('#cms-view').href = location.pathname;
    function isUI(n) { return n && n.closest && n.closest('.cms-ui'); }
    function mark(msg) { dirty = true; saveB.disabled = false; undoB.disabled = false; sEl.textContent = msg || 'Unsaved changes'; }
    function touch(el) { var r = regionOf(el); if (r) { if (dirtyR.indexOf(r) < 0) dirtyR.push(r); } else { var k = el.closest ? closestKeyed(el) : null; if (k) k._t = true; } }
    function closestKeyed(el) { for (var p = el; p && p !== d.body; p = p.parentElement) if (p._k) return p; return null; }

    function arm(root) { // make text blocks editable (also used for duplicated cards)
      (function w(el) {
        if (skip(el) || isUI(el) || el.closest(MANAGED)) return;
        if (el._k || (isTextBlock(el) && el.tagName !== 'BODY' && el.tagName !== 'MAIN' && el.tagName !== 'SECTION' && !isGroup(el))) { el.contentEditable = 'true'; el.spellcheck = true; return; }
        for (var c = el.firstElementChild; c; c = c.nextElementSibling) w(c);
      })(root);
    }
    arm(d.body);
    d.addEventListener('input', function (e) { if (isUI(e.target)) return; touch(e.target); mark(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.isContentEditable && !isUI(e.target)) { e.preventDefault(); d.execCommand('insertLineBreak'); } });
    d.addEventListener('paste', function (e) { if (!e.target.isContentEditable && !(e.target.closest && e.target.closest('[contenteditable=true]'))) return; if (isUI(e.target)) return; e.preventDefault(); d.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain')); });

    // ----- uploads -----
    var pick = d.createElement('input'); pick.type = 'file'; pick.style.display = 'none'; d.body.appendChild(pick);
    var onPick = null;
    function upload(accept, folder, done) {
      pick.accept = accept; pick.value = '';
      onPick = function (f) {
        if (f.size > 10 * 1024 * 1024) { sEl.textContent = 'That file is over 10 MB. Choose a smaller one.'; return; }
        var ext = (f.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, ''), path = folder + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
        sEl.textContent = 'Uploading…';
        sb.storage.from('media').upload(path, f, { contentType: f.type, cacheControl: '31536000' }).then(function (r) {
          if (r.error) { sEl.textContent = 'Upload failed: ' + r.error.message; return; }
          done(sb.storage.from('media').getPublicUrl(path).data.publicUrl);
        });
      };
      pick.click();
    }
    pick.addEventListener('change', function () { var f = pick.files && pick.files[0]; if (f && onPick) onPick(f); });

    // ----- links and images -----
    var linkEl = null, hrefIn = pop.querySelector('#cms-href');
    function place(box, r, below) { box.style.display = 'flex'; var w = box.offsetWidth, h = box.offsetHeight; var x = Math.min(Math.max(8, below ? r.left : r.right - w), innerWidth - w - 8), y = below ? Math.min(r.bottom + 8, innerHeight - h - 8) : Math.max(8, r.top - h - 6); box.style.left = x + 'px'; box.style.top = y + 'px'; }
    function setHref(a, v) {
      a.setAttribute('href', v);
      if (regionOf(a)) touch(a); else if (a._k) hrefs[a._k] = v; else touch(a);
      mark();
    }
    d.addEventListener('click', function (e) {
      if (isUI(e.target)) return;
      var im = e.target.tagName === 'IMG' ? e.target : null;
      if (im && (imgs.indexOf(im) > -1 || regionOf(im)) && !im.closest('[aria-hidden="true"]:not(.hfig)')) {
        e.preventDefault(); e.stopPropagation();
        upload('image/jpeg,image/png,image/webp,image/avif,image/gif', 'img', function (u) {
          var orig = im._src || im.getAttribute('src'); im.removeAttribute('srcset'); im.src = u;
          if (regionOf(im)) touch(im); else images[orig] = u;
          mark('Image replaced. Save to publish it.');
        });
        return;
      }
      var a = e.target.closest && e.target.closest('a');
      if (a) { e.preventDefault(); linkEl = a; hrefIn.value = a.getAttribute('href') || ''; place(pop, a.getBoundingClientRect(), true); }
      else pop.style.display = 'none';
    }, true);
    pop.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !linkEl) return; var a = b.getAttribute('data-a');
      if (a === 'x') { pop.style.display = 'none'; return; }
      if (a === 'ok') { var v = hrefIn.value.trim(); if (!okUrl(v)) { sEl.textContent = 'That link is not a web address.'; return; } setHref(linkEl, v); pop.style.display = 'none'; }
      if (a === 'file') upload('application/pdf,image/*', 'files', function (u) { hrefIn.value = u; setHref(linkEl, u); linkEl.setAttribute('target', '_blank'); linkEl.setAttribute('rel', 'noopener'); sEl.textContent = 'File uploaded and linked. Save to publish it.'; });
    });
    hrefIn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); pop.querySelector('[data-a=ok]').click(); } });

    // ----- card toolbar -----
    var card = null, hideT = null;
    function showTb(c) { card = c; clearTimeout(hideT); place(tb, c.getBoundingClientRect(), false); tb.querySelector('[data-a=reset]').textContent = 'Reset list'; }
    d.addEventListener('mousemove', function (e) {
      if (isUI(e.target)) { clearTimeout(hideT); return; }
      var c = e.target.closest && e.target.closest(CARD);
      if (c && regionOf(c)) { if (c !== card || tb.style.display === 'none') showTb(c); else clearTimeout(hideT); } else { clearTimeout(hideT); hideT = setTimeout(function () { tb.style.display = 'none'; }, 500); }
    });
    d.addEventListener('focusin', function (e) { if (isUI(e.target)) return; var c = e.target.closest && e.target.closest(CARD); if (c && regionOf(c)) showTb(c); });
    addEventListener('scroll', function () { tb.style.display = 'none'; pop.style.display = 'none'; }, { passive: true });
    tb.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !card || !card.parentElement) return;
      var a = b.getAttribute('data-a'), par = card.parentElement, reg = regionOf(card);
      if (a === 'reset') {
        if (b.textContent !== 'Press again to reset') { b.textContent = 'Press again to reset'; return; }
        var rg = Object.assign({}, content.regions || {}); delete rg[reg._rk];
        sb.from('site_content').upsert({ key: 'regions', value: rg, updated_at: new Date().toISOString() }).then(function (r) { if (r.error) { sEl.textContent = 'Could not reset: ' + r.error.message; return; } dirty = false; location.reload(); });
        return;
      }
      if (a === 'up' && card.previousElementSibling) par.insertBefore(card, card.previousElementSibling);
      else if (a === 'down' && card.nextElementSibling) par.insertBefore(card.nextElementSibling, card);
      else if (a === 'dup') { var c2 = card.cloneNode(true); c2.removeAttribute('id'); each(c2.querySelectorAll('[id]'), function (x) { x.removeAttribute('id'); }); par.insertBefore(c2, card.nextSibling); arm(c2); card = c2; c2.scrollIntoView({ block: 'nearest' }); }
      else if (a === 'del') { card.remove(); tb.style.display = 'none'; touch(par); mark('Deleted. Save to publish, or Discard to bring it back.'); return; }
      else return;
      touch(card); mark(); place(tb, card.getBoundingClientRect(), false);
    });

    // ----- save -----
    function snapshot(reg) {
      var c = reg.cloneNode(true);
      each(c.querySelectorAll('[contenteditable],[spellcheck]'), function (x) { x.removeAttribute('contenteditable'); x.removeAttribute('spellcheck'); });
      return sanitizeRich(c.innerHTML);
    }
    saveB.addEventListener('click', function () {
      saveB.disabled = true; sEl.textContent = 'Saving…';
      var now = new Date().toISOString(), t = Object.assign({}, content.text || {}), rg = Object.assign({}, content.regions || {});
      keyed.forEach(function (el) { if (!el._t || !d.body.contains(el) || regionOf(el)) return; var cur = sanitize(el.innerHTML); if (cur === sanitize(el._o)) delete t[el._k]; else t[el._k] = cur; });
      dirtyR.forEach(function (r) { rg[r._rk] = snapshot(r); });
      sb.from('site_content').upsert([{ key: 'text', value: t, updated_at: now }, { key: 'images', value: images, updated_at: now }, { key: 'hrefs', value: hrefs, updated_at: now }, { key: 'regions', value: rg, updated_at: now }]).then(function (r) {
        if (r.error) { sEl.textContent = 'Could not save: ' + r.error.message; saveB.disabled = false; return; }
        content.text = t; content.images = images; content.hrefs = hrefs; content.regions = rg; dirtyR = [];
        dirty = false; undoB.disabled = true; sEl.textContent = 'Saved. Your site is updated.';
      });
    });
    undoB.addEventListener('click', function () { dirty = false; location.reload(); });
    addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  }
})();
