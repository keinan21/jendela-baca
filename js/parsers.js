/* Membaca berbagai format menjadi bagian-bagian (sections) berisi blok teks */
const Parsers = (() => {
  const loaded = {};
  function loadScript(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete loaded[src]; rej(new Error('Gagal memuat ' + src)); };
      document.head.appendChild(s);
    });
    return loaded[src];
  }
  const norm = s => (s || '').replace(/\u00ad/g, '').replace(/[ \t\r\n\u00a0\u2028\u2029]+/g, ' ').trim();
  const BLOCK = new Set(['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'BLOCKQUOTE', 'PRE', 'FIGCAPTION', 'DT', 'DD', 'CAPTION', 'TD', 'TH']);
  const CONTAINER = new Set(['DIV', 'SECTION', 'ARTICLE', 'BODY', 'MAIN', 'HEADER', 'FOOTER', 'ASIDE', 'UL', 'OL', 'DL', 'FIGURE', 'TABLE', 'TBODY', 'THEAD', 'TR', 'NAV', 'CENTER', 'SPAN', 'A', 'FORM', 'DETAILS']);
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'IFRAME', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'HEAD', 'svg', 'SVG', 'MATH']);
  const CODE_CLS = new Set(['code', 'codeblock', 'code-block', 'highlight', 'sourcecode', 'source-code', 'programlisting', 'syntaxhighlight']);
  const fenceOpen = ln => {
    const m = ln.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);
    if (!m || (m[1][0] === '`' && m[2].includes('`'))) return null;
    return { ch: m[1][0], len: m[1].length };
  };
  const fenceClose = (ln, f) => {
    const m = ln.match(/^\s{0,3}(`{3,}|~{3,})\s*$/);
    return !!(m && m[1][0] === f.ch && m[1].length >= f.len);
  };
  const cleanPre = s => {
    const ls = (s || '').replace(/\r\n?/g, '\n').split('\n').map(x => x.replace(/[ \t]+$/, ''));
    while (ls.length && !ls[0].trim()) ls.shift();
    while (ls.length && !ls[ls.length - 1].trim()) ls.pop();
    return ls.join('\n').slice(0, 8000);
  };

  // Ubah elemen DOM menjadi daftar blok
  function walk(root, opts = {}) {
    const out = [];
    const tag = el => (el.tagName || '').toUpperCase();
    const validLink = l => l.t && l.u && !l.u.startsWith('#') && !l.u.startsWith('javascript');
    const clsTokens = el => ((el.getAttribute && (el.getAttribute('class') || '')) + ' ' + (el.id || '')).toLowerCase().split(/\s+/).filter(Boolean);
    const hasCodeCls = el => clsTokens(el).some(t => CODE_CLS.has(t));
    const hasBlockDesc = el => !!(el.querySelector && el.querySelector('p,div,pre,h1,h2,h3,h4,h5,h6,ul,ol,table,blockquote'));
    const blockTag = n => BLOCK.has(n) || ['DIV', 'SECTION', 'ARTICLE', 'MAIN', 'ASIDE', 'HEADER', 'FOOTER', 'BODY'].includes(n);
    const soleChild = (c, p) => {
      for (const ch of p.childNodes) {
        if (ch === c) continue;
        if (ch.nodeType === 3 && !ch.textContent.trim()) continue;
        if (ch.nodeType === 8) continue;
        return false;
      }
      return true;
    };
    const isPreEl = (c, n) => {
      if (n === 'PRE') return true;
      if (n === 'CODE') {
        const raw = (c.textContent || '').replace(/\r\n?/g, '\n');
        if (raw.includes('\n')) return true;
        const st = (c.getAttribute('style') || '').toLowerCase();
        if (/display\s*:\s*block/.test(st) || /white-space\s*:\s*pre/.test(st)) return true;
        const p = c.parentElement;
        if (p && p !== root && hasCodeCls(p) && soleChild(c, p)) return true;
        return false;
      }
      return c !== root && blockTag(n) && hasCodeCls(c) && !hasBlockDesc(c);
    };
    const pushPre = el => {
      const x = cleanPre(el.textContent || '');
      if (x.trim()) out.push({ t: 'pre', x });
    };
    const pushText = (t, x, el, links) => {
      x = norm(x); if (!x) return;
      const b = { t, x };
      if (opts.links) {
        const ls = links ? links.slice() : el ? [...el.querySelectorAll('a[href]')].map(a => ({ t: norm(a.textContent).slice(0, 60), u: a.getAttribute('href') })) : [];
        const ok = ls.filter(validLink);
        if (ok.length) b.links = ok.slice(0, 8);
      }
      out.push(b);
    };
    const imgOf = (el) => {
      const src = el.getAttribute('src') || el.getAttribute('xlink:href') || el.getAttribute('href') || el.getAttribute('data-src');
      if (src && !src.startsWith('data:image/gif')) out.push({ t: 'img', src, alt: norm(el.getAttribute('alt') || '') });
    };
    const svgImages = (el) => {
      let ims = [];
      try { ims = [...el.getElementsByTagNameNS('*', 'image')]; } catch (e) {}
      if (!ims.length) ims = [...el.querySelectorAll('image')];
      return ims;
    };
    function processContainer(el, defaultType) {
      let buf = '', links = [];
      const flush = () => { if (buf) pushText(defaultType, buf, null, links); buf = ''; links = []; };
      const visit = (node) => {
        if (node.nodeType === 3) { buf += node.textContent; return; }
        if (node.nodeType !== 1) return;
        const c = node, n = tag(c);
        if (SKIP.has(c.tagName) || SKIP.has(n)) {
          if (n === 'SVG' && opts.images) svgImages(c).forEach(im => { flush(); imgOf(im); });
          return;
        }
        if (n === 'IMG' || n === 'IMAGE') { if (opts.images) { flush(); imgOf(c); } return; }
        if (n === 'BR') { buf += ' '; return; }
        if (isPreEl(c, n)) { flush(); pushPre(c); return; }
        if (/^H[1-6]$/.test(n)) { flush(); pushText(n === 'H1' || n === 'H2' ? 'h' : 'h2', c.textContent, c); return; }
        if (BLOCK.has(n) || (CONTAINER.has(n) && n !== 'SPAN' && n !== 'A')) { flush(); processElement(c); return; }
        if (n === 'A' && opts.links) {
          const u = c.getAttribute('href'), tx = norm(c.textContent).slice(0, 60);
          if (validLink({ t: tx, u })) links.push({ t: tx, u });
        }
        for (const ch of c.childNodes) visit(ch);
      };
      for (const ch of el.childNodes) visit(ch);
      flush();
    }
    function processElement(el) {
      const n = tag(el);
      if (isPreEl(el, n)) { pushPre(el); return; }
      if (/^H[1-6]$/.test(n)) { pushText(n === 'H1' || n === 'H2' ? 'h' : 'h2', el.textContent, el); return; }
      if (n === 'BLOCKQUOTE') {
        const s = out.length;
        processContainer(el, 'q');
        for (let i = s; i < out.length; i++) if (out[i].t === 'p') out[i].t = 'q';
        return;
      }
      if (n === 'LI' || n === 'DD' || n === 'DT') { processContainer(el, 'li'); return; }
      processContainer(el, 'p');
    }
    processContainer(root, 'p');
    // gabungkan blok sangat pendek yang bertetangga? biarkan apa adanya, pecah blok yang terlalu panjang
    const fin = [];
    for (const b of out) {
      if (b.x && b.x.length > 1800 && b.t !== 'pre') {
        const parts = b.x.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [b.x];
        let cur = '';
        for (const p of parts) { if ((cur + p).length > 900 && cur) { fin.push({ t: b.t, x: cur.trim() }); cur = ''; } cur += p; }
        if (cur.trim()) fin.push({ t: b.t, x: cur.trim() });
      } else fin.push(b);
    }
    return fin;
  }

  function chunk(blocks, size, label) {
    const secs = [];
    for (let i = 0; i < blocks.length; i += size) secs.push({ title: `${label} ${secs.length + 1}`, blocks: blocks.slice(i, i + size) });
    if (!secs.length) secs.push({ title: label + ' 1', blocks: [] });
    return secs;
  }
  // pecah berdasarkan judul bila ada banyak judul
  function splitByHeading(blocks, label) {
    const hs = blocks.filter(b => b.t === 'h').length;
    if (hs >= 2 && hs <= 300) {
      const secs = []; let cur = null;
      for (const b of blocks) {
        if (b.t === 'h' || !cur) { cur = { title: b.t === 'h' ? b.x.slice(0, 80) : label + ' 1', blocks: [] }; secs.push(cur); }
        cur.blocks.push(b);
      }
      // gabungkan bagian terlalu kecil
      return secs.flatMap(s => s.blocks.length > 150 ? chunk(s.blocks, 120, s.title.slice(0, 40)) : [s]);
    }
    return chunk(blocks, 90, label);
  }
  function wrap(sections, extra) {
    return Object.assign({ sections, async load(i) { return this.sections[i].blocks; } }, extra);
  }

  async function thumb(blobOrCanvas) {
    try {
      let src = blobOrCanvas;
      if (blobOrCanvas instanceof Blob) src = await createImageBitmap(blobOrCanvas);
      const sw = src.width || src.naturalWidth || 1, sh = src.height || src.naturalHeight || 1;
      // perkecil proporsional agar muat di kotak 180x300 tanpa memotong gambar
      const k = Math.min(180 / sw, 300 / sh, 1);
      const w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(src, 0, 0, w, h);
      return c.toDataURL('image/jpeg', .78);
    } catch (e) { return null; }
  }

  /* ---------- TXT / MD ---------- */
  function parseTxt(text, name) {
    text = text.replace(/\r\n?/g, '\n');
    const txtBlocks = seg => {
      if (!seg.trim()) return [];
      let paras = seg.split(/\n\s*\n/);
      if (paras.length < 3) paras = seg.split('\n');
      return paras.map(p => p.trim()).filter(Boolean).map(p => {
        if (/^#{1,2}\s/.test(p)) return { t: 'h', x: norm(p.replace(/^#+\s*/, '')) };
        if (/^#{3,6}\s/.test(p)) return { t: 'h2', x: norm(p.replace(/^#+\s*/, '')) };
        return { t: 'p', x: norm(p) };
      });
    };
    const lines = text.split('\n'), blocks = [], buf = [];
    const flush = () => { if (buf.length) { blocks.push(...txtBlocks(buf.join('\n'))); buf.length = 0; } };
    for (let i = 0; i < lines.length; i++) {
      const f = fenceOpen(lines[i]);
      if (f) {
        flush();
        const code = []; i++;
        while (i < lines.length) {
          if (fenceClose(lines[i], f)) { i++; break; }
          code.push(lines[i]); i++;
        }
        i--;
        const x = cleanPre(code.join('\n')); if (x) blocks.push({ t: 'pre', x });
        continue;
      }
      buf.push(lines[i]);
    }
    flush();
    return wrap(splitByHeading(blocks, 'Bagian'), { title: name });
  }

  /* ---------- HTML ---------- */
  function parseHtml(text, name) {
    const doc = new DOMParser().parseFromString(text, 'text/html');
    const title = norm(doc.title) || name;
    const blocks = walk(doc.body || doc.documentElement, { images: true });
    return wrap(splitByHeading(blocks, 'Bagian'), { title });
  }

  /* ---------- DOCX ---------- */
  async function parseDocx(buf, name) {
    await loadScript('vendor/mammoth.browser.min.js');
    const r = await window.mammoth.convertToHtml({ arrayBuffer: buf });
    const doc = new DOMParser().parseFromString('<body>' + r.value + '</body>', 'text/html');
    const blocks = walk(doc.body, { images: true });
    return wrap(splitByHeading(blocks, 'Bagian'), { title: name });
  }

  /* ---------- EPUB ---------- */
  async function parseEpub(buf, name) {
    await loadScript('vendor/jszip.min.js');
    const zip = await window.JSZip.loadAsync(buf);
    // cari entri zip: cocokkan persis, lalu hasil decode URI, lalu tanpa peduli huruf besar/kecil
    let lower = null;
    const findFile = p => {
      if (!p) return null;
      const clean = String(p).replace(/^\.?\//, '');
      let f = zip.file(p) || zip.file(clean);
      if (f) return f;
      try { const d = decodeURIComponent(clean); f = zip.file(d); if (f) return f; } catch (e) {}
      if (!lower) {
        lower = new Map();
        for (const k of Object.keys(zip.files)) {
          const lk = k.replace(/^\.?\//, '').toLowerCase();
          if (!lower.has(lk)) lower.set(lk, zip.files[k]);
        }
      }
      return lower.get(clean.toLowerCase()) || null;
    };
    const read = async p => { const f = findFile(p); return f ? f.async('string') : null; };
    const xml = s => new DOMParser().parseFromString(s, 'application/xml');
    const cont = await read('META-INF/container.xml');
    if (!cont) throw new Error('File EPUB tidak lengkap');
    const opfPath = xml(cont).querySelector('rootfile').getAttribute('full-path');
    const base = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
    const opf = xml(await read(opfPath));
    const resolve = (from, rel) => {
      rel = (rel || '').split('#')[0];
      const parts = (from.slice(0, from.lastIndexOf('/') + 1) + rel).split('/');
      const st = []; for (const p of parts) { if (p === '..') st.pop(); else if (p !== '.' && p !== '') st.push(p); }
      const s = st.join('/');
      try { return decodeURIComponent(s); } catch (e) { return s; }
    };
    const man = {};
    opf.querySelectorAll('manifest > item').forEach(it => { man[it.getAttribute('id')] = { href: resolve(opfPath, it.getAttribute('href')), type: it.getAttribute('media-type'), props: it.getAttribute('properties') || '' }; });
    const title = norm((opf.getElementsByTagNameNS('*', 'title')[0] || {}).textContent) || name;
    const author = norm((opf.getElementsByTagNameNS('*', 'creator')[0] || {}).textContent);
    const spine = [...opf.querySelectorAll('spine > itemref')].map(r => man[r.getAttribute('idref')]).filter(x => x && /html|xml/.test(x.type || 'html'));
    // daftar isi
    const toc = {};
    try {
      const nav = Object.values(man).find(m => m.props.includes('nav'));
      if (nav) {
        const d = new DOMParser().parseFromString(await read(nav.href), 'application/xhtml+xml');
        d.querySelectorAll('nav a[href], a[href]').forEach(a => { const h = resolve(nav.href, a.getAttribute('href')); if (!toc[h]) toc[h] = norm(a.textContent); });
      } else {
        const ncxId = opf.querySelector('spine').getAttribute('toc');
        const ncx = man[ncxId] || Object.values(man).find(m => /ncx/.test(m.type));
        if (ncx) {
          const d = xml(await read(ncx.href));
          d.querySelectorAll('navPoint').forEach(np => { const c = np.querySelector('content'); const l = np.querySelector('navLabel text'); if (c && l) { const h = resolve(ncx.href, c.getAttribute('src')); if (!toc[h]) toc[h] = norm(l.textContent); } });
        }
      }
    } catch (e) {}
    // sampul
    let cover = null;
    try {
      let ci = Object.values(man).find(m => m.props.includes('cover-image'));
      if (!ci) { const meta = opf.querySelector('meta[name="cover"]'); if (meta) ci = man[meta.getAttribute('content')]; }
      if (!ci) ci = Object.values(man).find(m => /image/.test(m.type) && /cover/i.test(m.href));
      if (ci) { const f = findFile(ci.href); if (f) { const b = await f.async('blob'); cover = await thumb(b); } }
    } catch (e) {}
    const urls = {};
    const sections = spine.map((s, i) => ({ title: toc[s.href] || null, href: s.href, blocks: null }));
    const doc = {
      title, author, cover, sections,
      async load(i) {
        const sec = this.sections[i];
        if (sec.blocks) return sec.blocks;
        const src = await read(sec.href);
        let d = new DOMParser().parseFromString(src || '', 'application/xhtml+xml');
        if (d.querySelector('parsererror')) d = new DOMParser().parseFromString(src || '', 'text/html');
        const body = d.body || d.getElementsByTagName('body')[0] || d.documentElement;
        const blocks = walk(body, { images: true });
        for (const b of blocks) if (b.t === 'img') {
          // gambar data: / http(s): tidak ada di dalam zip
          if (/^(data:|https?:)/i.test(b.src)) continue;
          const p = resolve(sec.href, b.src);
          if (!urls[p]) { const f = findFile(p); if (f) urls[p] = URL.createObjectURL(await f.async('blob')); }
          b.src = urls[p] || '';
        }
        sec.blocks = blocks.filter(b => b.t !== 'img' || b.src);
        if (!sec.title) { const h = blocks.find(b => b.t === 'h' || b.t === 'h2'); sec.title = h ? h.x.slice(0, 80) : `Bagian ${i + 1}`; }
        return sec.blocks;
      }
    };
    sections.forEach((s, i) => { if (!s.title) s.title = `Bagian ${i + 1}`; });
    return doc;
  }

  /* ---------- MOBI / AZW3 / FB2 (lewat foliate-js) ---------- */
  const strOf = v => typeof v === 'string' ? v : v && typeof v === 'object' ? (v.name ? strOf(v.name) : Object.values(v)[0] || '') : '';
  async function fromFoliate(book, name) {
    const md = book.metadata || {};
    const title = norm(strOf(md.title)) || name;
    const au = Array.isArray(md.author) ? md.author : md.author ? [md.author] : [];
    const author = norm(au.map(strOf).filter(Boolean).join(', '));
    let cover = null;
    try { const b = await (book.getCover && book.getCover()); if (b && b.size) cover = await thumb(b); } catch (e) {}
    const idx = book.sections.map((s, i) => i).filter(i => book.sections[i].load && book.sections[i].linear !== 'no');
    // judul dari daftar isi
    const tocT = {};
    const flat = (arr) => (arr || []).forEach(t => {
      try { if (t.href && book.resolveHref) { const r = book.resolveHref(t.href); if (r && r.index != null && !tocT[r.index]) tocT[r.index] = norm(t.label); } } catch (e) {}
      flat(t.subitems);
    });
    flat(book.toc);
    const sections = idx.map(i => ({ title: tocT[i] || null, src: i, blocks: null }));
    const doc = {
      title, author, cover, sections,
      async load(i) {
        const sec = this.sections[i]; if (sec.blocks) return sec.blocks;
        const url = await book.sections[sec.src].load();
        const html = await (await fetch(url)).text();
        let d = new DOMParser().parseFromString(html, 'application/xhtml+xml');
        if (d.querySelector('parsererror')) d = new DOMParser().parseFromString(html, 'text/html');
        const body = d.body || d.getElementsByTagName('body')[0] || d.documentElement;
        const blocks = walk(body, { images: true }).filter(b => b.t !== 'img' || /^(blob:|data:image)/.test(b.src));
        sec.blocks = blocks;
        if (!sec.title) { const h = blocks.find(b => b.t === 'h' || b.t === 'h2'); sec.title = h ? h.x.slice(0, 80) : `Bagian ${i + 1}`; }
        return blocks;
      }
    };
    // bagian tanpa isi (halaman sampul kosong dsb.) tetap ada; beri nama sementara
    sections.forEach((s, i) => { if (!s.title) s.title = `Bagian ${i + 1}`; });
    if (!sections.length) throw new Error('Buku ini tidak berisi teks');
    return doc;
  }
  function mobiDrm(buf) {
    try {
      const v = new DataView(buf); const off = v.getUint32(78);
      return v.getUint16(off + 12) !== 0; // kolom enkripsi di header PalmDOC
    } catch (e) { return false; }
  }
  async function parseMobi(buf, name) {
    if (mobiDrm(buf)) throw Object.assign(new Error('Buku ini dilindungi DRM (dibeli dari Kindle Store), jadi hanya bisa dibuka di aplikasi Kindle.'), { drm: true });
    await loadScript('vendor/foliate-mobi-fb2.min.js');
    const fail = () => { throw new Error('font'); };
    const book = await new window.JBFoliate.MOBI({ unzlib: fail }).open(new Blob([buf]));
    return fromFoliate(book, name);
  }
  async function parseFb2(buf, name, zipped) {
    await loadScript('vendor/foliate-mobi-fb2.min.js');
    let blob = new Blob([buf], { type: 'application/xml' });
    if (zipped) {
      await loadScript('vendor/jszip.min.js');
      const zip = await window.JSZip.loadAsync(buf);
      const f = Object.values(zip.files).find(x => !x.dir && /\.fb2$/i.test(x.name));
      if (!f) throw new Error('Tidak ada file FB2 di dalam zip');
      blob = new Blob([await f.async('arraybuffer')], { type: 'application/xml' });
    }
    return fromFoliate(await window.JBFoliate.makeFB2(blob), name);
  }
  /* ---------- Komik CBZ ---------- */
  async function parseCbz(buf, name, per = 10) {
    await loadScript('vendor/jszip.min.js');
    const zip = await window.JSZip.loadAsync(buf);
    const coll = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
    const files = Object.values(zip.files).filter(f => !f.dir && /\.(jpe?g|png|webp|gif|avif|bmp)$/i.test(f.name) && !/(^|\/)(__MACOSX|\.)/.test(f.name)).sort((a, b) => coll.compare(a.name, b.name));
    if (!files.length) throw new Error('Tidak ada gambar di file komik ini');
    let cover = null; try { cover = await thumb(await files[0].async('blob')); } catch (e) {}
    const secs = [];
    for (let i = 0; i < files.length; i += per) secs.push({ title: per === 1 ? `Halaman ${i + 1}` : `Halaman ${i + 1}–${Math.min(files.length, i + per)}`, files: files.slice(i, i + per), start: i, blocks: null });
    return {
      title: name, author: '', cover, sections: secs, pages: files.length,
      async load(i) {
        const s = this.sections[i]; if (s.blocks) return s.blocks;
        s.blocks = [];
        for (const f of s.files) s.blocks.push({ t: 'img', src: URL.createObjectURL(await f.async('blob')), alt: '' });
        return s.blocks;
      }
    };
  }

  /* ---------- PDF ---------- */
  async function parsePdf(buf, name, per = 10) {
    await loadScript('vendor/pdf.min.js');
    const lib = window.pdfjsLib;
    lib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
    const pdf = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise;
    let title = name;
    try { const m = await pdf.getMetadata(); const t = norm(m.info && m.info.Title); if (t && t.length > 2 && !/^(untitled|anonymous|\(anonymous\))|microsoft word|^document\d*$/i.test(t)) title = t; } catch (e) {}
    let cover = null;
    try { const c = await renderPage(pdf, 1, 180); cover = await thumb(c); } catch (e) {}
    const PER = per, N = pdf.numPages;
    const sections = [];
    for (let a = 1; a <= N; a += PER) { const b = Math.min(N, a + PER - 1); sections.push({ title: a === b ? `Hal. ${a}` : `Hal. ${a}–${b}`, from: a, to: b, blocks: null }); }
    return {
      title, cover, sections, pdf, isPdf: true, pages: N, per: PER,
      async load(i) {
        const sec = this.sections[i];
        if (sec.blocks) return sec.blocks;
        const out = [];
        for (let p = sec.from; p <= sec.to; p++) {
          const page = await pdf.getPage(p);
          const tc = await page.getTextContent();
          const bl = pdfBlocks(tc.items, tc.styles);
          const chars = bl.reduce((a, b) => a + b.x.length, 0);
          if (PER > 1 && (p > sec.from || i > 0)) out.push({ t: 'pgmark', x: '', pg: p });
          // halaman berupa gambar (sampul, ilustrasi, hasil scan): tampilkan gambarnya utuh
          if (chars < 160) { const v = page.getViewport({ scale: 1 }); out.push({ t: 'pdfimg', page: p, x: '', pg: p, ar: v.width / v.height }); bl.forEach(b => { b.pg = p; }); }
          else {
            const v = page.getViewport({ scale: 1 });
            const ims = await pdfImageBlocks(page, v.width, v.height);
            pdfMergeBlocks(bl, ims).forEach(b => { b.pg = p; out.push(b); });
          }
        }
        sec.blocks = out;
        return out;
      },
      renderPage: (n, w) => renderPage(pdf, n, w)
    };
  }
  async function renderPage(pdf, n, width) {
    const page = await pdf.getPage(n);
    const v1 = page.getViewport({ scale: 1 });
    const scale = width / v1.width * (window.devicePixelRatio > 1 ? 1.5 : 1);
    const v = page.getViewport({ scale });
    const c = document.createElement('canvas'); c.width = v.width; c.height = v.height;
    await page.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
    return c;
  }
  function pdfGetObj(page, id) {
    return new Promise(res => {
      let done = false, timer;
      const fin = o => { if (!done) { done = true; clearTimeout(timer); res(o || null); } };
      timer = setTimeout(() => fin(null), 1500);
      try {
        const stores = [page.objs, page.commonObjs];
        for (const st of stores) {
          if (st && st.has && st.get && st.has(id)) {
            try { const o = st.get(id); if (o) { fin(o); return; } } catch (e) {}
          }
        }
        let pending = false;
        for (const st of stores) {
          if (st && st.get) { try { st.get(id, o => fin(o)); pending = true; } catch (e) {} }
        }
        if (!pending) fin(null);
      } catch (e) { fin(null); }
    });
  }
  function pdfCanvasOf(img) {
    if (!img) return null;
    let bmp = img.bitmap || (typeof ImageBitmap !== 'undefined' && img instanceof ImageBitmap ? img : null);
    if (!bmp && img.data && !img.data.length && img.data.width) bmp = img.data;
    const d = img.data;
    const w = (bmp && bmp.width) || img.width || 0, h = (bmp && bmp.height) || img.height || 0;
    if (!w || !h || (!bmp && !d)) return null;
    const n = w * h;
    if (!bmp && (!d.length || d.length < n)) return null;
    const k = Math.min(1, 1600 / Math.max(w, h));
    const ow = Math.max(1, Math.round(w * k)), oh = Math.max(1, Math.round(h * k));
    const c = document.createElement('canvas'); c.width = ow; c.height = oh;
    const g = c.getContext('2d');
    if (bmp) { g.drawImage(bmp, 0, 0, ow, oh); return c; }
    const ch = d.length >= n * 4 ? 4 : d.length >= n * 3 ? 3 : 1;
    let id;
    if (ch === 4) {
      const arr = d instanceof Uint8ClampedArray && d.length === n * 4 ? d : (d.buffer ? new Uint8ClampedArray(d.buffer, d.byteOffset, n * 4) : new Uint8ClampedArray(d).subarray(0, n * 4));
      id = new ImageData(arr, w, h);
    } else {
      const arr = new Uint8ClampedArray(n * 4);
      if (ch === 3) { for (let i = 0, j = 0; i < n; i++, j += 3) { arr[i * 4] = d[j]; arr[i * 4 + 1] = d[j + 1]; arr[i * 4 + 2] = d[j + 2]; arr[i * 4 + 3] = 255; } }
      else { for (let i = 0; i < n; i++) { const v = d[i]; arr[i * 4] = v; arr[i * 4 + 1] = v; arr[i * 4 + 2] = v; arr[i * 4 + 3] = 255; } }
      id = new ImageData(arr, w, h);
    }
    if (k === 1) g.putImageData(id, 0, 0);
    else {
      const t = document.createElement('canvas'); t.width = w; t.height = h;
      t.getContext('2d').putImageData(id, 0, 0);
      g.drawImage(t, 0, 0, ow, oh);
    }
    return c;
  }
  async function pdfImgUrl(img) {
    try {
      const c = pdfCanvasOf(img); if (!c) return '';
      let url = '';
      try { const b = await new Promise(r => c.toBlob(r, 'image/png')); if (b) url = URL.createObjectURL(b); } catch (e) {}
      if (!url) { try { url = c.toDataURL('image/png'); } catch (e) {} }
      return url;
    } catch (e) { return ''; }
  }
  async function pdfImageBlocks(page, pageW, pageH) {
    let ops;
    try { ops = await page.getOperatorList(); } catch (e) { return []; }
    const O = (window.pdfjsLib && window.pdfjsLib.OPS) || {};
    const fn = ops.fnArray || [], ar = ops.argsArray || [];
    const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
    let ctm = [1, 0, 0, 1, 0, 0]; const stack = [], seen = new Map(), cand = [];
    const add = (id, inline) => {
      if (cand.length >= 120) return;
      const xs = [], ys = [];
      for (const [ux, uy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        xs.push(ctm[0] * ux + ctm[2] * uy + ctm[4]);
        ys.push(ctm[1] * ux + ctm[3] * uy + ctm[5]);
      }
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const w = x1 - x0, h = y1 - y0;
      if (w < 24 || h < 24 || w * h < 1400) return;
      if (w > pageW * .95 && h > pageH * .95) return;
      const ix = Math.max(0, Math.min(pageW, x1) - Math.max(0, x0));
      const iy = Math.max(0, Math.min(pageH, y1) - Math.max(0, y0));
      if (ix <= 0 || iy <= 0 || ix * iy < w * h * .25) return;
      if (!inline) {
        if (!id) return;
        const prev = seen.get(id) || [];
        if (prev.some(b => Math.abs(b.x - x0) < 8 && Math.abs(b.y - y1) < 8)) return;
        prev.push({ x: x0, y: y1 }); seen.set(id, prev);
      }
      cand.push({ id, inline, top: y1 });
    };
    for (let i = 0; i < fn.length; i++) {
      const f = fn[i], a = ar[i] || [];
      if (f === O.save) stack.push(ctm.slice());
      else if (f === O.restore) ctm = stack.pop() || [1, 0, 0, 1, 0, 0];
      else if (f === O.transform) ctm = mul(ctm, a);
      else if (f === O.paintFormXObjectBegin) { stack.push(ctm.slice()); if (Array.isArray(a[0]) && a[0].length === 6) ctm = mul(ctm, a[0]); }
      else if (f === O.paintFormXObjectEnd) ctm = stack.pop() || [1, 0, 0, 1, 0, 0];
      else if (f === O.paintImageXObject) add(a[0], null);
      else if (f === O.paintInlineImageXObject) add(null, a[0]);
    }
    const cache = new Map();
    const got = await Promise.all(cand.map(async c => {
      try {
        let src = '';
        if (c.inline) src = await pdfImgUrl(c.inline);
        else {
          if (!cache.has(c.id)) cache.set(c.id, (async () => { const o = await pdfGetObj(page, c.id); return o ? await pdfImgUrl(o) : ''; })());
          src = await cache.get(c.id);
        }
        return src ? { src, top: c.top } : null;
      } catch (e) { return null; }
    }));
    return got.filter(Boolean).sort((a, b) => b.top - a.top).slice(0, 24);
  }
  function pdfMergeBlocks(bl, ims) {
    const res = []; let j = 0;
    const img = im => ({ t: 'img', src: im.src, alt: '', pg: 0 });
    for (const b of bl) {
      while (j < ims.length && b._y < ims[j].top) { res.push(img(ims[j])); j++; }
      res.push({ t: b.t, x: b.x });
    }
    while (j < ims.length) { res.push(img(ims[j])); j++; }
    return res;
  }
  function pdfStrongCode(s) {
    return /^(?:def|class)\s+[A-Za-z_$]\w*\s*(?:\([^)]*\))?\s*:\s*(?:#.*)?$/.test(s) ||
      /^(?:async\s+)?function\s+[A-Za-z_$]\w*\s*\([^)]*\)\s*\{?$/.test(s) ||
      /^(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=\s*\S/.test(s) ||
      /^<\/?[A-Za-z][\w:-]*(?:\s+[^>]*)?\/?>$/.test(s) ||
      (/=>/.test(s) && /[({;=]/.test(s)) ||
      /^(?:return|throw|yield)\s+(?:["'`\d\[{(!+-]|[A-Za-z_$][\w$.[\]()]*\s*(?:["'`;+\-*/%.<>=)]|$))/.test(s) ||
      /^[A-Za-z_$][\w$.[\]()]*\s*(?:\*\*=|\/\/=|<<=|>>=|[+\-*/%&|^]=|=(?!=))\s*\S/.test(s) ||
      /^[A-Za-z_$][\w$.*]*\(.*\)\s*;$/.test(s);
  }
  function pdfCodeLike(s, raw) {
    if (!s) return false;
    if (pdfStrongCode(s)) return true;
    if (/^(?:import|from|package|using|namespace)\s+[\w.*{} ,]+$/.test(s)) return true;
    if (/^(?:return|throw|yield)\s+(?:["'`\d\[{(!+-]|[A-Za-z_$][\w$.[\]()]*\s*(?:["'`;+\-*/%.<>=)]|$))/.test(s)) return true;
    if (/^(?:if|elif|else|for|while|try|except|finally|with|switch|case|catch|do)\b/.test(s) && /[;(){}\[\]=<>+\-*/%&|:]/.test(s)) return true;
    if (/^[A-Za-z_$][\w$.[\]()]*\s*(?:\*\*=|\/\/=|<<=|>>=|[+\-*/%&|^]=|=(?!=))\s*\S/.test(s)) return true;
    if (/^[A-Za-z_$][\w$.*]*\(.*\)\s*;?$/.test(s)) return true;
    if (/[;{}]\s*$/.test(s) && /[A-Za-z0-9_$)\]}]/.test(s)) return true;
    if (/(?:&&|\|\||===|!==|=>|->|::)/.test(s)) return true;
    if (/<[/!]?[A-Za-z][^>]*>/.test(s)) return true;
    if (/^\s{2,}\S/.test(raw) && /[=(){}\[\];<>]|^(?:\s*)(?:return|if|for|while|def|class|const|let|var|function)\b/.test(raw)) return true;
    return false;
  }
  function pdfBlocks(items, styles) {
    const lines = [];
    let cur = null;
    for (const it of items) {
      if (!it.str && !it.hasEOL) continue;
      const y = it.transform[5], x = it.transform[4], h = Math.abs(it.transform[3]) || it.height || 10;
      if (!cur || Math.abs(cur.y - y) > h * 0.5) { cur = { y, x, h, s: '', items: [] }; lines.push(cur); }
      const st = it.fontName && styles && styles[it.fontName];
      cur.items.push({ s: it.str || '', x, y, w: it.width || 0, h, mono: !!(st && st.fontFamily === 'monospace') });
      cur.s += it.str; if (it.hasEOL) cur.s += ' ';
      cur.h = Math.max(cur.h, h);
    }
    const heights = lines.map(l => l.h).sort((a, b) => a - b);
    const bodyH = heights[Math.floor(heights.length / 2)] || 10;
    for (const l of lines) {
      l.text = l.s.replace(/\s+/g, ' ').trim();
      let total = 0, mc = 0, htxt = '', prevQ = null;
      for (const q of l.items) {
        const n = q.s.replace(/\s/g, '').length;
        if (!n) continue;
        total += n; if (q.mono) mc += n;
        if (prevQ && q.s && !/\s$/.test(htxt) && !/^\s/.test(q.s) && q.x - (prevQ.x + prevQ.w) > Math.min(prevQ.h, q.h) * .12) htxt += ' ';
        htxt += q.s; prevQ = q;
      }
      l.htext = htxt.replace(/\s+/g, ' ').trim();
      const isHead = l.h > bodyH * 1.25 && l.text.length < 120;
      l.head = isHead;
      l.mono = total > 0 && mc / total >= .7 && !isHead;
      l.heur = total > 0 && mc === 0 && !isHead && !/^\d{1,4}$/.test(l.text) && (pdfCodeLike(l.text, l.s) || pdfCodeLike(l.htext, l.s));
      l.strong = l.heur && (pdfStrongCode(l.text) || pdfStrongCode(l.htext));
      l.code = l.mono || l.heur;
    }
    const groupAt = new Map();
    for (let i = 0; i < lines.length;) {
      if (!lines[i].code) { i++; continue; }
      let j = i + 1, prevL = lines[i];
      while (j < lines.length && lines[j].code) {
        const n = lines[j], dy = prevL.y - n.y, mh = Math.max(prevL.h, n.h);
        if (dy > mh * 4 || dy < -mh * 2) break;
        prevL = n; j++;
      }
      const run = lines.slice(i, j);
      if (run.length >= 2 || run[0].mono || run.some(x => x.strong)) { groupAt.set(i, j); i = j; } else i++;
    }
    const median = a => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
    const makePre = (a, b) => {
      const gl = lines.slice(a, b);
      let minX = Infinity; const units = [];
      for (const l of gl) for (const q of l.items) {
        if (!q.s) continue;
        if (q.x < minX) minX = q.x;
        if (q.w > 0) units.push(q.w / q.s.length);
      }
      if (!isFinite(minX)) return null;
      const cw = median(units) || .6 * (median(gl.map(l => l.h)) || 10);
      if (!(cw > 0)) return null;
      const diffs = [];
      for (let k = 1; k < gl.length; k++) { const d = gl[k - 1].y - gl[k].y; if (d > .1) diffs.push(d); }
      let step = Math.max(gl[0].h, 8) * 1.4;
      if (diffs.length) { const dm = Math.min(...diffs); step = median(diffs.filter(d => d <= dm * 1.5)) || dm; }
      const rows = []; let prevY = null;
      for (const l of gl) {
        if (prevY !== null) {
          const dy = prevY - l.y;
          if (dy > step * 1.5) { const nb = Math.max(0, Math.round(dy / step) - 1); for (let k = 0; k < nb; k++) rows.push(''); }
        }
        let line = '';
        for (const q of l.items) {
          if (!q.s) continue;
          const col = Math.max(0, Math.round((q.x - minX) / cw));
          if (line.length < col) line += ' '.repeat(col - line.length);
          line += q.s;
        }
        rows.push(line.replace(/[ \t]+$/, ''));
        prevY = l.y;
      }
      const x = rows.join('\n').replace(/[ \t]+$/gm, '').slice(0, 8000);
      return x.trim() ? { t: 'pre', x, _y: gl[0].y, head: false } : null;
    };
    const blocks = []; let para = null, prev = null;
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      const end = groupAt.get(i);
      if (end) {
        const pre = makePre(i, end);
        if (pre) { blocks.push(pre); para = null; prev = null; i = end - 1; continue; }
      }
      const s = l.text;
      if (!s) { prev = null; continue; }
      if (/^\d{1,4}$/.test(s) && lines.length > 3) continue; // nomor halaman
      const gap = prev ? (prev.y - l.y) : 0;
      const isHead = l.h > bodyH * 1.25 && s.length < 120;
      const newPara = !para || isHead || para.head || gap > Math.max(l.h, prev ? prev.h : 0) * 1.55 || gap < -2 ||
        (prev && /[.!?:"”]$/.test(prev.s.trim()) && Math.abs(l.x - prev.x) > 6);
      if (newPara) { para = { t: isHead ? (l.h > bodyH * 1.6 ? 'h' : 'h2') : 'p', x: s, head: isHead, _y: l.y }; blocks.push(para); }
      else { para.x = /-$/.test(para.x) && /^[a-z]/.test(s) ? para.x.slice(0, -1) + s : para.x + ' ' + s; }
      prev = l;
    }
    return blocks.map(b => ({ t: b.t, x: b.t === 'pre' ? b.x : norm(b.x), _y: b._y })).filter(b => b.x);
  }

  /* ---------- Artikel web (markdown dari pembaca jarak jauh) ---------- */
  function absUrl(u, base) { try { return new URL(u, base).href; } catch (e) { return null; } }
  function parseMarkdown(md, base) {
    const lines = md.replace(/\r/g, '').split('\n');
    const blocks = []; let para = [];
    const linkRe = /\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    const flush = () => {
      if (!para.length) return;
      let raw = para.join(' '); para = [];
      const links = []; let m;
      const imgs = [];
      raw = raw.replace(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g, (_, a, u) => { imgs.push({ t: 'img', src: absUrl(u, base), alt: a }); return ''; });
      linkRe.lastIndex = 0;
      while ((m = linkRe.exec(raw))) { const u = absUrl(m[2], base); if (u && m[1].trim()) links.push({ t: m[1].replace(/[*_`]/g, '').trim().slice(0, 60), u }); }
      const text = norm(raw.replace(linkRe, '$1').replace(/[*_`]{1,3}/g, '').replace(/^>\s*/, ''));
      imgs.forEach(i => i.src && blocks.push(i));
      if (!text) { if (links.length) blocks.push({ t: 'linkset', x: '', links }); return; }
      const linkChars = links.reduce((a, l) => a + l.t.length, 0);
      if (links.length >= 2 && linkChars / text.length > 0.6) { blocks.push({ t: 'linkset', x: '', links }); return; }
      const b = { t: 'p', x: text }; if (links.length) b.links = links.slice(0, 6); blocks.push(b);
    };
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      const f = fenceOpen(ln);
      if (f) {
        flush();
        const code = []; i++;
        while (i < lines.length) {
          if (fenceClose(lines[i], f)) { i++; break; }
          code.push(lines[i]); i++;
        }
        i--;
        const x = cleanPre(code.join('\n')); if (x) blocks.push({ t: 'pre', x });
        continue;
      }
      const s = ln.trim();
      if (!s) { flush(); continue; }
      if (/^(-{3,}|\*{3,}|={3,})$/.test(s)) { flush(); continue; }
      let m;
      if ((m = s.match(/^(#{1,6})\s+(.*)/))) { flush(); const tx = norm(m[2].replace(linkRe, '$1').replace(/[*_`#]/g, '')); if (tx) blocks.push({ t: m[1].length <= 2 ? 'h' : 'h2', x: tx }); continue; }
      if ((m = s.match(/^([-*+]|\d+[.)])\s+(.*)/))) { flush(); para.push(m[2]); flush(); const last = blocks[blocks.length - 1]; if (last && last.t === 'p') last.t = 'li'; continue; }
      if (/^\|.*\|$/.test(s)) { if (/^\|[\s:-|]+\|$/.test(s)) continue; para.push(s.split('|').map(c => c.trim()).filter(Boolean).join(' · ')); flush(); continue; }
      para.push(s);
    }
    flush();
    // gabungkan linkset berurutan
    const fin = [];
    for (const b of blocks) { const l = fin[fin.length - 1]; if (b.t === 'linkset' && l && l.t === 'linkset') l.links.push(...b.links); else fin.push(b); }
    return fin;
  }
  function parseArticleHtml(html, base) {
    const d = new DOMParser().parseFromString(html, 'text/html');
    const title = norm(d.title);
    d.querySelectorAll('script,style,noscript,nav,footer,header,aside,form,iframe,[role=navigation],[aria-hidden=true]').forEach(e => e.remove());
    const root = d.querySelector('article') || d.querySelector('main') || d.body;
    const blocks = walk(root, { images: true, links: true });
    blocks.forEach(b => { if (b.t === 'img') b.src = absUrl(b.src, base); if (b.links) b.links.forEach(l => l.u = absUrl(l.u, base)); });
    return { title, blocks: blocks.filter(b => b.t !== 'img' || b.src) };
  }

  async function parseFile(file, opts = {}) {
    const name = file.name.replace(/\.fb2\.zip$/i, '').replace(/\.[^.]+$/, '');
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    let type = ext;
    if (file.type === 'application/pdf') type = 'pdf';
    if (file.type === 'application/epub+zip') type = 'epub';
    if (['htm', 'xhtml'].includes(type)) type = 'html';
    if (['text', 'md', 'markdown'].includes(type)) type = 'txt';
    if (['azw', 'azw3', 'kf8', 'prc'].includes(type)) type = 'azw3';
    if (/\.fb2\.zip$/i.test(file.name) || type === 'fbz') type = 'fbz';
    if (type === 'zip' && !/\.fb2\.zip$/i.test(file.name)) type = 'cbz';
    const buf = await file.arrayBuffer();
    return parseBuf(buf, type, name, opts);
  }
  async function parseBuf(buf, type, name, opts = {}) {
    let doc;
    if (type === 'pdf') doc = await parsePdf(buf, name, opts.per || 10);
    else if (type === 'epub') doc = await parseEpub(buf, name);
    else if (type === 'docx') doc = await parseDocx(buf, name);
    else if (type === 'mobi' || type === 'azw3') doc = await parseMobi(buf, name);
    else if (type === 'fb2') doc = await parseFb2(buf, name, false);
    else if (type === 'fbz') doc = await parseFb2(buf, name, true);
    else if (type === 'cbz') doc = await parseCbz(buf, name, opts.per || 10);
    else if (type === 'html') doc = parseHtml(new TextDecoder().decode(buf), name);
    else if (type === 'txt') doc = parseTxt(new TextDecoder().decode(buf), name);
    else throw new Error('Format ini belum didukung');
    doc.type = type;
    return doc;
  }
  return { parseFile, parseBuf, parseMarkdown, parseArticleHtml, splitByHeading, wrap, norm, absUrl };
})();
