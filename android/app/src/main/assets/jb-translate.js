/* Jendela Baca: penerjemah langsung untuk situs yang dibuka di APK */
(function () {
  if (window.__jbt || window !== window.top) return;
  var B = window.JBSite; if (!B) return;
  window.__jbt = 1;
  var lang = window.__jbLang || 'id';
  var orig = new WeakMap(), mine = new WeakMap(), tr = new Map(), pending = new Map(), queued = new Set(), cbs = {}, seq = 0, tmr = null;
  var SKIP = /^(SCRIPT|STYLE|NOSCRIPT|CODE|PRE|TEXTAREA|INPUT|SELECT|OPTION|SVG|KBD|SAMP|TEMPLATE|IFRAME|CANVAS|MATH)$/;
  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function ok(n) {
    var t = n.nodeValue; if (!t || t.trim().length < 2 || !/[A-Za-z]{2}/.test(t)) return false;
    for (var p = n.parentNode; p && p.nodeType === 1; p = p.parentNode) { if (SKIP.test(p.nodeName.toUpperCase()) || p.isContentEditable) return false; }
    return true;
  }
  function setNode(n) {
    var raw = orig.get(n); if (raw == null) return;
    var t = norm(raw), v = raw;
    if (lang === 'id' && tr.has(t)) v = raw.match(/^\s*/)[0] + tr.get(t) + raw.match(/\s*$/)[0];
    if (n.nodeValue !== v) { mine.set(n, v); n.nodeValue = v; }
  }
  function track(n) {
    if (!orig.has(n) || mine.get(n) !== n.nodeValue) orig.set(n, n.nodeValue);
    var t = norm(orig.get(n));
    if (tr.has(t)) { setNode(n); return; }
    if (!pending.has(t)) pending.set(t, new Set());
    pending.get(t).add(n); schedule();
  }
  function scan(root) {
    if (root.nodeType === 3) { if (ok(root)) track(root); return; }
    if (root.nodeType !== 1) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return ok(n) ? 1 : 2; } });
    var n, c = 0; while ((n = w.nextNode()) && c < 8000) { track(n); c++; }
  }
  function schedule() { if (lang !== 'id') return; clearTimeout(tmr); tmr = setTimeout(flush, 120); }
  function near(ns) {
    var H = innerHeight * 1.6, it = ns.values(), n, k = 0;
    while (!(n = it.next()).done && k++ < 3) { var el = n.value.parentElement; if (!el) continue; var r = el.getBoundingClientRect(); if (r.bottom > -100 && r.top < H && r.width > 0) return true; }
    return false;
  }
  function flush() {
    // teks yang terlihat di layar diterjemahkan lebih dulu
    var vis = [], rest = [];
    pending.forEach(function (ns, t) { if (queued.has(t)) return; (near(ns) ? vis : rest).push(t); });
    var texts = vis.concat(rest).slice(0, 150);
    if (!texts.length) return;
    texts.forEach(function (t) { queued.add(t); });
    var id = 'r' + (++seq); cbs[id] = texts;
    B.translate(id, JSON.stringify(texts));
    setTimeout(flush, 60);
  }
  window.__jbtDone = function (id, res) {
    var texts = cbs[id]; delete cbs[id]; if (!texts) return;
    texts.forEach(function (t, i) {
      queued.delete(t);
      var r = res && res[i]; if (r == null) return;
      tr.set(t, r);
      var ns = pending.get(t); pending.delete(t);
      if (ns) ns.forEach(function (n) { if (n.isConnected) setNode(n); });
    });
  };
  window.__jbtSetLang = function (l) {
    lang = l;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { if (orig.has(n)) setNode(n); }
    if (l === 'id') { pending.forEach(function (_, t) { queued.delete(t); }); scan(document.body); schedule(); }
  };
  var mo = new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === 'characterData') { var n = m.target; if (mine.get(n) === n.nodeValue) return; if (ok(n)) { orig.set(n, n.nodeValue); track(n); } }
      else m.addedNodes.forEach(function (a) { scan(a); });
    });
  });
  // tekan lama sebuah kata untuk kamus
  var lp = null, sx = 0, sy = 0, fired = false;
  addEventListener('touchstart', function (e) { fired = false; var t = e.touches[0]; sx = t.clientX; sy = t.clientY; clearTimeout(lp); if (e.touches.length === 1) lp = setTimeout(function () { fired = true; word(sx, sy); }, 520); }, { passive: true, capture: true });
  addEventListener('touchmove', function (e) { var t = e.touches[0]; if (Math.hypot(t.clientX - sx, t.clientY - sy) > 10) clearTimeout(lp); }, { passive: true, capture: true });
  addEventListener('touchend', function (e) { clearTimeout(lp); if (fired && e.cancelable) e.preventDefault(); }, { capture: true });
  addEventListener('click', function (e) { if (fired) { fired = false; e.preventDefault(); e.stopPropagation(); } }, true);
  addEventListener('contextmenu', function (e) { if (fired) e.preventDefault(); }, true);
  function word(x, y) {
    var r = document.caretRangeFromPoint && document.caretRangeFromPoint(x, y);
    if (!r || r.startContainer.nodeType !== 3) { fired = false; return; }
    var n = r.startContainer, s = n.nodeValue, off = r.startOffset, re = /[\p{L}\p{M}'’-]/u, a = off, b = off;
    while (a > 0 && re.test(s[a - 1])) a--;
    while (b < s.length && re.test(s[b])) b++;
    var w = s.slice(a, b).replace(/^['’-]+|['’-]+$/g, '');
    if (w.length < 2) { fired = false; return; }
    try { var rg = document.createRange(); rg.setStart(n, a); rg.setEnd(n, b); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(rg); } catch (e) {}
    var raw = orig.get(n) || s;
    var shown = lang === 'id' && tr.has(norm(raw)) ? 'id' : 'en';
    var host = n.parentElement && n.parentElement.closest('p,li,h1,h2,h3,h4,td,blockquote,div');
    var ctx = raw;
    if (host) { var parts = [], w2 = document.createTreeWalker(host, NodeFilter.SHOW_TEXT), k; while ((k = w2.nextNode()) && parts.length < 60) parts.push(orig.get(k) || k.nodeValue); ctx = parts.join(' '); }
    B.lookup(w, norm(ctx).slice(0, 1500), shown, document.title || location.hostname);
  }
  // pantau pergantian halaman/gambar (untuk terjemahan gambar otomatis)
  var lastSig = '', sigT = null;
  function sig() {
    var H = innerHeight, W = innerWidth, out = [];
    document.querySelectorAll('img,canvas').forEach(function (e) {
      var r = e.getBoundingClientRect();
      if (r.width > 100 && r.height > 100 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W)
        out.push((e.currentSrc || e.src || 'c') + '@' + Math.round(r.left / 24) + ',' + Math.round(r.top / 24) + ':' + (e.complete === false ? 0 : 1));
    });
    return out.join('|');
  }
  function check() { clearTimeout(sigT); sigT = setTimeout(function () { var s = sig(); if (s !== lastSig) { lastSig = s; try { B.pageChanged && B.pageChanged(); } catch (e) {} } }, 200); }
  addEventListener('scroll', check, { passive: true, capture: true });
  // arah gulir (juga untuk situs yang menggulir di dalam kotak) supaya bilah aplikasi bisa sembunyi/muncul
  var lastY = new WeakMap(), scT = 0, acc = 0;
  addEventListener('scroll', function (e) {
    var t = e.target, el = (t === document || t === document.documentElement || !t) ? document.scrollingElement : t;
    if (!el || el === document.scrollingElement) return; // gulir halaman utama sudah ditangkap aplikasi
    var y = el.scrollTop, p = lastY.has(el) ? lastY.get(el) : y; lastY.set(el, y); acc += y - p;
    if (Date.now() - scT > 120 && Math.abs(acc) > 12) { scT = Date.now(); try { B.onScroll && B.onScroll(Math.round(acc)); } catch (x) {} acc = 0; }
  }, { passive: true, capture: true });
  addEventListener('load', check, true);
  addEventListener('resize', check);
  addEventListener('transitionend', check, true);
  function init() {
    if (!document.body) { setTimeout(init, 50); return; }
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (ms[i].type === 'childList' || t.nodeName === 'IMG' || t.nodeName === 'CANVAS' || ms[i].attributeName === 'style' || ms[i].attributeName === 'class') { check(); break; } } })
      .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset', 'style', 'class'] });
    scan(document.body);
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
