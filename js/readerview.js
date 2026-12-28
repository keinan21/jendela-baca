/* Tampilan baca: blok teks, terjemah langsung, ketuk untuk teks asli, tekan lama untuk kamus, baca keras */
class ReaderView {
  constructor(area, opts) {
    this.area = area; this.o = opts;
    this.doc = null; this.sec = 0; this.blocks = []; this.els = []; this.trs = {}; this.gen = 0;
    this.marks = new Map(); this.markMode = false; this.speaking = false;
    this.inner = document.createElement('div'); this.inner.className = 'rd-inner';
    this.inner.style.touchAction = 'pan-y';
    area.appendChild(this.inner);
    this._bind();
  }
  get lang() { return this.o.getLang(); }
  // bahasa asli buku (dikenali otomatis); bila sama dengan bahasa tujuan, teks asli yang ditampilkan
  get src() { return (this.doc && this.doc.srcLang) || 'en'; }
  needTr() { return this.lang !== this.src; }
  get tr() { if (!this.trs) this.trs = {}; return this.trs[this.lang] || (this.trs[this.lang] = new Array(this.blocks.length)); }
  paged() { return this.o.paged && this.o.paged(); }
  scroller() { return this.paged() ? this.inner : this.area; }

  _bind() {
    let lp = null, sx = 0, sy = 0, fired = false, swipeX = null, st0 = 0;
    const cancel = () => { if (lp) { clearTimeout(lp); lp = null; } };
    this.inner.addEventListener('pointerdown', e => {
      fired = false; sx = e.clientX; sy = e.clientY; swipeX = e.clientX; st0 = Date.now();
      const tx = e.target.closest('.tx, .orig');
      if (!tx || e.button > 0) return;
      cancel();
      lp = setTimeout(() => { lp = null; fired = true; this._word(e.clientX, e.clientY, tx); }, 480);
    });
    this.inner.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 10) cancel(); });
    this.inner.addEventListener('pointerup', e => {
      cancel();
      // geser kanan/kiri untuk ganti halaman
      const dx = swipeX === null ? 0 : e.clientX - swipeX, dy = e.clientY - sy;
      if (swipeX !== null && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6 && Date.now() - st0 < 900 && !(this.o.noSwipe && this.o.noSwipe())) { fired = true; dx < 0 ? this.next() : this.prev(); }
      swipeX = null;
    });
    this.inner.addEventListener('pointercancel', cancel);
    this.inner.addEventListener('contextmenu', e => e.preventDefault());
    this.inner.addEventListener('click', e => {
      if (fired) { fired = false; e.preventDefault(); return; }
      const lk = e.target.closest('[data-url]'); if (lk) { this.o.onLink && this.o.onLink(lk.dataset.url); return; }
      if (e.target.closest('.next-sec')) { this.next(); return; }
      if (e.target.closest('summary')) return;
      if (this.eread() && !this.markMode && !e.target.closest('button, a')) {
        const r = this.area.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
        const onText = e.target.closest('.blk') && !e.target.closest('img, .pdfimg, .pgmark');
        // tepi layar (15%) untuk balik halaman; paragraf di tengah selalu menampilkan teks asli
        if (x < 0.15) { this.prev(); return; }
        if (x > 0.85) { this.next(); return; }
        if (!onText) { this.o.onMiddleTap && this.o.onMiddleTap(); return; }
      }
      const b = e.target.closest('.blk'); if (!b) return;
      const i = +b.dataset.i;
      if (this.markMode) { this.o.onMarkTap && this.o.onMarkTap(this.sec, i, this.blocks[i], this.tr[i]); return; }
      this.toggleOrig(i);
    });
    let st = null;
    const onScroll = () => { clearTimeout(st); st = setTimeout(() => this._progress(), 120); };
    this.area.addEventListener('scroll', onScroll, { passive: true });
    this.inner.addEventListener('scroll', onScroll, { passive: true });
  }

  async open(doc, sec = 0, blk = 0) {
    this.doc = doc; await this.go(sec, blk);
  }
  async go(sec, blk = 0, atEnd = false) {
    if (!this.doc) return;
    sec = Math.max(0, Math.min(this.doc.sections.length - 1, sec));
    const g = ++this.gen;
    this.sec = sec;
    this.o.onStatus && this.o.onStatus('Memuat…', 'load');
    let blocks;
    try { blocks = await this.doc.load(sec); } catch (e) { blocks = [{ t: 'p', x: 'Bagian ini tidak bisa dibaca: ' + e.message }]; }
    if (g !== this.gen) return;
    if (this._io) { this._io.disconnect(); this._io = null; }
    this.blocks = blocks; this.trs = {};
    if (!this.doc.srcLang) {
      const sample = blocks.filter(b => b.x && b.x.length > 20 && !['pre', 'linkset', 'pgmark'].includes(b.t)).slice(0, 8).map(b => b.x);
      if (sample.length) { const l = await Tr.detect(sample); if (l && g === this.gen) this.doc.srcLang = l; }
      if (g !== this.gen) return;
    }
    this.marks = this.o.getMarks ? await this.o.getMarks(sec) : new Map();
    this.render();
    if (atEnd && this.paged()) this.inner.scrollLeft = this.lastPage() * this.pageStep();
    else if (atEnd && this.doc.isPdf) { const ms = this.els.filter((el, i) => this.blocks[i].t === 'pgmark'); this.area.scrollTop = ms.length ? ms[ms.length - 1].offsetTop - 6 : 0; }
    else this.scrollToBlock(blk, false);
    this._progress();
    this._translateAll(blk, g);
  }

  render() {
    const inner = this.inner; inner.innerHTML = '';
    const frag = document.createDocumentFragment();
    const secT = this.doc.sections[this.sec].title;
    const showTitle = secT && !(this.blocks[0] && (this.blocks[0].t === 'h' || this.blocks[0].t === 'h2'));
    if (showTitle && this.doc.sections.length > 1 && !this.doc.isPdf) { const h = document.createElement('div'); h.className = 'sec-title'; h.textContent = secT; frag.appendChild(h); }
    this.els = this.blocks.map((b, i) => {
      const d = document.createElement('div');
      d.className = 'blk ' + (b.t === 'p' ? '' : b.t);
      d.dataset.i = i;
      if (b.t === 'img') { const im = document.createElement('img'); im.loading = 'lazy'; im.src = b.src; im.alt = b.alt || ''; im.referrerPolicy = 'no-referrer'; im.onerror = () => d.remove(); d.appendChild(im); }
      else if (b.t === 'pdfimg') {
        const box = document.createElement('div'); box.className = 'pdfpage';
        box.style.aspectRatio = String(b.ar || 0.7);
        box.style.setProperty('--ar', b.ar || 0.7);
        d.appendChild(box);
        this._lazyPage(box, b.page);
      } else if (b.t === 'pgmark') {
        d.textContent = 'hal. ' + b.pg;
      } else if (b.t === 'linkset') {
        const det = document.createElement('details'); const sm = document.createElement('summary'); sm.textContent = `Tautan (${b.links.length})`; det.appendChild(sm);
        det.appendChild(this._links(b.links)); d.appendChild(det);
      } else {
        const s = document.createElement('span'); s.className = 'tx'; s.textContent = b.x; d.appendChild(s);
        if (this.needTr() && b.t !== 'pre') d.classList.add('pending');
        if (b.links) d.appendChild(this._links(b.links));
      }
      const m = this.marks.get(i);
      if (m) { d.classList.add('mark'); if (m.note) { const n = document.createElement('span'); n.className = 'note'; n.textContent = 'Catatan: ' + m.note; d.appendChild(n); } }
      frag.appendChild(d);
      return d;
    });
    if (!this.blocks.length) { const e = document.createElement('p'); e.className = 'blk'; e.style.color = 'var(--ink2)'; e.textContent = 'Bagian ini kosong.'; frag.appendChild(e); }
    if (this.sec < this.doc.sections.length - 1 && !this.paged()) {
      const nb = document.createElement('button'); nb.className = 'btn primary next-sec'; nb.style.cssText = 'margin:20px auto 0;display:flex;font-family:Inter,sans-serif';
      nb.textContent = 'Lanjut: ' + (this.doc.sections[this.sec + 1].title || 'bagian berikutnya') + ' ›'; frag.appendChild(nb);
    }
    inner.appendChild(frag);
  }
  _lazyPage(box, n) {
    if (!this.doc.renderPage) return;
    if (!this._io) this._io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting || e.target.dataset.done) return;
      e.target.dataset.done = 1; this._io.unobserve(e.target);
      const w = Math.min(1100, Math.max(320, this.area.clientWidth));
      this.doc.renderPage(+e.target.dataset.page, w).then(c => { e.target.innerHTML = ''; e.target.appendChild(c); }).catch(() => { e.target.textContent = 'Halaman tidak bisa ditampilkan'; });
    }), { rootMargin: '800px 800px' });
    box.dataset.page = n; this._io.observe(box);
  }
  _links(ls) {
    const w = document.createElement('div'); w.className = 'links';
    ls.forEach(l => { if (!l.u) return; const b = document.createElement('button'); b.dataset.url = l.u; b.textContent = l.t; w.appendChild(b); });
    return w;
  }
  _txt(i) { const b = this.blocks[i]; return this.needTr() ? (this.tr[i] || b.x) : b.x; }
  shownLang(i) { return this.needTr() && this.tr[i] ? this.lang : this.src; }
  refreshText() {
    const a = this.anchor();
    this.els.forEach((d, i) => {
      const s = d.querySelector('.tx'); if (!s) return;
      s.textContent = this._txt(i);
      d.classList.toggle('pending', this.needTr() && !this.tr[i] && this.blocks[i].t !== 'pre');
      const o = d.querySelector('.orig'); if (o) { o.remove(); }
    });
    this.scrollToBlock(a.i, false, a.off);
    if (this.needTr() && this.tr.filter(Boolean).length < this.blocks.filter(b => b.x && b.t !== 'pre').length) this._translateAll(a.i, this.gen);
    else this.o.onStatus && this.o.onStatus(this.needTr() ? 'Bagian ini sudah diterjemahkan' : '', 'done');
  }
  toggleOrig(i) {
    const d = this.els[i]; if (!d) return; const b = this.blocks[i]; if (!b.x || b.t === 'pre') return;
    const o = d.querySelector('.orig');
    if (o) { o.remove(); return; }
    const box = document.createElement('span'); box.className = 'orig';
    const lab = document.createElement('small');
    if (this.needTr()) { lab.textContent = 'TEKS ASLI · ketuk lagi untuk tutup'; box.append(lab, document.createTextNode(b.x)); }
    else {
      // teks sudah dalam bahasa pilihan: tampilkan terjemahan ke bahasa yang satunya
      const other = this.lang === 'id' ? 'en' : 'id';
      lab.textContent = (other === 'id' ? 'TERJEMAHAN INDONESIA' : 'ENGLISH TRANSLATION') + ' · ketuk lagi untuk tutup';
      const t = document.createTextNode('Sedang diterjemahkan…'); box.append(lab, t);
      Tr.one(b.x, 'auto', other).then(r => { t.textContent = r || 'Belum bisa diterjemahkan'; }).catch(() => { t.textContent = 'Belum bisa diterjemahkan'; });
    }
    const tx = d.querySelector('.tx'); tx.after(box);
  }

  async _translateAll(start, g) {
    if (!this.needTr()) { this.o.onStatus && this.o.onStatus('', 'done'); return; }
    const tl = this.lang, store = this.tr;
    const idx = [];
    const ok = i => this.blocks[i].x && !['img', 'pdfimg', 'linkset', 'pre', 'pgmark'].includes(this.blocks[i].t);
    for (let i = start; i < this.blocks.length; i++) if (ok(i)) idx.push(i);
    for (let i = 0; i < start; i++) if (ok(i)) idx.push(i);
    if (!idx.length) { this.o.onStatus && this.o.onStatus('', 'done'); return; }
    let done = 0, failed = 0;
    const upd = () => { if (g !== this.gen) return; const pct = Math.round(done / idx.length * 100); if (done < idx.length) this.o.onStatus('Menerjemahkan bagian ini… ' + pct + '%', 'load'); };
    upd();
    // terjemahkan bertahap: blok yang terlihat dulu
    const firstN = idx.slice(0, 12), rest = idx.slice(12);
    for (const part of [firstN, rest]) {
      if (g !== this.gen || !part.length) continue;
      try {
        await Tr.many(part.map(i => this.blocks[i].x), (k, res, cached, err) => {
          if (g !== this.gen) return;
          const i = part[k]; done++;
          if (res == null) { failed++; return; }
          store[i] = res;
          const d = this.els[i];
          if (d && this.lang === tl) { const s = d.querySelector('.tx'); if (s) s.textContent = res; d.classList.remove('pending'); }
          upd();
        }, 'auto', tl);
      } catch (e) { failed += part.length; }
    }
    if (g !== this.gen) return;
    if (failed) {
      this.els.forEach((d, i) => { if (!this.tr[i]) d.classList.remove('pending'); });
      this.o.onStatus(navigator.onLine ? 'Sebagian belum terjemah. Ketuk di sini untuk coba lagi.' : 'Tidak ada internet. Teks asli ditampilkan. Ketuk untuk coba lagi.', 'warn');
    } else this.o.onStatus('Bagian ini sudah diterjemahkan', 'done');
    this.o.onTranslated && this.o.onTranslated(this.sec);
    // siapkan bagian berikutnya
    const ns = this.sec + 1;
    if (this.doc && ns < this.doc.sections.length && !this.doc.sections[ns].pre) {
      this.doc.sections[ns].pre = true;
      try { const nb = await this.doc.load(ns); const t = nb.filter(b => b.x && !['img', 'pdfimg', 'linkset', 'pre'].includes(b.t)).slice(0, 30).map(b => b.x); if (t.length && this.needTr()) Tr.many(t, null, 'auto', this.lang).catch(() => {}); } catch (e) {}
    }
  }
  retry() { this._translateAll(this.anchor().i, this.gen); }

  anchor() {
    const els = this.els; if (!els.length) return { i: 0, off: 0 };
    if (this.paged()) {
      const L = this.inner.scrollLeft;
      for (let i = 0; i < els.length; i++) if (els[i].offsetLeft + els[i].offsetWidth > L + 20) return { i, off: 0 };
      return { i: els.length - 1, off: 0 };
    }
    const top = this.area.scrollTop;
    let lo = 0, hi = els.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (els[m].offsetTop + els[m].offsetHeight < top + 8) lo = m + 1; else hi = m; }
    return { i: lo, off: els[lo].offsetTop - top };
  }
  scrollToBlock(i, smooth, off = 12) {
    const el = this.els[Math.min(i, this.els.length - 1)];
    if (this.paged()) {
      const step = this.pageStep();
      this.inner.scrollLeft = el ? Math.floor(el.offsetLeft / step) * step : 0;
      return;
    }
    if (!el || i <= 0) { this.area.scrollTop = 0; return; }
    this.area.scrollTo({ top: Math.max(0, el.offsetTop - off), behavior: smooth ? 'smooth' : 'auto' });
  }
  pageStep() { const cs = getComputedStyle(this.inner); const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight); const gap = parseFloat(cs.columnGap) || 56; return this.inner.clientWidth - pad + gap; }
  _progress() {
    if (!this.doc) return;
    const a = this.anchor();
    let frac = this.blocks.length ? a.i / this.blocks.length : 0;
    if (!this.paged()) { const sc = this.area; const max = sc.scrollHeight - sc.clientHeight; if (max > 0 && sc.scrollTop >= max - 4) frac = 1; }
    else { if (Math.round(this.inner.scrollLeft / this.pageStep()) >= this.lastPage()) frac = 1; }
    this.o.onProgress && this.o.onProgress(this.sec, a.i, frac);
  }
  lastPage() { const step = this.pageStep(); const l = this.els[this.els.length - 1]; return l ? Math.floor((l.offsetLeft + 4) / step) : 0; }
  eread() { return document.body.classList.contains('ereader'); }
  // mode e-reader: balik satu layar penuh (tanpa animasi)
  _screen(dir) {
    const sc = this.area, h = sc.clientHeight - 36, max = sc.scrollHeight - sc.clientHeight;
    if (dir > 0 && sc.scrollTop < max - 4) { sc.scrollTop = Math.min(max, sc.scrollTop + h); setTimeout(() => this._progress(), 40); return true; }
    if (dir < 0 && sc.scrollTop > 4) { sc.scrollTop = Math.max(0, sc.scrollTop - h); setTimeout(() => this._progress(), 40); return true; }
    return false;
  }
  next() {
    if (this.eread() && !this.paged() && this._screen(1)) return;
    if (this.paged()) {
      const sc = this.inner, step = this.pageStep(); const p = Math.round(sc.scrollLeft / step);
      if (p < this.lastPage()) { sc.scrollLeft = (p + 1) * step; this._progress(); this.slide(1); return; }
    }
    if (this.doc.isPdf && !this.paged()) {
      const m = this.pageEl(this.curPage() + 1);
      if (m) { this.area.scrollTo({ top: m.offsetTop - 6 }); this.slide(1); setTimeout(() => this._progress(), 60); return; }
    }
    if (this.sec < this.doc.sections.length - 1) { this.o.onSectionDone && this.o.onSectionDone(this.sec); this.go(this.sec + 1, 0).then(() => this.slide(1)); }
    else this.o.onEnd && this.o.onEnd();
  }
  // halaman PDF yang sedang dibaca (bila sudah di dasar bagian, halaman terakhirnya)
  curPage() {
    const sc = this.area, s0 = this.doc.sections[this.sec];
    if (sc.scrollTop >= sc.scrollHeight - sc.clientHeight - 4 && sc.scrollTop > 0) return s0.to;
    const b = this.blocks[this.anchor().i]; return (b && b.pg) || s0.from;
  }
  pageEl(pg) { const i = this.blocks.findIndex(b => b.t === 'pgmark' && b.pg === pg); return i >= 0 ? this.els[i] : null; }
  slide(dir) {
    if (this.eread()) return;
    const el = this.inner; el.classList.remove('slide-l', 'slide-r'); void el.offsetWidth;
    el.classList.add(dir > 0 ? 'slide-l' : 'slide-r');
    clearTimeout(this._slt); this._slt = setTimeout(() => el.classList.remove('slide-l', 'slide-r'), 260);
  }
  prev() {
    if (this.eread() && !this.paged()) {
      if (this._screen(-1)) return;
      if (this.sec > 0) this.go(this.sec - 1, 0, true);
      return;
    }
    if (this.paged()) {
      const sc = this.inner, step = this.pageStep();
      if (sc.scrollLeft > 8) { sc.scrollLeft = Math.max(0, Math.round(sc.scrollLeft / step) * step - step); this._progress(); this.slide(-1); return; }
      if (this.sec > 0) this.go(this.sec - 1, 0, true);
      return;
    }
    if (this.doc.isPdf) {
      const cp = this.curPage(), from = this.doc.sections[this.sec].from;
      const m = cp - 1 > from ? this.pageEl(cp - 1) : null;
      if (m) { this.area.scrollTo({ top: m.offsetTop - 6 }); this.slide(-1); setTimeout(() => this._progress(), 60); return; }
      if (cp - 1 === from || this.area.scrollTop > 12) { this.area.scrollTo({ top: 0 }); this.slide(-1); setTimeout(() => this._progress(), 60); return; }
      if (this.sec > 0) this.go(this.sec - 1, 0, true).then(() => this.slide(-1));
      return;
    }
    if (this.area.scrollTop > 40) { this.area.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (this.sec > 0) this.go(this.sec - 1, 0).then(() => this.slide(-1));
  }
  relayout() { const a = this.anchor(); requestAnimationFrame(() => this.scrollToBlock(a.i, false, a.off)); }

  /* kata yang ditekan lama */
  _word(x, y, tx) {
    let node, off;
    if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); if (r) { node = r.startContainer; off = r.startOffset; } }
    else if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (p) { node = p.offsetNode; off = p.offset; } }
    if (!node || node.nodeType !== 3) return;
    const s = node.textContent; const re = /[\p{L}\p{M}'’-]/u;
    let a = off, b = off;
    while (a > 0 && re.test(s[a - 1])) a--;
    while (b < s.length && re.test(s[b])) b++;
    let w = s.slice(a, b).replace(/^['’-]+|['’-]+$/g, '');
    if (!w || w.length < 2) return;
    try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
    if (window.CSS && CSS.highlights && window.Highlight) { const r = new Range(); r.setStart(node, a); r.setEnd(node, b); CSS.highlights.set('word', new Highlight(r)); }
    const blkEl = tx.closest('.blk'); const i = +blkEl.dataset.i;
    const isOrig = tx.classList.contains('orig');
    const L = isOrig ? (this.needTr() ? this.src : (this.lang === 'id' ? 'en' : 'id')) : this.shownLang(i);
    const shownLang = L === 'id' ? 'id' : 'en';
    this.o.onWord && this.o.onWord({ word: w, lang: shownLang, block: this.blocks[i], tr: this.tr[i], sec: this.sec, i });
  }
  clearWord() { if (window.CSS && CSS.highlights) CSS.highlights.delete('word'); }

  /* baca keras */
  speak(from) {
    if (!Say.supported()) { this.o.onSpeakState && this.o.onSpeakState(false, 'Perangkat ini tidak mendukung baca keras'); return; }
    this.stopSpeak(true);
    const run = this.speakRun = {};
    this.speaking = true; this.o.onSpeakState && this.o.onSpeakState(true);
    let i = from == null ? this.anchor().i : from;
    const sg = this.gen;
    const nextOne = async () => {
      if (!this.speaking || this.speakRun !== run || sg !== this.gen) return;
      while (i < this.blocks.length && (!this.blocks[i].x || ['img', 'pdfimg', 'linkset', 'pgmark'].includes(this.blocks[i].t))) i++;
      if (i >= this.blocks.length) {
        if (this.sec < this.doc.sections.length - 1) { const s = this.sec + 1; this.go(s, 0).then(() => { if (this.speakRun === run) this.speak(0); }); }
        else this.stopSpeak();
        return;
      }
      this.els.forEach(e => e.classList.remove('speaking'));
      const el = this.els[i]; el.classList.add('speaking');
      if (!this.paged()) { const r = el.getBoundingClientRect(), ar = this.area.getBoundingClientRect(); if (r.top < ar.top + 20 || r.bottom > ar.bottom - 20) this.area.scrollTo({ top: el.offsetTop - 60, behavior: 'smooth' }); }
      else { const step = this.pageStep(); const p = Math.floor(el.offsetLeft / step) * step; if (Math.abs(this.inner.scrollLeft - p) > 4) this.inner.scrollLeft = p; }
      const sl = this.shownLang(i);
      const voice = { id: 'id-ID', en: 'en-US', ja: 'ja-JP', ko: 'ko-KR', zh: 'zh-CN', ms: 'ms-MY' }[sl] || sl;
      const ok = await Say.speak(this._txt(i), voice, Settings.get('rate') || 1);
      if (!ok || this.speakRun !== run) return;
      i++; nextOne();
    };
    nextOne();
  }
  stopSpeak(quiet) {
    this.speaking = false; this.speakRun = null;
    Say.stop();
    this.els.forEach(e => e.classList.remove('speaking'));
    if (!quiet) this.o.onSpeakState && this.o.onSpeakState(false);
  }
  setMarks(m) {
    this.marks = m;
    this.els.forEach((d, i) => {
      const mk = m.get(i); d.classList.toggle('mark', !!mk);
      const old = d.querySelector('.note'); if (old && !d.classList.contains('pdfimg')) old.remove();
      if (mk && mk.note) { const n = document.createElement('span'); n.className = 'note'; n.textContent = 'Catatan: ' + mk.note; d.appendChild(n); }
    });
  }
  setMarkMode(on) { this.markMode = on; this.inner.classList.toggle('marking', on); }
}
