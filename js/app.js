/* Jendela Baca — aplikasi utama */
const VERSION = 20, VERSION_DATE = '28 Des 2026';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SVG = {
  speak: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>',
  dots: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 19V5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h6"/></svg>',
  stop: '<svg viewBox="0 0 24 24" class="fill"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
  play: '<svg viewBox="0 0 24 24" class="fill"><path d="M8 5v14l11-7z"/></svg>',
  globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18 15l.7 2.3L21 18l-2.3.7L18 21l-.7-2.3L15 18l2.3-.7z"/></svg>',
  eye: '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.6"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24"><path d="M3 3l18 18"/><path d="M10.6 6.2A9.6 9.6 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.1 3.6M6.3 8.1A16.7 16.7 0 0 0 2 12s3.5 6 10 6a9.8 9.8 0 0 0 4-.8"/><path d="M9.9 9.9a2.6 2.6 0 0 0 3.7 3.7"/></svg>',
  refresh: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg>',
  download: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>'
};
const COVER_COLORS = [['#3D6AE0', '#7A4FD8'], ['#2F8F83', '#1E5E7A'], ['#D9675A', '#9C3D6B'], ['#E09A3D', '#B4532A'], ['#4C9A4A', '#2D6A4F'], ['#5A67D8', '#2C3E8F'], ['#C2185B', '#7B1FA2'], ['#00838F', '#1565C0']];
const FMT = { pdf: 'PDF', epub: 'EPUB', docx: 'DOCX', txt: 'TXT', html: 'HTML', web: 'WEB', mobi: 'MOBI', azw3: 'AZW3', fb2: 'FB2', fbz: 'FB2', cbz: 'CBZ' };

/* ===================== umum ===================== */
let toastT = null;
function toast(msg, action, fn, ms = 3200) {
  const t = $('#toast'); t.innerHTML = '';
  // tiap bagian kalimat (dipisah " · ") tidak dipotong di tengah
  const s = document.createElement('span'); s.className = 'tmsg';
  String(msg).split(' · ').forEach((p, i) => { if (i) s.append(' · '); const n = document.createElement('span'); n.className = 'nw'; n.textContent = p; s.appendChild(n); });
  t.appendChild(s);
  if (action) { const b = document.createElement('button'); b.textContent = action; b.onclick = () => { hideToast(); fn && fn(); }; t.appendChild(b); }
  t.hidden = false; clearTimeout(toastT); toastT = setTimeout(hideToast, ms);
}
function hideToast() { $('#toast').hidden = true; }

let dlgResolve = null;
const DLG_IC = { exit: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>' };
function confirmDlg({ title, text, ok = 'Ya', cancel = 'Batal', danger = false, icon = null }) {
  if (!icon) icon = /^Keluar/.test(title) ? 'exit' : /^Hapus/.test(title) ? 'trash' : null;
  return new Promise(res => {
    dlgResolve = res;
    $('#dlg').innerHTML = `${icon ? `<span class="dlg-ic ${danger ? 'danger' : ''}"><svg viewBox="0 0 24 24">${DLG_IC[icon]}</svg></span>` : ''}<h3>${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}<div class="acts"><button class="btn" data-a="0">${esc(cancel)}</button><button class="btn ${danger ? 'danger' : 'primary'}" data-a="1">${esc(ok)}</button></div>`;
    $('#dlgWrap').hidden = false;
    $$('#dlg [data-a]').forEach(b => b.onclick = () => closeDlg(b.dataset.a === '1'));
    setTimeout(() => $('#dlg [data-a="1"]').focus(), 50);
  });
}
function closeDlg(v) { $('#dlgWrap').hidden = true; const r = dlgResolve; dlgResolve = null; r && r(!!v); }
function dlgOpen() { return !$('#dlgWrap').hidden; }

let sheetClose = null;
function openSheet(html, onClose) {
  const sh = $('#sheet'); sh.className = 'sheet'; sh.innerHTML = '<div class="grab"></div>' + html; sh.scrollTop = 0;
  $('#sheetWrap').hidden = false; sheetClose = onClose || null;
  return sh;
}
function closeSheet() { if ($('#sheetWrap').hidden) return; $('#sheetWrap').hidden = true; const f = sheetClose; sheetClose = null; f && f(); }
function sheetOpen() { return !$('#sheetWrap').hidden; }
$('#sheetWrap .sheet-back').addEventListener('click', closeSheet);

function addPoints(n) { Settings.set('points', (Settings.get('points') || 0) + n); }
function fmtDate(t) { return new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }); }
function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
function ringHtml(p) {
  const r = 12, c = 2 * Math.PI * r;
  return `<svg class="ring" viewBox="0 0 30 30" aria-label="${p}% dibaca"><circle cx="15" cy="15" r="${r}" class="rb"/><circle cx="15" cy="15" r="${r}" class="rf" stroke-dasharray="${(c * p / 100).toFixed(1)} ${c.toFixed(1)}"/><text x="15" y="16">${p}</text></svg>`;
}
function coverHtml(b, ring = true) {
  const c = COVER_COLORS[hash(b.title || b.id) % COVER_COLORS.length];
  return `<div class="cover" style="--c1:${c[0]};--c2:${c[1]}">${b.cover ? `<img src="${b.cover}" alt="">` : `<span class="ct">${esc(b.title)}</span>`}<span class="cshade"></span><span class="fmt">${FMT[b.type] || ''}</span>${ring && b.type !== 'web' ? ringHtml(bookPct(b)) : ''}</div>`;
}

/* ===================== layar & navigasi ===================== */
const ROOT = ['home', 'browser', 'vocab', 'settings'];
let stack = ['home'];
const cur = () => stack[stack.length - 1];
const onShow = {}, onHide = {};
function show(name, { replace = false, anim = true } = {}) {
  const prev = cur();
  if (replace) stack[stack.length - 1] = name; else if (prev !== name) stack.push(name);
  render(prev, anim);
}
function render(prev, anim = true) {
  const name = cur();
  if (prev && prev !== name && onHide[prev]) onHide[prev]();
  $$('.screen').forEach(s => { const on = s.dataset.screen === name; if (on && s.hidden && anim) { s.classList.remove('enter'); void s.offsetWidth; s.classList.add('enter'); } s.hidden = !on; });
  const tabRoot = stack[1] && ROOT.includes(stack[1]) ? stack[1] : 'home';
  $$('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.go === (ROOT.includes(name) ? name : tabRoot)));
  const full = ['reader', 'cards'].includes(name) || (name === 'browser' && !$('#s-browser').classList.contains('start'));
  $('#tabbar').hidden = full;
  document.body.classList.toggle('reading', full);
  if (onShow[name]) onShow[name](prev);
  if (name === 'home' && pendingReload && !anyOverlay()) location.reload();
}
function popScreen() {
  if (stack.length > 1) { const prev = cur(); stack.pop(); render(prev); }
}
$$('[data-back]').forEach(b => b.addEventListener('click', () => onBack()));
$$('#tabbar button').forEach(b => b.addEventListener('click', () => {
  const g = b.dataset.go; const prev = cur();
  stack = g === 'home' ? ['home'] : ['home', g]; render(prev);
}));

/* ===================== tombol kembali (dua lapis) ===================== */
const BACK_ID = Math.random().toString(36).slice(2);
let cw = null, exiting = false, guardActive = false;
const STANDALONE = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
const USE_HISTORY = !('CloseWatcher' in window) || !STANDALONE;
const guardN = () => history.state && history.state.guard === BACK_ID ? history.state.n : 0;
function armWatcher() {
  if (exiting || cw || !('CloseWatcher' in window)) return;
  try { cw = new CloseWatcher(); cw.onclose = () => { cw = null; armWatcher(); onBack(); }; } catch (e) { cw = null; }
}
function armHistory(withAct) {
  if (exiting || !USE_HISTORY) return;
  if (!guardN()) { history.pushState({ guard: BACK_ID, n: 1 }, ''); guardActive = !!withAct; return; }
  if (withAct && !guardActive) { history.pushState({ guard: BACK_ID, n: guardN() + 1 }, ''); guardActive = true; }
}
function armBack(withAct) { armWatcher(); armHistory(withAct); }
addEventListener('popstate', () => { if (exiting) return; guardActive = false; armBack(false); onBack(); });
['click', 'pointerup', 'touchend', 'keydown'].forEach(ev => addEventListener(ev, () => { if (!exiting) armBack(true); }, true));
addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); onBack(); } });
armBack(false);

let exitOpen = false;
function anyOverlay() { return dlgOpen() || sheetOpen(); }
async function onBack() {
  if (dlgOpen()) { closeDlg(false); return; }
  if (sheetOpen()) { closeSheet(); return; }
  const s = cur();
  if (s === 'cards' && cardsState && cardsState.i < cardsState.q.length) {
    const ok = await confirmDlg({ title: 'Keluar dari latihan?', text: 'Jawaban yang sudah kamu kunci tetap tersimpan.', ok: 'Keluar', cancel: 'Lanjut latihan' });
    if (ok) popScreen(); return;
  }
  if (s === 'browser' && web.idx > 0) { webGo(web.idx - 1); return; }
  if (s !== 'home') { popScreen(); return; }
  if (exitOpen) return;
  exitOpen = true;
  const ok = await confirmDlg({ title: 'Keluar dari Jendela Baca?', text: 'Posisi bacaan dan kosakatamu sudah tersimpan.', ok: 'Keluar', cancel: 'Batal' });
  exitOpen = false;
  if (ok) exitApp();
}
function exitApp() {
  if (window.JBNative) { Settings.flush(); if (book) DB.put('books', book); JBNative.exit(); return; }
  exiting = true;
  if (cw) { cw.destroy(); cw = null; }
  Settings.flush();
  const n = guardN();
  try { window.close(); } catch (e) {}
  setTimeout(() => { if (!document.hidden && n) history.go(-(n + 1)); }, 150);
  setTimeout(() => {
    if (document.hidden) return;
    if (guardN()) history.go(-guardN());
    toast('Tekan tombol kembali sekali lagi untuk keluar');
    setTimeout(() => { exiting = false; armBack(false); }, 4000);
  }, 700);
}

/* ===================== beranda ===================== */
let books = [];
async function loadBooks() { books = (await DB.all('books')) || []; }
const SORTS = { name: 'Nama', type: 'Jenis', size: 'Ukuran', date: 'Tanggal' };
// asc=true: A→Z, kecil→besar, lama→baru
function sortBooks(by, asc) {
  const b = books.slice();
  const t = x => x.opened || x.added || 0;
  const cmp = {
    name: (x, y) => (x.title || '').localeCompare(y.title || '', 'id', { numeric: true }),
    type: (x, y) => (FMT[x.type] || '').localeCompare(FMT[y.type] || '') || (x.title || '').localeCompare(y.title || ''),
    size: (x, y) => (x.size || 0) - (y.size || 0),
    date: (x, y) => t(x) - t(y)
  }[by] || ((x, y) => t(x) - t(y));
  b.sort(cmp); if (!asc) b.reverse();
  return b;
}
const fmtSize = n => !n ? '—' : n < 1024 ? n + ' B' : n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' KB' : (n / 1048576).toFixed(1).replace('.', ',') + ' MB';
function bookPct(b) { return Math.round((b.pct || 0) * 100); }
async function renderHome() {
  const recent = sortBooks('date', false);
  const c = recent.filter(b => b.opened).find(b => (b.pct || 0) < 0.995) || recent.find(b => b.opened) || recent[0];
  const box = $('#continueBox');
  if (c) {
    box.innerHTML = `<article class="continue-card">
      <button class="cc-cover" data-open="${c.id}" aria-label="Buka ${esc(c.title)}">${coverHtml(c, false)}</button>
      <div class="cc-body">
        <span class="cc-kicker">SEDANG DIBACA</span>
        <h2 class="cc-title">${esc(c.title)}</h2>
        <p class="cc-meta">${esc(c.posLabel || 'Belum dibuka')} · ${bookPct(c)}%</p>
        <div class="cc-prog" role="presentation"><i style="width:${bookPct(c)}%"></i></div>
      </div>
      <div class="cc-acts">
        <button class="btn primary" data-open="${c.id}">${SVG.play}Lanjut baca</button>
        <button class="btn ghost" data-listen="${c.id}">${SVG.speak}Bacakan</button>
      </div>
    </article>`;
  } else {
    box.innerHTML = `<div class="home-empty">
      <h1>Baca apa hari ini?</h1>
      <p>Tambahkan buku dari HP-mu, atau buka situs berbahasa Inggris lewat kolom di bawah.</p>
      <button class="btn primary" id="heroAdd"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Tambah buku</button>
    </div>`;
  }
  const tile = b => `<button class="book" data-open="${b.id}">${coverHtml(b)}<span class="t">${esc(b.title)}</span></button>`;
  const add = `<button class="book add-book" id="addTile" aria-label="Tambah buku"><span class="add-tile">+</span><span class="t">Tambah</span></button>`;
  const rest = recent.filter(b => b !== c);
  const shelf = $('#homeShelf'); if (shelf) shelf.hidden = !books.length;
  $('#shelfMini').innerHTML = books.length ? rest.slice(0, 12).map(tile).join('') + add : '';
}
onShow.home = () => { renderHome(); };
$('#s-home').addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) { openBook(o.dataset.open); return; }
  const l = e.target.closest('[data-listen]'); if (l) { openBook(l.dataset.listen).then(() => setTimeout(() => { if (rv && !rv.speaking) rv.speak(); }, 900)); return; }
  if (e.target.closest('#addTile, #heroAdd')) openImport();
});
$('#btnOpenFile').onclick = () => openImport();
$('#btnShelfAll').onclick = () => show('shelf');
$('#homeUrlForm').onsubmit = e => { e.preventDefault(); const v = $('#homeUrl').value.trim(); if (!v) return; $('#homeUrl').value = ''; $('#homeUrl').blur(); stack = ['home', 'browser']; render('home'); webLoad(v); };
$('#btnThemeTop').onclick = () => show('themes');
let rT = null; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (cur() === 'reader' && rv) applyReaderLayout(); }, 200); });

/* ===================== rak ===================== */
let shelfFolder = '';
const topFolder = b => (b.folder || '').split('/')[0];
const posText = b => b.posLabel || (b.opened ? '' : 'Belum dibuka');
function shelfSortState() {
  let by = Settings.get('shelfSort'); if (!SORTS[by]) by = 'date';
  let asc = Settings.get('shelfAsc'); if (asc === undefined) asc = by === 'name' || by === 'type';
  return { by, asc };
}
function sortLabel(by, asc) {
  return by === 'name' ? (asc ? 'A–Z' : 'Z–A') : by === 'type' ? (asc ? 'A–Z' : 'Z–A') : by === 'size' ? (asc ? 'terkecil' : 'terbesar') : (asc ? 'terlama' : 'terbaru');
}
function renderShelf() {
  const { by, asc } = shelfSortState();
  const view = Settings.get('shelfView') || 'grid';
  $$('.view-seg [data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === view));
  const all = sortBooks(by, asc);
  $('#shelfTools').innerHTML = `<button class="chip on" id="sortBtn"><svg viewBox="0 0 24 24"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/></svg>${SORTS[by]} · ${sortLabel(by, asc)}</button>${hasFolders() ? `<button class="chip" id="scanAll" aria-label="Pindai ulang semua folder"><svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg>Pindai</button>` : ''}`;
  const names = [...new Set(all.map(topFolder).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  if (shelfFolder && shelfFolder !== '__none' && !names.includes(shelfFolder)) shelfFolder = '';
  const chip = (v, l, n) => `<button class="chip ${shelfFolder === v ? 'on' : ''}" data-folder="${esc(v)}">${v && v !== '__none' ? '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>' : ''}${esc(l)} · ${n}</button>`;
  const loose = all.filter(b => !topFolder(b)).length;
  $('#shelfFolders').innerHTML = names.length ? `<div class="folder-chips">${chip('', 'Semua', all.length)}${names.map(n => chip(n, n, all.filter(b => topFolder(b) === n).length)).join('')}${loose ? chip('__none', 'Tanpa folder', loose) : ''}</div>` +
    '' : '';
  const list = !shelfFolder ? all : all.filter(b => shelfFolder === '__none' ? !topFolder(b) : topFolder(b) === shelfFolder);
  const g = $('#shelfGrid'); g.className = 'shelf-grid view-' + view;
  const menu = b => `<button class="menu" data-menu="${b.id}" aria-label="Pilihan untuk ${esc(b.title)}">${SVG.dots}</button>`;
  if (!list.length) { g.innerHTML = `<div class="empty" style="grid-column:1/-1">${SVG.book}<span>Rak masih kosong.</span><button class="btn primary" id="shelfAdd">Buka file</button></div>`; return; }
  if (view === 'list') g.innerHTML = list.map(b => `<div class="lrow"><button class="lmain" data-open="${b.id}">${coverHtml(b, false)}<span class="linfo"><b>${esc(b.title)}</b><small>${FMT[b.type] || ''} · ${fmtSize(b.size)}${posText(b) ? ' · ' + esc(posText(b)) : ''}</small><span class="pbar"><i style="width:${bookPct(b)}%"></i></span></span></button>${menu(b)}</div>`).join('');
  else if (view === 'compact') g.innerHTML = list.map(b => `<div class="book"><button class="book" data-open="${b.id}" style="width:100%" aria-label="${esc(b.title)}">${coverHtml(b)}</button>${menu(b)}</div>`).join('');
  else g.innerHTML = list.map(b => `<div class="book"><button class="book" data-open="${b.id}" style="width:100%">${coverHtml(b)}<span class="t">${esc(b.title)}</span><span class="pbar"><i style="width:${bookPct(b)}%"></i></span></button>${menu(b)}</div>`).join('');
}
onShow.shelf = renderShelf;
$$('.view-seg [data-view]').forEach(b => b.onclick = () => { Settings.set('shelfView', b.dataset.view); renderShelf(); });
const hasFolders = () => books.some(b => { const t = topFolder(b); return t && t !== 'Situs web'; });
$('#shelfTools').addEventListener('click', e => {
  if (e.target.closest('#sortBtn')) openSortSheet();
  if (e.target.closest('#scanAll') && !window.JBNative && shelfFolder && !['__none', 'Situs web'].includes(shelfFolder)) { rescanFolder(shelfFolder); return; }
  if (e.target.closest('#scanAll')) { autoScanAt = 0; toast('Memeriksa folder…', null, null, 2500); autoScan(true).then(() => setTimeout(() => { if (!window.JBNative && cur() === 'shelf' && !document.querySelector('.toast.show [data-act]')) toast('Folder sudah diperiksa', null, null, 2500); }, 300)); }
});
function openSortSheet() {
  const { by, asc } = shelfSortState();
  const sub = { name: 'Judul buku', type: 'PDF, EPUB, MOBI…', size: 'Besar file', date: 'Terakhir dibuka' };
  const sh = openSheet(`<h3>Urutkan buku</h3><div class="sort-grid">${Object.keys(SORTS).map(k => `<button class="sort-opt ${k === by ? 'on' : ''}" data-sort="${k}"><b>${SORTS[k]}${k === by ? ' ✓' : ''}</b><small>${sub[k]}</small></button>`).join('')}</div>
    <div class="sort-dir"><span>Arah urutan</span><div class="seg"><button data-asc="0" class="${!asc ? 'on' : ''}">${sortLabel(by, false)}</button><button data-asc="1" class="${asc ? 'on' : ''}">${sortLabel(by, true)}</button></div></div>`);
  sh.onclick = e => {
    const o = e.target.closest('[data-sort]');
    if (o) { const k = o.dataset.sort; Settings.set('shelfSort', k); Settings.set('shelfAsc', k === 'name' || k === 'type'); renderShelf(); openSortSheet(); return; }
    const d = e.target.closest('[data-asc]');
    if (d) { Settings.set('shelfAsc', d.dataset.asc === '1'); renderShelf(); closeSheet(); }
  };
}
$('#shelfFolders').addEventListener('click', e => {
  const c = e.target.closest('[data-folder]'); if (c) { shelfFolder = c.dataset.folder; renderShelf(); return; }
  if (e.target.closest('#rescan')) rescanFolder(shelfFolder);
});
$('#shelfGrid').addEventListener('click', e => {
  const m = e.target.closest('[data-menu]'); if (m) { bookMenu(m.dataset.menu); return; }
  const o = e.target.closest('[data-open]'); if (o) { openBook(o.dataset.open); return; }
  if (e.target.closest('#shelfAdd')) { openImport(); return; }
});
const ICO = {
  restart: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v5h5"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v.5M12 11v5"/></svg>',
  folder: '<svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>'
};
function bookMenu(id) {
  const b = books.find(x => x.id === id); if (!b) return;
  const tags = [FMT[b.type], fmtSize(b.size), b.folder ? b.folder.split('/').pop() : ''].filter(x => x && x !== '—');
  const started = b.opened && (b.pct || 0) > 0;
  const sh = openSheet(`<div class="bsheet-head">${coverHtml(b)}<div class="bsheet-info"><b>${esc(b.title)}</b><div class="tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div><div class="prog"><div class="pbar"><i style="width:${bookPct(b)}%"></i></div><span>${bookPct(b)}%</span></div></div></div>
    <button class="btn primary block big" data-a="open">${SVG.play}${started ? 'Lanjutkan' + (b.posLabel ? ' · ' + esc(b.posLabel.split(' dari ')[0].split(' · ')[0]) : '') : 'Mulai membaca'}</button>
    <div class="act-grid">
      <button data-a="restart">${ICO.restart}<span>Dari awal</span></button>
      <button data-a="info">${ICO.info}<span>Info</span></button>
      ${b.url ? `<button data-a="web">${SVG.globe}<span>Buka situs</span></button>` : `<button data-a="move">${ICO.folder}<span>Pindah folder</span></button>`}
      <button data-a="del" class="danger">${ICO.trash}<span>Hapus</span></button>
    </div>`);
  sh.classList.add('bsheet');
  sh.onclick = async e => {
    const a = e.target.closest('[data-a]'); if (!a) return;
    const act = a.dataset.a;
    if (act === 'open') { closeSheet(); openBook(id); }
    else if (act === 'restart') { closeSheet(); b.sec = 0; b.blk = 0; b.page = 1; b.pct = 0; await DB.put('books', b); openBook(id); }
    else if (act === 'web') { closeSheet(); stack = ['home', 'browser']; render('home'); webLoad(b.url); }
    else if (act === 'info') bookInfo(b);
    else if (act === 'move') moveFolder(b);
    else if (act === 'del') {
      closeSheet();
      const ok = await confirmDlg({ title: 'Hapus buku ini dari rak?', text: `"${b.title}" akan dihapus dari aplikasi. Highlight dan kosakata tetap ada.`, ok: 'Hapus', danger: true });
      if (!ok) return;
      const file = await DB.get('files', id);
      await DB.del('books', id); await DB.del('files', id); docCache.delete(id);
      await loadBooks(); renderShelf();
      toast('Buku dihapus', 'Batalkan', async () => { await DB.put('books', b); if (file) await DB.put('files', file, id); await loadBooks(); renderShelf(); }, 5000);
    }
  };
}
function bookInfo(b) {
  const row = (k, v) => v ? `<div class="set-row"><span class="lbl">${k}</span><span style="color:var(--muted);text-align:right;min-width:0;overflow-wrap:anywhere">${esc(v)}</span></div>` : '';
  const sh = openSheet(`<h3>${esc(b.title)}</h3><div class="set-group">${row('Jenis', FMT[b.type])}${row('Ukuran', fmtSize(b.size))}${row('Nama file', b.name)}${row('Penulis', b.author)}${row('Folder', b.folder)}${row('Situs', b.url)}${row('Ditambahkan', b.added ? new Date(b.added).toLocaleString('id-ID') : '')}${row('Terakhir dibuka', b.opened ? new Date(b.opened).toLocaleString('id-ID') : 'Belum pernah')}${row('Posisi', b.posLabel)}${row('Progres', bookPct(b) + '%')}</div><button class="btn block" id="infoBack">Kembali</button>`);
  sh.querySelector('#infoBack').onclick = () => bookMenu(b.id);
}
function moveFolder(b) {
  const names = [...new Set(books.map(topFolder).filter(Boolean))].sort();
  const cur0 = topFolder(b);
  const sh = openSheet(`<h3>Pindah ke folder</h3>
    ${names.map(n => `<button class="list-btn ${n === cur0 ? 'on' : ''}" data-f="${esc(n)}">${ICO.folder}${esc(n)}</button>`).join('')}
    <button class="list-btn ${!cur0 ? 'on' : ''}" data-f="">${SVG.book}Tanpa folder</button>
    <div style="display:flex;gap:8px;margin-top:10px"><label for="newF" class="sr">Folder baru</label><input id="newF" class="input" style="flex:1" placeholder="Nama folder baru"><button class="btn primary" id="newFgo">Buat</button></div>`);
  const go = async name => { b.folder = name; await DB.put('books', b); await loadBooks(); closeSheet(); renderShelf(); toast(name ? `Dipindah ke folder ${name}` : 'Dikeluarkan dari folder'); };
  sh.querySelectorAll('[data-f]').forEach(x => x.onclick = () => go(x.dataset.f));
  sh.querySelector('#newFgo').onclick = () => { const v = sh.querySelector('#newF').value.trim().replace(/\//g, '-'); if (v) go(v); };
}

/* ===================== impor file & folder ===================== */
const SUPPORTED = /\.(pdf|epub|docx|txt|text|md|markdown|html?|xhtml|mobi|azw3?|kf8|prc|fb2|fbz|cbz)$|\.fb2\.zip$/i;
function openImport() {
  const folders = [...new Set(books.map(topFolder).filter(n => n && n !== 'Situs web'))];
  const sh = openSheet(`<h3>Tambah buku</h3>
    <div class="imp-grid"><button class="imp-tile mint" data-imp="file"><svg viewBox="0 0 24 24"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M12 12v6M9 15h6"/></svg><b>Pilih file</b><small>Satu atau beberapa buku</small></button>
    <button class="imp-tile" data-imp="folder"><svg viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg><b>Pilih folder</b><small>File baru masuk otomatis</small></button></div>
    <p class="imp-fmt">PDF · EPUB · MOBI · AZW3 · FB2 · CBZ · DOCX · TXT · HTML</p>
    ${folders.length ? `<button class="imp-folders" data-imp="scan"><svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg><span><b>Folder tersambung</b><small>${esc(folders.slice(0, 4).join(' · '))}</small></span><em>Pindai</em></button>` : ''}`);
  sh.querySelector('[data-imp=file]').onclick = () => { closeSheet(); $('#fileInput').click(); };
  sh.querySelector('[data-imp=folder]').onclick = () => { closeSheet(); pickFolder(); };
  const sc = sh.querySelector('[data-imp=scan]'); if (sc) sc.onclick = () => { closeSheet(); autoScanAt = 0; toast('Memeriksa folder…', null, null, 2500); autoScan(true); };
}
$('#fileInput').addEventListener('change', async e => {
  const files = [...e.target.files]; e.target.value = '';
  await importFiles(files.map(f => ({ file: f, folder: '' })), { openLast: files.length === 1 });
});
$('#folderInput').addEventListener('change', async e => {
  const files = [...e.target.files]; e.target.value = '';
  const items = files.map(f => { const p = (f.webkitRelativePath || f.name).split('/'); p.pop(); return { file: f, folder: p.join('/') }; });
  if (!items.length) return;
  await importFiles(items, { folder: (items[0].folder || '').split('/')[0] });
});
async function walkDir(dir, path, out, depth = 0) {
  for await (const [name, h] of dir.entries()) {
    if (out.length >= 400) break;
    if (name.startsWith('.')) continue;
    if (h.kind === 'file') { if (SUPPORTED.test(name)) out.push({ file: await h.getFile(), folder: path }); }
    else if (depth < 5) await walkDir(h, path + '/' + name, out, depth + 1);
  }
  return out;
}
async function pickFolder() {
  if (window.JBNative) { JBNative.pickFolder(); return; }
  if (window.showDirectoryPicker) {
    let dir;
    try { dir = await window.showDirectoryPicker({ mode: 'read' }); }
    catch (e) { if (e.name === 'AbortError') return; $('#folderInput').click(); return; }
    toast(`Membaca folder ${dir.name}…`, null, null, 30000);
    try {
      const items = await walkDir(dir, dir.name, []);
      try { await DB.put('files', dir, 'dir:' + dir.name); } catch (e) {}
      await importFiles(items, { folder: dir.name });
    } catch (e) { toast('Folder tidak bisa dibaca: ' + e.message, null, null, 5000); }
  } else $('#folderInput').click();
}
async function importFiles(items, { openLast = false, folder = null, quiet = false } = {}) {
  items = items.filter(it => SUPPORTED.test(it.file.name));
  if (!items.length) { toast(folder != null ? 'Tidak ada buku (PDF, EPUB, MOBI, AZW3, FB2, CBZ, DOCX, TXT) di folder itu' : 'Format file ini belum didukung', null, null, 4000); return; }
  await loadBooks();
  const have = new Set(books.map(b => `${b.name}|${b.size}`));
  let added = 0, skipped = 0, failed = 0, last = null, drmName = '';
  for (let i = 0; i < items.length; i++) {
    const { file: f, folder: fd } = items[i];
    if (have.has(`${f.name}|${f.size}`)) { skipped++; continue; }
    if (!quiet) toast(items.length > 1 ? `Menambahkan ${i + 1} dari ${items.length}: ${f.name}` : `Membuka ${f.name}…`, null, null, 60000);
    try {
      const doc = await Parsers.parseFile(f);
      const id = 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      const rec = { id, title: doc.title || f.name, author: doc.author || '', type: doc.type, size: f.size, name: f.name, folder: fd || '', added: Date.now(), opened: 0, sec: 0, blk: 0, pct: 0, nSec: doc.sections.length, cover: doc.cover || null, posLabel: 'Belum dibuka' };
      await DB.put('files', f, id);
      await DB.put('books', rec);
      if (items.length <= 3) docCache.set(id, doc);
      have.add(`${f.name}|${f.size}`); added++; last = id;
    } catch (err) { console.error(err); failed++; if (err && err.drm) drmName = f.name; }
  }
  if (!quiet) hideToast();
  await loadBooks();
  if (quiet) {
    if (added) { if (cur() === 'home') renderHome(); else if (cur() === 'shelf') renderShelf(); toast(`${added} buku baru dari folder ${folder}`, 'Lihat', () => { shelfFolder = folder; show('shelf'); }, 5000); }
    return;
  }
  if (openLast && last) { openBook(last); return; }
  if (drmName && items.length === 1) { toast(`${drmName}: buku ini dilindungi DRM Kindle, jadi hanya bisa dibuka di aplikasi Kindle`, null, null, 6000); return; }
  if (items.length === 1 && failed) { toast(`${items[0].file.name} tidak bisa dibuka`, null, null, 4500); return; }
  const parts = [added ? `${added} buku ditambahkan` : 'Tidak ada buku baru']; if (skipped) parts.push(`${skipped} sudah ada di rak`); if (failed) parts.push(`${failed} gagal dibaca`);
  if (folder != null) { shelfFolder = folder; if (cur() !== 'shelf') show('shelf'); else renderShelf(); }
  else if (cur() === 'home') renderHome(); else if (cur() === 'shelf') renderShelf();
  toast(parts.join(' · '), null, null, 4500);
}
/* Pindai otomatis folder yang pernah dipilih: saat aplikasi dibuka dan setiap kembali ke aplikasi */
let autoScanAt = 0;
async function autoScan(manual = false) {
  if (Date.now() - autoScanAt < 15000) return; autoScanAt = Date.now();
  if (cur() === 'reader' && document.hidden) return;
  try {
    if (window.JBNative && JBNative.rescanAll) { JBNative.rescanAll(!!manual); return; }
    if (window.JBNative) return;
    await loadBooks();
    const names = [...new Set(books.map(topFolder).filter(n => n && n !== 'Situs web'))];
    for (const name of names) {
      const dir = await DB.get('files', 'dir:' + name);
      if (!dir || !dir.queryPermission || (await dir.queryPermission({ mode: 'read' })) !== 'granted') continue;
      const items = await walkDir(dir, dir.name, []);
      const have = new Set(books.map(b => `${b.name}|${b.size}`));
      const fresh = items.filter(it => SUPPORTED.test(it.file.name) && !have.has(`${it.file.name}|${it.file.size}`));
      if (fresh.length) await importFiles(fresh, { folder: name, quiet: true });
    }
  } catch (e) {}
}
setTimeout(autoScan, 1500);
try { if (window.JBNative && JBNative.adblock) Settings.set('adblock', !!JBNative.adblock()); } catch (e) {}
document.addEventListener('visibilitychange', () => { if (!document.hidden) autoScan(); });
async function rescanFolder(name) {
  if (window.JBNative) { JBNative.rescanFolder(name); return; }
  const dir = await DB.get('files', 'dir:' + name);
  if (!dir || !dir.queryPermission) { pickFolder(); return; }
  try {
    let p = await dir.queryPermission({ mode: 'read' });
    if (p !== 'granted') p = await dir.requestPermission({ mode: 'read' });
    if (p !== 'granted') { toast('Izin membaca folder tidak diberikan'); return; }
    toast(`Memeriksa folder ${name}…`, null, null, 30000);
    const items = await walkDir(dir, dir.name, []);
    await importFiles(items, { folder: name });
  } catch (e) { toast('Folder tidak bisa dibaca lagi. Pilih ulang foldernya.', 'Pilih folder', pickFolder, 6000); }
}

/* ===================== pembaca ===================== */
const docCache = new Map();
let rv = null, book = null, bookMarks = [], saveT = null;
const lang = () => Settings.get('lang');
const isPaged = () => innerWidth >= 1000;

let lastOcrKey = '';
const pdfPer = () => Settings.get('pdfMode') === 'page' ? 1 : 10;
async function getDoc(b) {
  if (docCache.has(b.id) && !(docCache.get(b.id).isPdf && docCache.get(b.id).per !== pdfPer())) return docCache.get(b.id);
  const f = await DB.get('files', b.id);
  if (!f) throw new Error('File tidak ditemukan');
  let doc;
  if (b.type === 'web') { doc = Parsers.wrap(Parsers.splitByHeading(f.blocks, 'Bagian'), { title: b.title, type: 'web' }); }
  else { const buf = await f.arrayBuffer(); doc = await Parsers.parseBuf(buf, b.type, b.title, { per: pdfPer() }); }
  docCache.set(b.id, doc); return doc;
}
/* jenis huruf bacaan & tema baca */
const FONTS = {
  literata: { n: 'Literata', f: "'Literata', Georgia, serif" },
  lora: { n: 'Lora', f: "'Lora', Georgia, serif", g: 'Lora:ital,wght@0,400;0,600;1,400' },
  merriweather: { n: 'Merriweather', f: "'Merriweather', Georgia, serif", g: 'Merriweather:ital,wght@0,400;0,700;1,400' },
  sourceserif: { n: 'Source Serif', f: "'Source Serif 4', Georgia, serif", g: 'Source+Serif+4:ital,wght@0,400;0,600;1,400' },
  inter: { n: 'Inter', f: "Inter, system-ui, sans-serif" },
  atkinson: { n: 'Atkinson', f: "'Atkinson Hyperlegible', system-ui, sans-serif", g: 'Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400' }
};
const PAPERS = [['theme', 'Ikut tema'], ['putih', 'Kertas'], ['krem', 'Krem'], ['sepia', 'Sepia'], ['abu', 'Abu lembut'], ['malam', 'Malam pekat']];
const PAPER_COL = { putih: ['#FFFFFF', '#1D1D1F'], krem: ['#FBF5E9', '#2B2620'], sepia: ['#F1E4C9', '#3B2F20'], abu: ['#3A3D44', '#E2E2E2'], malam: ['#000000', '#B9B9B9'] };
const fontKey = () => { const k = Settings.get('rfont'); return FONTS[k] ? k : k === 'sans' ? 'inter' : 'literata'; };
const fontsLoaded = {};
function loadFont(k) {
  const g = FONTS[k] && FONTS[k].g; if (!g || fontsLoaded[k]) return; fontsLoaded[k] = 1;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${g}&display=swap`; document.head.appendChild(l);
}
function fontPicker() {
  const cur0 = fontKey(); Object.keys(FONTS).forEach(loadFont);
  return `<div class="font-grid">${Object.entries(FONTS).map(([k, v]) => `<button data-k="rfont" data-v="${k}" class="font-opt ${k === cur0 ? 'on' : ''}"><span style="font-family:${v.f.replace(/"/g, '&quot;')}">Aa<i class="bb"> Bb</i></span><small>${v.n}</small></button>`).join('')}</div>`;
}
const ALIGN_SVG = { left: '<path d="M2 4h20M2 9h13M2 14h20M2 19h11"/>', center: '<path d="M2 4h20M5.5 9h13M2 14h20M6.5 19h11"/>', justify: '<path d="M2 4h20M2 9h20M2 14h20M2 19h12"/>' };
function alignPicker() {
  const cur0 = Settings.get('ralign') || 'left';
  return `<div class="align-seg">${[['left', 'Kiri'], ['center', 'Tengah'], ['justify', 'Rata kiri-kanan']].map(([k, n]) => `<button data-k="ralign" data-v="${k}" class="${k === cur0 ? 'on' : ''}" aria-label="Rata ${n}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${ALIGN_SVG[k]}</svg><small>${n}</small></button>`).join('')}</div>`;
}
function paperPicker() {
  const cur0 = Settings.get('paper') || 'theme';
  return `<div class="paper-grid">${PAPERS.map(([k, n]) => { const c = PAPER_COL[k]; return `<button data-k="paper" data-v="${k}" class="paper-opt ${k === cur0 ? 'on' : ''}"><span style="${c ? `background:${c[0]};color:${c[1]}` : 'background:var(--card-solid);color:var(--text)'}">Aa</span><small>${n}</small></button>`; }).join('')}</div>`;
}
function applyReaderVars() {
  const r = document.documentElement.style;
  r.setProperty('--rsize', Settings.get('rsize') + 'px');
  loadFont(fontKey());
  r.setProperty('--rfont', FONTS[fontKey()].f);
  document.body.classList.toggle('ereader', !!Settings.get('ereader'));
  r.setProperty('--rlh', Settings.get('rlh'));
  const al = ['left', 'center', 'justify'].includes(Settings.get('ralign')) ? Settings.get('ralign') : 'left';
  r.setProperty('--ralign', al); document.body.dataset.ralign = al;
  Themes.applyPaper();
}
function setLangButtons() { $$('.seg [data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === lang())); }
$$('.seg [data-lang]').forEach(b => b.addEventListener('click', () => {
  if (lang() === b.dataset.lang) return;
  Settings.set('lang', b.dataset.lang); setLangButtons();
  rv && rv.refreshText(); wv && wv.refreshText(); applyFrameLang();
  if (window.JBNative) { JBNative.clearOverlay(); if (ocrAuto) { clearTimeout(ocrT); ocrT = setTimeout(ocrRun, 300); } }
}));
function statusSet(elId, text, state) {
  const s = $(elId);
  s.className = 'status' + (state === 'warn' ? ' warn' : '');
  s.innerHTML = state === 'load' ? `<span class="dot"></span>${esc(text)}` : state === 'done' && text ? `<svg viewBox="0 0 24 24" style="width:16px;height:16px"><path d="M5 12l5 5 9-10"/></svg>${esc(text)}` : esc(text);
  s.dataset.state = state;
}
$('#rdStatus').onclick = () => { if ($('#rdStatus').dataset.state === 'warn') rv && rv.retry(); };
$('#webStatus').onclick = () => { if ($('#webStatus').dataset.state !== 'warn') return; if (asliActive() && fst) translateFrame(fst.gen); else wv && wv.retry(); };

function makeView(area, extra) {
  return new ReaderView(area, Object.assign({
    getLang: lang,
    onWord: openDict,
    onSpeakState: (on, msg) => { const btn = extra.speakBtn(); btn.innerHTML = (on ? SVG.stop : SVG.play) + `<span>${on ? 'Berhenti' : 'Baca keras'}</span>`; btn.classList.toggle('on', on); if (msg) toast(msg); }
  }, extra));
}
function ensureRv() {
  if (rv) return;
  rv = makeView($('#rdArea'), {
    paged: isPaged,
    speakBtn: () => $('#rdSpeak'),
    onStatus: (t, s) => statusSet('#rdStatus', t, s),
    onProgress: (sec, blk, frac) => readerProgress(sec, blk, frac),
    getMarks: async sec => new Map(bookMarks.filter(m => m.sec === sec).map(m => [m.i, m])),
    onMarkTap: markTap,
    onSectionDone: sec => { if (book && sec >= (book.maxSec || 0)) { book.maxSec = sec + 1; addPoints(1); } },
    onEnd: () => { toast('Selamat! Kamu sudah sampai di akhir buku.'); addPoints(3); },
    onLink: u => { stack = ['home', 'browser']; render('reader'); webLoad(u); },
    onMiddleTap: () => rdBars(!!$('#s-reader').classList.contains('bars-off')),
    barsHidden: () => $('#s-reader').classList.contains('bars-off'),
    onTranslated: () => {}
  });
}
/* mode e-reader: bilah atas & bawah sembunyi sendiri, ketuk tengah atau pil untuk memunculkan */
let rdBarT = null;
function rdBars(show) {
  const sc = $('#s-reader'); clearTimeout(rdBarT);
  if (!document.body.classList.contains('ereader')) { sc.classList.remove('bars-off'); return; }
  sc.classList.toggle('bars-off', !show);
  if (show) rdBarT = setTimeout(() => { if (cur() === 'reader' && !document.querySelector('.sheet.open, .sheet-wrap:not([hidden])')) sc.classList.add('bars-off'); }, 3500);
}
$('#rdPill').onclick = () => rdBars(true);
['#s-reader .reader-bar', '#s-reader .reader-foot'].forEach(q => $(q).addEventListener('pointerdown', () => rdBars(true)));
async function openBook(id) {
  const b = books.find(x => x.id === id) || await DB.get('books', id);
  if (!b) return;
  ensureRv();
  book = b;
  $('#rdTitle').textContent = b.title; $('#rdSub').textContent = '';
  statusSet('#rdStatus', 'Membuka buku…', 'load');
  rv.inner.innerHTML = '';
  if (cur() !== 'reader') show('reader');
  applyReaderVars(); setLangButtons(); rv.setMarkMode(false); $('#rdMark').classList.remove('on'); rdBars(true);
  try {
    const doc = await getDoc(b);
    // PDF: posisi disimpan sebagai nomor halaman, jadi tetap benar di mode per halaman maupun gulir terus
    if (doc.isPdf) {
      if (!b.page) b.page = b.pdfv === 2 ? (b.sec || 0) * 10 + 1 : (b.sec || 0) + 1;
      b.page = Math.min(Math.max(1, b.page), doc.pages); b.sec = Math.floor((b.page - 1) / doc.per); b.blk = 0;
    }
    bookMarks = (await DB.all('hl')).filter(h => h.bookId === b.id);
    b.opened = Date.now(); b.nSec = doc.sections.length; DB.put('books', b);
    await rv.open(doc, b.sec || 0, b.blk || 0);
    if (doc.isPdf && doc.per > 1) { const el = rv.pageEl(b.page); if (el) rv.area.scrollTop = el.offsetTop - 6; }
    renderSide();
  } catch (e) {
    console.error(e);
    statusSet('#rdStatus', 'Buku tidak bisa dibuka: ' + e.message, 'warn');
  }
}
function applyReaderLayout() { if (!rv || !rv.doc) return; const a = rv.anchor(); rv.render(); rv.els.forEach((d, i) => { const s = d.querySelector('.tx'); if (s && rv.needTr() && rv.tr[i]) { s.textContent = rv.tr[i]; d.classList.remove('pending'); } else if (s && rv.needTr() && !rv.tr[i] && rv.blocks[i].t !== 'pre') d.classList.add('pending'); }); rv.scrollToBlock(a.i, false); renderSide(); }
function readerProgress(sec, blk, frac) {
  if (!book || !rv.doc) return;
  const n = rv.doc.sections.length;
  let pct = Math.min(1, (sec + frac) / n);
  let pg = null;
  if (rv.doc.isPdf) { pg = isPaged() ? ((rv.blocks[blk] && rv.blocks[blk].pg) || rv.doc.sections[sec].from) : rv.curPage(); pct = frac >= 1 && sec === n - 1 ? 1 : (pg - 1) / rv.doc.pages; }
  book.sec = sec; book.blk = blk; book.pct = Math.max(pct, frac >= 1 && sec === n - 1 ? 1 : pct); if (pg) book.page = pg;
  const t = rv.doc.sections[sec].title || '';
  book.posLabel = (rv.doc.isPdf ? `Hal. ${pg} dari ${rv.doc.pages}` : `${t.slice(0, 40)}${n > 1 ? ` · ${sec + 1}/${n}` : ''}`);
  $('#rdSub').textContent = book.posLabel;
  $('#rdPct').textContent = Math.round(book.pct * 100) + '%';
  if (!scrubbing) { $('#rdSlider').value = Math.round(book.pct * 1000); $('#rdSlider').style.setProperty('--v', book.pct * 100 + '%'); }
  $('#rdLeft').textContent = rv.doc.isPdf ? `hal. ${pg}/${rv.doc.pages}` : `bagian ${sec + 1}/${n}`;
  $('#rdOcr').hidden = !(window.JBNative && rv.blocks.some(x => x.t === 'pdfimg' || x.t === 'img'));
  if ($('#rdOcr').hidden && ocrAuto) setOcrAuto(false);
  const key = sec + ':' + (pg || blk);
  if (key !== lastOcrKey) { lastOcrKey = key; ocrPageChanged(); }
  $('#rdPrev').disabled = sec === 0 && blk === 0 && !(isPaged() && rv.inner.scrollLeft > 8);
  clearTimeout(saveT); saveT = setTimeout(() => DB.put('books', book), 400);
  $$('#rdSide [data-sec]').forEach(x => x.classList.toggle('on', +x.dataset.sec === sec));
  const sp = $('#rdSide .sidepct'); if (sp) sp.textContent = bookPct(book) + '% dibaca';
}
onHide.reader = () => { if (window.JBNative) { clearTimeout(ocrT); JBNative.clearOverlay(); } if (rv) { rv.stopSpeak(); rv.clearWord(); } if (book) DB.put('books', book).then(loadBooks); };
/* bilah halaman yang bisa digeser */
let scrubbing = false;
function scrubTarget(v) {
  const d = rv.doc, f = v / 1000;
  if (d.isPdf) { const page = Math.max(1, Math.min(d.pages, 1 + Math.round(f * (d.pages - 1)))); return { page, label: `Hal. ${page}`, sub: `dari ${d.pages}` }; }
  const n = d.sections.length; const pos = Math.min(n - 0.0001, f * n); const sec = Math.floor(pos);
  return { sec, within: pos - sec, label: (d.sections[sec].title || `Bagian ${sec + 1}`).slice(0, 28), sub: `${Math.round(f * 100)}%` };
}
const slider = $('#rdSlider'), bubble = $('#rdBubble');
slider.addEventListener('input', () => {
  if (!rv || !rv.doc) return;
  scrubbing = true;
  slider.style.setProperty('--v', slider.value / 10 + '%');
  const t = scrubTarget(+slider.value);
  bubble.innerHTML = `<b>${esc(t.label)}</b><small>${esc(t.sub)}</small>`;
  bubble.hidden = false;
  bubble.style.left = `calc(${slider.value / 10}% + ${(0.5 - slider.value / 1000) * 24}px)`;
});
slider.addEventListener('change', async () => {
  bubble.hidden = true;
  if (!rv || !rv.doc) { scrubbing = false; return; }
  const t = scrubTarget(+slider.value), d = rv.doc;
  try {
    if (d.isPdf) {
      const sec = Math.floor((t.page - 1) / d.per);
      if (sec !== rv.sec) await rv.go(sec, 0);
      const el = d.per > 1 ? rv.pageEl(t.page) : null;
      rv.area.scrollTop = el ? el.offsetTop - 6 : 0;
    } else {
      if (t.sec !== rv.sec) await rv.go(t.sec, 0);
      const i = Math.floor(t.within * rv.blocks.length);
      rv.scrollToBlock(t.within > 0.03 ? i : 0, false);
    }
  } finally { scrubbing = false; setTimeout(() => rv._progress(), 80); }
});
['pointerup', 'touchend', 'pointercancel'].forEach(ev => slider.addEventListener(ev, () => { setTimeout(() => { bubble.hidden = true; }, 50); }));
$('#rdPrev').onclick = () => rv && rv.prev();
$('#rdNext').onclick = () => rv && rv.next();
$('#rdSpeak').onclick = () => { if (!rv) return; rv.speaking ? rv.stopSpeak() : rv.speak(); };
$('#rdMark').onclick = () => {
  const on = !rv.markMode; rv.setMarkMode(on); $('#rdMark').classList.toggle('on', on);
  if (on) toast('Ketuk paragraf yang ingin ditandai');
};
$('#rdToc').onclick = () => openToc();
$('#btnAa').onclick = () => openTextSettings(rv);
document.addEventListener('keydown', e => {
  if (cur() !== 'reader' || anyOverlay() || e.target.closest('input,textarea,select')) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); rv.next(); }
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); rv.prev(); }
});

function openToc() {
  if (!rv || !rv.doc) return;
  const secs = rv.doc.sections;
  const sh = openSheet(`<h3>Daftar isi</h3><div>${secs.map((s, i) => `<button class="list-btn ${i === rv.sec ? 'on' : ''}" data-sec="${i}">${esc(s.title || 'Bagian ' + (i + 1))}<small>${i + 1}</small></button>`).join('')}</div>`);
  sh.onclick = e => { const b = e.target.closest('[data-sec]'); if (!b) return; closeSheet(); rv.go(+b.dataset.sec, 0); };
  const on = sh.querySelector('.on'); if (on) setTimeout(() => on.scrollIntoView({ block: 'center' }), 30);
}
async function renderSide() {
  const side = $('#rdSide'); if (!isPaged() || !rv || !rv.doc || !book) { side.innerHTML = ''; return; }
  const words = (await DB.all('words')).filter(w => w.bookId === book.id).slice(-12);
  side.innerHTML = `<div style="display:flex;gap:12px;align-items:center">${coverHtml(book).replace('class="cover"', 'class="cover" style="width:56px;height:78px;flex:none"')}<div style="min-width:0"><b style="display:block;font-size:15px">${esc(book.title)}</b><small class="sidepct" style="color:var(--muted)">${bookPct(book)}% dibaca</small></div></div>
    <h4>DAFTAR ISI</h4><div>${rv.doc.sections.slice(0, 400).map((s, i) => `<button class="list-btn ${i === rv.sec ? 'on' : ''}" data-sec="${i}">${esc(s.title || 'Bagian ' + (i + 1))}</button>`).join('')}</div>
    <h4>KATA BARU DARI BUKU INI</h4><div class="words">${words.length ? words.map(w => `<span>${esc(w.word)}</span>`).join('') : '<small style="color:var(--muted)">Tekan lama sebuah kata untuk menyimpannya.</small>'}</div>`;
  side.onclick = e => { const b = e.target.closest('[data-sec]'); if (b) rv.go(+b.dataset.sec, 0); };
}

function openTextSettings(view) {
  const cs = Settings.all();
  const o = (k, v, l) => `<button data-k="${k}" data-v="${v}" class="${String(cs[k]) === String(v) ? 'on' : ''}">${l}</button>`;
  const sh = openSheet(`<h3>Tampilan teks</h3>
    <div class="set-row"><span class="lbl">Ukuran huruf <small id="szLbl">${cs.rsize}px</small></span></div>
    <input type="range" min="10" max="28" step="1" value="${cs.rsize}" id="szRange" aria-label="Ukuran huruf">
    <div class="set-row"><span class="lbl">Jenis huruf</span></div>${fontPicker()}
    <div class="set-row"><span class="lbl">Rata teks</span></div>${alignPicker()}
    <div class="set-row"><span class="lbl">Jarak baris</span><div class="opts">${o('rlh', 1.45, 'Rapat')}${o('rlh', 1.65, 'Normal')}${o('rlh', 1.9, 'Lega')}</div></div>
    <div class="set-row"><span class="lbl">Tema baca</span></div>${paperPicker()}
    ${view === rv && rv && rv.doc && (rv.doc.isPdf || rv.doc.pages) ? `<div class="set-row"><span class="lbl">${rv.doc.isPdf ? 'Halaman PDF' : 'Halaman komik'}</span><div class="opts">${o('pdfMode', 'page', 'Per halaman')}${o('pdfMode', 'scroll', 'Gulir terus')}</div></div>` : ''}
    <div class="set-row"><span class="lbl">Terjemahan<small>Ambil ulang terjemahan yang belum selesai</small></span><button class="btn" id="retryTr">Coba lagi</button></div>`);
  sh.classList.add('aa-sheet');
  const r = sh.querySelector('#szRange');
  r.oninput = () => { Settings.set('rsize', +r.value); sh.querySelector('#szLbl').textContent = r.value + 'px'; applyReaderVars(); view && view.relayout(); frameZoom(); };
  sh.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    const k = b.dataset.k, v = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v;
    Settings.set(k, v); sh.querySelectorAll(`[data-k="${k}"]`).forEach(x => x.classList.toggle('on', x === b));
    if (k === 'paper' && window.JBNative) JBNative.setBarColor(getComputedStyle(document.documentElement).getPropertyValue('--bg1').trim() || '#141A33', true);
    if (k === 'pdfMode') { closeSheet(); if (book) { DB.put('books', book).then(() => openBook(book.id)); } return; }
    applyReaderVars(); view && view.relayout();
  });
  sh.querySelector('#retryTr').onclick = () => { closeSheet(); view && view.retry(); };
}

/* highlight */
async function markTap(sec, i, blk, tr) {
  if (!blk.x) return;
  const id = `${book.id}:${sec}:${i}`;
  const ex = bookMarks.find(m => m.id === id);
  if (ex) { editMark(ex); return; }
  const m = { id, bookId: book.id, title: book.title, sec, i, x: blk.x, tr: tr || '', note: '', added: Date.now() };
  await DB.put('hl', m); bookMarks.push(m); refreshMarks();
  toast('Paragraf ditandai', 'Tambah catatan', () => editMark(m));
}
function refreshMarks() { rv.setMarks(new Map(bookMarks.filter(m => m.sec === rv.sec).map(m => [m.i, m]))); }
function editMark(m, after) {
  const sh = openSheet(`<h3>Highlight</h3><p class="hint" style="font-size:14px;color:var(--text)">${esc(m.tr || m.x)}</p>
    <label for="noteIn" class="sr">Catatan</label><textarea id="noteIn" class="input" style="width:100%;height:96px;padding:12px;resize:none" placeholder="Tulis catatan (opsional)…">${esc(m.note)}</textarea>
    <div class="acts" style="margin-top:12px"><button class="btn danger" id="hlDel">Hapus tanda</button><button class="btn primary" id="hlSave">Simpan</button></div>`);
  sh.querySelector('#hlSave').onclick = async () => { m.note = sh.querySelector('#noteIn').value.trim(); await DB.put('hl', m); closeSheet(); if (rv && book && m.bookId === book.id) refreshMarks(); after && after(); };
  sh.querySelector('#hlDel').onclick = async () => {
    closeSheet();
    const ok = await confirmDlg({ title: 'Hapus tanda ini?', text: 'Highlight dan catatannya akan dihapus.', ok: 'Hapus', danger: true });
    if (!ok) return;
    await DB.del('hl', m.id); bookMarks = bookMarks.filter(x => x.id !== m.id);
    if (rv && book && m.bookId === book.id) refreshMarks();
    after && after();
    toast('Tanda dihapus', 'Batalkan', async () => { await DB.put('hl', m); if (book && m.bookId === book.id) { bookMarks.push(m); refreshMarks(); } after && after(); }, 5000);
  };
}

/* ===================== kamus ===================== */
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
async function openDict(info) {
  const view = cur() === 'browser' ? wv : rv;
  const sh = openSheet(`<div class="dict-head"><span class="w">${esc(info.word)}</span><span class="ph">mencari arti…</span></div><div class="dict-main" style="opacity:.6">Sebentar…</div>`, () => { view && view.clearWord(); clearFrameWord(); });
  try {
    let en = info.word, fromId = null;
    if (info.lang === 'id') {
      const r = await Tr.lookup(info.word, 'id', 'en');
      const cands = [r.main, ...r.pos.flatMap(p => p.terms)].filter(Boolean);
      const orig = info.block.x || '';
      fromId = info.word;
      const inOrig = c => { const ws = c.trim().split(/\s+/); const f = ws[0].length > 3 ? reEsc(ws[0].replace(/e$/i, '')) + '\\w{0,4}' : reEsc(ws[0]); const rest = ws.slice(1).map(reEsc).join('\\s+'); return new RegExp(`\\b${f}${rest ? '\\s+' + rest : ''}\\b`, 'i').test(orig); };
      en = cands.find(inOrig) || r.main || info.word;
      if (info.word === info.word.toLowerCase()) en = en.toLowerCase();
    }
    const res = await Tr.lookup(en, 'en', 'id');
    if (!sheetOpen()) return;
    const src = info.block.x || '';
    let ex = '';
    const sents = src.match(/[^.!?]+[.!?]*/g) || [src];
    const s = sents.find(x => new RegExp(`\\b${reEsc(en)}`, 'i').test(x));
    if (s) ex = esc(s.trim()).replace(new RegExp(`\\b(${reEsc(esc(en))}\\w*)`, 'i'), '<b>$1</b>');
    const pos = res.pos.slice(0, 3).map(p => `<div class="dict-pos"><b>${esc(POS_ID[p.pos] || p.pos)}:</b> ${esc(p.terms.slice(0, 6).join(', '))}</div>`).join('');
    const key = en.toLowerCase();
    const have = await DB.get('words', key);
    sh.innerHTML = `<div class="grab"></div><div class="dict-head"><span class="w">${esc(en)}</span>${res.ph ? `<span class="ph">/${esc(res.ph)}/</span>` : ''}<button class="icon-btn" id="dSpeak" aria-label="Dengarkan pengucapan">${SVG.speak}</button></div>
      ${fromId && fromId.toLowerCase() !== en.toLowerCase() ? `<div class="dict-from">dari kata Indonesia "${esc(fromId)}"</div>` : ''}
      <div class="dict-main">${esc(res.main)}</div>${pos}${ex ? `<div class="dict-ex">"${ex}"</div>` : ''}
      <div class="acts"><button class="btn primary" id="dSave" ${have ? 'disabled' : ''}>${have ? '✓ Sudah di Kosakata' : '+ Simpan ke Kosakata'}</button><button class="btn" id="dClose" style="flex:0 0 auto">Tutup</button></div>`;
    sh.querySelector('#dSpeak').onclick = () => speakWord(en);
    sh.querySelector('#dClose').onclick = closeSheet;
    sh.querySelector('#dSave').onclick = async (e) => {
      const btn = e.currentTarget;
      const w = { w: key, word: en, tr: res.main, ph: res.ph || '', pos: res.pos.slice(0, 2).map(p => `${POS_ID[p.pos] || p.pos}: ${p.terms.slice(0, 4).join(', ')}`).join(' · '), ex: s ? s.trim() : '', src: cur() === 'browser' ? (web.cur && web.cur.title) || 'Situs web' : (book && book.title) || '', bookId: cur() === 'browser' ? null : book && book.id, added: Date.now(), box: 0, due: Date.now() + 864e5 };
      await DB.put('words', w); addPoints(2);
      btn.disabled = true; btn.textContent = '✓ Tersimpan';
      if (cur() === 'reader') renderSide();
    };
  } catch (e) {
    if (!sheetOpen()) return;
    sh.innerHTML = `<div class="grab"></div><div class="dict-head"><span class="w">${esc(info.word)}</span></div><p class="hint">Arti kata belum bisa diambil. ${navigator.onLine ? 'Coba lagi sebentar.' : 'Periksa koneksi internet.'}</p><div class="acts"><button class="btn" id="dClose">Tutup</button></div>`;
    sh.querySelector('#dClose').onclick = closeSheet;
  }
}
function speakWord(w, lng = 'en-US') {
  if (!Say.supported()) { toast('Baca keras tidak tersedia di perangkat ini'); return; }
  Say.stop(); Say.speak(w, lng, 0.9);
}

/* ===================== browser ===================== */
let wv = null;
const web = { hist: [], idx: -1, cur: null };
const SITES = [
  { t: 'Wikipedia (acak)', u: 'https://en.wikipedia.org/wiki/Special:Random', d: 'en.wikipedia.org' },
  { t: 'BBC News', u: 'https://www.bbc.com/news', d: 'bbc.com' },
  { t: 'NASA', u: 'https://www.nasa.gov/news/', d: 'nasa.gov' },
  { t: 'The Guardian', u: 'https://www.theguardian.com/international', d: 'theguardian.com' },
  { t: 'Smithsonian', u: 'https://www.smithsonianmag.com/', d: 'smithsonianmag.com' },
  { t: 'Project Gutenberg', u: 'https://www.gutenberg.org/ebooks/search/?sort_order=downloads', d: 'buku gratis' }
];
const webMode = () => 'asli'; // browser selalu menampilkan situs seperti aslinya
function setBrowserStart(on) {
  $('#s-browser').classList.toggle('start', on);
  if (cur() === 'browser') { $('#tabbar').hidden = !on; document.body.classList.toggle('reading', !on); }
}
function setModeButtons() { const p = web.cur; const m = p && webMode() === 'asli' && !p.html && p.shell ? 'baca' : webMode(); $$('[data-wmode]').forEach(b => b.classList.toggle('on', b.dataset.wmode === m)); }
function ensureWv() {
  if (wv) return;
  wv = makeView($('#webArea'), {
    paged: () => false,
    noSwipe: () => true,
    speakBtn: () => $('#webSpeak'),
    onStatus: (t, s) => statusSet('#webStatus', t, s),
    onLink: u => webLoad(u),
    onProgress: () => {}
  });
}
function showPane(which) { $('#webArea').hidden = which !== 'baca'; $('#webFrameWrap').hidden = which !== 'asli'; }
const SITE_COL = ['#3D405B', '#B23A48', '#264653', '#7B2D26', '#C9A227', '#E07A5F', '#5E8C61', '#6D28D9'];
function siteTile(u, t, d) {
  const l = (String(t).replace(/^www\./, '').trim()[0] || '?').toUpperCase();
  return `<button class="site" data-url="${esc(u)}"><span class="site-ic" style="background:${SITE_COL[hash(u) % SITE_COL.length]}">${esc(l)}</span><b>${esc(t)}</b><small>${esc(d)}</small></button>`;
}
function webStart() {
  ensureWv(); stopFrame(); showPane('baca');
  wv.doc = null; wv.blocks = []; wv.els = []; wv.gen++; web.cur = null;
  statusSet('#webStatus', '', 'done');
  setBrowserStart(true);
  const hist = Settings.get('webHist') || [];
  wv.inner.innerHTML = `<div class="web-start"><h2 class="web-title">Jelajahi web,<br><em>langsung terjemah.</em></h2>
    <form id="webStartForm" class="start-form" autocomplete="off"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><label for="webStartUrl" class="sr">Alamat situs atau kata pencarian</label><input id="webStartUrl" type="text" inputmode="url" enterkeyhint="go" placeholder="Ketik alamat situs atau cari…" spellcheck="false" autocapitalize="off"></form>
    <div class="start-chips">${window.JBNative ? `<span class="chip ${Settings.get('adblock') !== false ? 'on' : ''}"><svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>Blokir iklan ${Settings.get('adblock') !== false ? 'aktif' : 'mati'}</span>` : ''}<span class="chip">${Settings.get('lang') === 'en' ? 'ID → EN' : 'EN → ID'}</span></div>
    ${hist.length ? `<h3 class="kicker">TERAKHIR DIBUKA</h3><div class="site-grid">${hist.slice(0, 6).map(h => siteTile(h.u, h.t || host(h.u), host(h.u))).join('')}</div>` : ''}
    <h3 class="kicker">COBA SITUS INI</h3><div class="site-grid">${SITES.map(s => siteTile(s.u, s.t, s.d)).join('')}</div></div>`;
  $('#webUrl').value = '';
  $('#webStartForm').onsubmit = e => { e.preventDefault(); const v = $('#webStartUrl').value; if (v.trim()) webLoad(v); };
  updWebBtns();
}
function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } }
function normUrl(q) {
  q = q.trim(); if (!q) return null;
  if (/^https?:\/\//i.test(q)) return q;
  if (!/\s/.test(q) && /^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(q)) return 'https://' + q;
  return 'https://html.duckduckgo.com/html/?q=' + encodeURIComponent(q);
}
function unwrapUrl(u) {
  try { const x = new URL(u, 'https://duckduckgo.com'); if (/duckduckgo\.com$/.test(x.hostname) && x.searchParams.get('uddg')) return x.searchParams.get('uddg'); } catch (e) {}
  return u;
}
async function timedFetch(url, opt = {}, ms = 25000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms);
  try { return await fetch(url, Object.assign({ signal: ctl.signal }, opt)); } finally { clearTimeout(t); }
}
async function fetchArticle(url) {
  try {
    const r = await timedFetch('https://r.jina.ai/' + url);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const txt = await r.text();
    const title = (txt.match(/^Title:\s*(.*)$/m) || [])[1] || host(url);
    const src = (txt.match(/^URL Source:\s*(.*)$/m) || [])[1] || url;
    const i = txt.indexOf('Markdown Content:');
    const md = i >= 0 ? txt.slice(i + 17) : txt;
    const blocks = Parsers.parseMarkdown(md, src);
    if (blocks.filter(b => b.x).length < 1) throw new Error('kosong');
    return { title: title.trim(), url: src.trim(), blocks };
  } catch (e) {
    const r = await timedFetch('https://api.allorigins.win/raw?url=' + encodeURIComponent(url));
    if (!r.ok) throw new Error('Situs tidak bisa diambil');
    const a = Parsers.parseArticleHtml(await r.text(), url);
    if (!a.blocks.length) throw new Error('Halaman kosong');
    return { title: a.title || host(url), url, blocks: a.blocks };
  }
}
async function fetchHtml(url) {
  try {
    const r = await timedFetch('https://r.jina.ai/' + url, { headers: { 'X-Return-Format': 'html' } }, 30000);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const h = await r.text(); if (h.length < 200) throw new Error('kosong');
    return h;
  } catch (e) {
    const r = await timedFetch('https://api.allorigins.win/raw?url=' + encodeURIComponent(url));
    if (!r.ok) throw new Error('Situs tidak bisa diambil');
    return await r.text();
  }
}
// halaman yang isinya baru muncul lewat skrip / dilindungi pemeriksaan robot
function isShell(html) {
  if (/Just a moment\.\.\.|cf-browser-verification|challenge-platform|Enable JavaScript and cookies to continue/i.test(html)) return true;
  const d = new DOMParser().parseFromString(html, 'text/html');
  d.querySelectorAll('script,style,noscript,template').forEach(e => e.remove());
  const txt = (d.body ? d.body.textContent : '').replace(/\s+/g, ' ').trim();
  return txt.length < 250 && d.querySelectorAll('img').length < 3;
}
function buildSrcdoc(html, base) {
  const d = new DOMParser().parseFromString(html, 'text/html');
  d.querySelectorAll('script,iframe,object,embed,frame,frameset,base,meta[http-equiv],link[rel=preload],link[rel=modulepreload],link[rel=manifest],link[rel=prefetch],portal').forEach(e => e.remove());
  d.querySelectorAll('*').forEach(el => {
    for (const a of [...el.attributes]) {
      if (/^on/i.test(a.name)) el.removeAttribute(a.name);
      else if ((a.name === 'href' || a.name === 'src' || a.name === 'action') && /^\s*javascript:/i.test(a.value)) el.removeAttribute(a.name);
    }
  });
  // gambar yang biasanya dimuat lewat skrip
  d.querySelectorAll('img,source').forEach(im => {
    const ds = im.getAttribute('data-src') || im.getAttribute('data-lazy-src') || im.getAttribute('data-original') || im.getAttribute('data-url');
    if (ds && (!im.getAttribute('src') || /^data:|blank|placeholder|lazy/i.test(im.getAttribute('src')))) im.setAttribute('src', ds);
    const dss = im.getAttribute('data-srcset') || im.getAttribute('data-lazy-srcset'); if (dss) im.setAttribute('srcset', dss);
    im.removeAttribute('loading');
  });
  d.documentElement.classList.remove('client-js', 'js'); d.documentElement.classList.add('no-js', 'client-nojs');
  const head = d.head || d.documentElement.insertBefore(d.createElement('head'), d.body);
  const bs = d.createElement('base'); bs.href = base; head.prepend(bs);
  const ref = d.createElement('meta'); ref.name = 'referrer'; ref.content = 'no-referrer'; head.prepend(ref);
  const csp = d.createElement('meta'); csp.httpEquiv = 'Content-Security-Policy'; csp.content = "script-src 'none'; object-src 'none'"; head.prepend(csp);
  const vp = d.querySelector('meta[name=viewport]'); if (!vp) { const m = d.createElement('meta'); m.name = 'viewport'; m.content = 'width=device-width, initial-scale=1'; head.appendChild(m); }
  const st = d.createElement('style');
  st.textContent = `html{-webkit-text-size-adjust:100%}body{overflow-x:hidden;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}img,video{max-width:100%;height:auto}::highlight(word){background-color:rgba(127,180,255,.5)}.jb-speak{outline:3px solid #F2B544!important;outline-offset:3px;background:rgba(242,181,68,.15)!important}`;
  head.appendChild(st);
  return '<!DOCTYPE html>' + d.documentElement.outerHTML;
}

/* ---- tampilan asli di dalam bingkai ---- */
let frame = null, fst = null;
function stopFrame() { frameSpeakStop(); if (fst) fst.gen++; }
function showAsli(page) {
  ensureWv(); wv.stopSpeak(); wv.gen++; showPane('asli');
  const wrap = $('#webFrameWrap'); wrap.innerHTML = '';
  frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-same-origin');
  frame.setAttribute('referrerpolicy', 'no-referrer');
  frame.title = page.title || 'Situs';
  const g = fst ? fst.gen + 1 : 1;
  fst = { gen: g, page, nodes: [], orig: new Map(), tr: new Map() };
  frame.onload = () => setupFrame(g);
  frame.srcdoc = buildSrcdoc(page.html, page.url);
  wrap.appendChild(frame);
  statusSet('#webStatus', 'Menyiapkan tampilan situs…', 'load');
}
function frameZoom() { try { const d = frame && frame.contentDocument; if (d) d.documentElement.style.zoom = (Settings.get('rsize') / 17).toFixed(2); } catch (e) {} }
function setupFrame(g) {
  if (!fst || fst.gen !== g) return;
  const d = frame.contentDocument; if (!d || !d.body) return;
  frameZoom();
  const SKIPT = /^(SCRIPT|STYLE|NOSCRIPT|CODE|PRE|TEXTAREA|SVG|KBD|SAMP|TEMPLATE)$/;
  const w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT, { acceptNode: n => {
    const t = n.nodeValue; if (!t || t.trim().length < 2 || !/[A-Za-z]{2}/.test(t)) return NodeFilter.FILTER_REJECT;
    for (let p = n.parentNode; p && p !== d.body; p = p.parentNode) if (SKIPT.test(p.nodeName.toUpperCase())) return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT;
  } });
  const byText = new Map();
  let n; while ((n = w.nextNode()) && fst.nodes.length < 4000) {
    const raw = n.nodeValue; const t = raw.replace(/\s+/g, ' ').trim();
    fst.nodes.push(n); fst.orig.set(n, raw);
    if (!byText.has(t)) byText.set(t, []); byText.get(t).push(n);
  }
  fst.byText = byText;
  // tautan dan formulir tetap di dalam aplikasi
  d.addEventListener('click', e => {
    if (fst && fst.fired) { fst.fired = false; e.preventDefault(); return; }
    const a = e.target.closest('a[href]'); if (!a) return;
    e.preventDefault();
    const href = a.href; if (/^https?:/i.test(href)) { if (href.split('#')[0] === fst.page.url.split('#')[0] && href.includes('#')) { const t = d.getElementById(decodeURIComponent(href.split('#')[1])); t && t.scrollIntoView(); return; } webLoad(href); }
  }, true);
  d.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target;
    if ((f.method || 'get').toLowerCase() !== 'get') { toast('Formulir ini perlu dibuka di Tampilan Google (tombol di samping Aa)'); return; }
    const u = new URL(f.action || fst.page.url); new FormData(f).forEach((v, k) => u.searchParams.set(k, v)); webLoad(u.href);
  }, true);
  // tekan lama untuk kamus
  let lp = null, sx = 0, sy = 0;
  d.addEventListener('contextmenu', e => e.preventDefault());
  d.addEventListener('pointerdown', e => { fst.fired = false; sx = e.clientX; sy = e.clientY; clearTimeout(lp); lp = setTimeout(() => { fst.fired = true; frameWord(d, e.clientX, e.clientY); }, 480); });
  d.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 10) clearTimeout(lp); });
  d.addEventListener('pointerup', () => clearTimeout(lp));
  d.addEventListener('pointercancel', () => clearTimeout(lp));
  translateFrame(g);
}
function applyFrameLang() {
  if (!fst || !fst.nodes) return;
  const id = lang() === 'id';
  for (const n of fst.nodes) {
    const raw = fst.orig.get(n); const t = raw.replace(/\s+/g, ' ').trim();
    const tr = fst.tr.get(t);
    n.nodeValue = id && tr ? raw.match(/^\s*/)[0] + tr + raw.match(/\s*$/)[0] : raw;
  }
}
async function translateFrame(g) {
  const texts = [...fst.byText.keys()];
  if (!texts.length) { statusSet('#webStatus', 'Tidak ada teks untuk diterjemahkan', 'done'); return; }
  let done = 0, fail = 0;
  statusSet('#webStatus', 'Menerjemahkan situs… 0%', 'load');
  try {
    await Tr.many(texts, (k, res) => {
      if (!fst || fst.gen !== g) return;
      done++;
      if (res == null) { fail++; return; }
      const t = texts[k]; fst.tr.set(t, res);
      if (lang() === 'id') for (const n of fst.byText.get(t)) { const raw = fst.orig.get(n); n.nodeValue = raw.match(/^\s*/)[0] + res + raw.match(/\s*$/)[0]; }
      if (done % 10 === 0) statusSet('#webStatus', `Menerjemahkan situs… ${Math.round(done / texts.length * 100)}%`, 'load');
    });
  } catch (e) { fail++; }
  if (!fst || fst.gen !== g) return;
  if (fail) statusSet('#webStatus', 'Sebagian belum terjemah. Ketuk untuk coba lagi.', 'warn');
  else statusSet('#webStatus', 'Situs sudah diterjemahkan', 'done');
}
function frameWord(d, x, y) {
  let node, off;
  if (d.caretRangeFromPoint) { const r = d.caretRangeFromPoint(x, y); if (r) { node = r.startContainer; off = r.startOffset; } }
  else if (d.caretPositionFromPoint) { const p = d.caretPositionFromPoint(x, y); if (p) { node = p.offsetNode; off = p.offset; } }
  if (!node || node.nodeType !== 3) return;
  const s = node.nodeValue; const re = /[\p{L}\p{M}'’-]/u;
  let a = off, b = off;
  while (a > 0 && re.test(s[a - 1])) a--;
  while (b < s.length && re.test(s[b])) b++;
  const word = s.slice(a, b).replace(/^['’-]+|['’-]+$/g, '');
  if (!word || word.length < 2) return;
  try { navigator.vibrate && navigator.vibrate(12); } catch (e) {}
  try { const W = frame.contentWindow; if (W.CSS && W.CSS.highlights) { const r = d.createRange(); r.setStart(node, a); r.setEnd(node, b); W.CSS.highlights.set('word', new W.Highlight(r)); } } catch (e) {}
  const raw = fst.orig.get(node) || s;
  const shown = lang() === 'id' && fst.tr.get(raw.replace(/\s+/g, ' ').trim()) ? 'id' : 'en';
  const hostEl = node.parentElement && node.parentElement.closest('p,li,h1,h2,h3,h4,td,blockquote,div');
  let ctx = raw;
  if (hostEl) { ctx = [...fst.nodes].filter(n => hostEl.contains(n)).map(n => fst.orig.get(n)).join(' '); }
  openDict({ word, lang: shown, block: { x: ctx.replace(/\s+/g, ' ').trim() } });
}
function clearFrameWord() { try { frame && frame.contentWindow.CSS.highlights.delete('word'); } catch (e) {} }

/* baca keras untuk tampilan asli */
let fsp = null;
function frameSpeak() {
  const d = frame && frame.contentDocument; if (!d || !Say.supported()) return;
  const all = [...d.body.querySelectorAll('h1,h2,h3,h4,p,li,blockquote,figcaption')].filter(e => e.textContent.trim().length > 15 && e.offsetParent !== null);
  const els = all.filter(e => !all.some(o => o !== e && e.contains(o)));
  if (!els.length) return;
  const top = d.documentElement.scrollTop || d.body.scrollTop;
  let i = Math.max(0, els.findIndex(e => e.getBoundingClientRect().bottom > 0));
  fsp = { on: true }; const me = fsp;
  setWebSpeakBtn(true); Say.stop();
  const next = () => {
    if (!me.on) return;
    els.forEach(e => e.classList.remove('jb-speak'));
    if (i >= els.length) { frameSpeakStop(); return; }
    const el = els[i]; el.classList.add('jb-speak'); el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const id = lang() === 'id';
    Say.speak(el.textContent.replace(/\s+/g, ' ').trim(), id ? 'id-ID' : 'en-US', Settings.get('rate') || 1).then(ok => { if (ok && me.on) { i++; next(); } });
  };
  next();
}
function frameSpeakStop() {
  if (fsp) fsp.on = false; fsp = null;
  Say.stop();
  try { frame && frame.contentDocument.querySelectorAll('.jb-speak').forEach(e => e.classList.remove('jb-speak')); } catch (e) {}
  setWebSpeakBtn(false);
}
function setWebSpeakBtn(on) { const b = $('#webSpeak'); b.innerHTML = (on ? SVG.stop : SVG.play) + `<span>${on ? 'Berhenti' : 'Baca keras'}</span>`; b.classList.toggle('on', on); }
const asliActive = () => !$('#webFrameWrap').hidden && frame;

async function webLoad(raw, push = true) {
  ensureWv();
  const url = normUrl(unwrapUrl(raw)); if (!url) return;
  if (window.JBNative && webMode() === 'asli') {
    // di APK: situs dibuka utuh (skrip berjalan) di browser bawaan aplikasi, lalu diterjemahkan langsung
    try { Tr.syncNative(); } catch (e) {}
    JBNative.openSite(url, lang());
    const h = (Settings.get('webHist') || []).filter(x => x.u !== url); h.unshift({ u: url, t: host(url), at: Date.now() }); Settings.set('webHist', h.slice(0, 30));
    if (cur() !== 'browser') { stack = ['home', 'browser']; render(cur()); }
    if (!web.cur) webStart();
    $('#webUrl').value = url; const su = $('#webStartUrl'); if (su) { su.value = ''; su.blur(); }
    return;
  }
  if (cur() !== 'browser') { stack = ['home', 'browser']; render(cur()); }
  setBrowserStart(false);
  $('#webUrl').value = url.startsWith('https://html.duckduckgo.com') ? decodeURIComponent(url.split('q=')[1] || '') : url;
  $('#webUrl').blur();
  wv.stopSpeak(); frameSpeakStop(); wv.gen++; if (fst) fst.gen++;
  statusSet('#webStatus', 'Membuka ' + host(url) + '…', 'load');
  const page = { url, title: host(url) };
  try {
    if (webMode() === 'asli') {
      try {
        const html = await fetchHtml(url);
        if (isShell(html)) { page.shell = true; }
        else { page.html = html; const t = new DOMParser().parseFromString(html, 'text/html').title; if (t) page.title = t.trim(); }
      } catch (e) { page.shell = true; }
    }
    if (!page.html) { const art = await fetchArticle(url); Object.assign(page, { url: art.url || url, title: art.title, blocks: art.blocks.slice(0, 1200) }); }
    if (push) { web.hist = web.hist.slice(0, web.idx + 1); web.hist.push(page); web.idx = web.hist.length - 1; }
    else web.hist[web.idx] = page;
    showWebPage(page);
    if (page.shell && webMode() === 'asli') toast('Isi situs ini dimuat lewat skrip, jadi ditampilkan di Mode Baca. Untuk tampilan aslinya, ketuk ikon ↗ di samping Aa.', null, null, 6500);
    if (!url.startsWith('https://html.duckduckgo.com')) {
      const h = (Settings.get('webHist') || []).filter(x => x.u !== page.url); h.unshift({ u: page.url, t: page.title, at: Date.now() }); Settings.set('webHist', h.slice(0, 30));
    }
  } catch (e) {
    showPane('baca');
    statusSet('#webStatus', 'Halaman tidak bisa dibuka', 'warn');
    wv.inner.innerHTML = `<div class="web-start"><div class="empty">${SVG.globe}<span>Situs ini tidak bisa dibuka di dalam aplikasi (${esc(e.message)}).<br>Kamu masih bisa membuka tampilan aslinya yang diterjemahkan Google di tab baru.</span>
      <button class="btn primary" id="openGt">Buka di Google Terjemahan</button><button class="btn" id="retryWeb">Coba lagi</button></div></div>`;
    $('#openGt').onclick = () => openSiteView(url);
    $('#retryWeb').onclick = () => webLoad(url, push);
  }
  updWebBtns();
}
async function showWebPage(page) {
  web.cur = page; setModeButtons();
  if (!page.url.startsWith('https://html.duckduckgo.com')) $('#webUrl').value = page.url;
  if (webMode() === 'asli' && page.html) { showAsli(page); updWebBtns(); return; }
  stopFrame(); showPane('baca');
  if (!page.blocks) {
    statusSet('#webStatus', 'Menyiapkan Mode Baca…', 'load');
    try { const art = await fetchArticle(page.url); page.blocks = art.blocks.slice(0, 1200); if (art.title) page.title = art.title; }
    catch (e) { if (page.html) page.blocks = Parsers.parseArticleHtml(page.html, page.url).blocks; else { statusSet('#webStatus', 'Mode Baca tidak tersedia untuk halaman ini', 'warn'); return; } }
    if (web.cur !== page) return;
  }
  const doc = Parsers.wrap([{ title: page.title, blocks: page.blocks }], { title: page.title, type: 'web' });
  await wv.open(doc, 0, 0);
  const h = document.createElement('div'); h.className = 'art-head'; h.textContent = host(page.url);
  const t = document.createElement('div'); t.className = 'sec-title'; t.textContent = page.title;
  wv.inner.prepend(h, t);
  Tr.one(page.title).then(x => { if (web.cur === page && lang() === 'id' && x) t.textContent = x; }).catch(() => {});
  updWebBtns();
}
function webGo(i) { if (i < 0 || i >= web.hist.length) return; web.idx = i; wv.stopSpeak(); frameSpeakStop(); showWebPage(web.hist[i]); updWebBtns(); }
function updWebBtns() { $('#webBack').disabled = web.idx <= 0; $('#webFwd').disabled = web.idx >= web.hist.length - 1; $('#webSave').disabled = !web.cur; $('#webSpeak').disabled = !web.cur; }
function openSiteView(url) { if (window.JBNative) { JBNative.openExternal('https://translate.google.com/translate?sl=auto&tl=id&hl=id&u=' + encodeURIComponent(url)); return; } window.open('https://translate.google.com/translate?sl=auto&tl=id&hl=id&u=' + encodeURIComponent(url), '_blank', 'noopener'); }
onShow.browser = () => { ensureWv(); setLangButtons(); setModeButtons(); applyReaderVars(); if (!web.cur && !(wv.doc)) webStart(); };
onHide.browser = () => { wv && wv.stopSpeak(); frameSpeakStop(); };
$$('[data-wmode]').forEach(b => b.addEventListener('click', () => {
  const p0 = web.cur;
  if (b.dataset.wmode === 'asli' && p0 && p0.shell && !p0.html) { toast('Isi situs ini dimuat lewat skrip, jadi tidak bisa tampil seperti aslinya di aplikasi. Ketuk ikon ↗ untuk membukanya di Google Terjemahan.', null, null, 6000); if (webMode() !== 'asli') { Settings.set('webMode', 'asli'); setModeButtons(); } return; }
  if (webMode() === b.dataset.wmode) return;
  Settings.set('webMode', b.dataset.wmode); setModeButtons();
  const p = web.cur; if (!p) return;
  if (b.dataset.wmode === 'asli' && !p.html) { webLoad(p.url, false); return; }
  wv.stopSpeak(); frameSpeakStop(); showWebPage(p);
}));
$('#webForm').onsubmit = e => { e.preventDefault(); const v = $('#webUrl').value; if (v.trim()) webLoad(v); };
$('#webArea').addEventListener('click', e => { const s = e.target.closest('.site[data-url]'); if (s) webLoad(s.dataset.url); });
$('#webHome').onclick = () => { stack = ['home']; render('browser'); };
$('#webReload').onclick = () => { if (web.cur) webLoad(web.cur.url, false); };
$('#webBack').onclick = () => webGo(web.idx - 1);
$('#webFwd').onclick = () => webGo(web.idx + 1);
$('#webSpeak').onclick = () => {
  if (asliActive()) { fsp ? frameSpeakStop() : frameSpeak(); return; }
  if (!wv.doc) return; wv.speaking ? wv.stopSpeak() : wv.speak();
};
$('#webSave').onclick = async () => {
  const p = web.cur; if (!p) return;
  if (books.find(b => b.url === p.url)) { toast('Halaman ini sudah ada di rak'); return; }
  if (!p.blocks && p.html) p.blocks = Parsers.parseArticleHtml(p.html, p.url).blocks;
  if (!p.blocks || !p.blocks.length) { toast('Halaman ini tidak punya isi untuk disimpan'); return; }
  const id = 'w' + Date.now().toString(36);
  let title = p.title;
  if (lang() === 'id') { try { title = (await Tr.one(p.title)) || p.title; } catch (e) {} }
  await DB.put('files', { blocks: p.blocks }, id);
  await DB.put('books', { id, title, type: 'web', url: p.url, folder: 'Situs web', added: Date.now(), opened: 0, sec: 0, blk: 0, pct: 0, posLabel: host(p.url) });
  await loadBooks();
  toast('Disimpan ke rak', 'Buka', () => openBook(id));
};
$('#webHist').onclick = () => {
  const h = Settings.get('webHist') || [];
  const sh = openSheet(`<h3>Riwayat situs</h3>${h.length ? h.map(x => `<button class="list-btn" data-url="${esc(x.u)}"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.t || x.u)}</span><small>${esc(host(x.u))}</small></button>`).join('') + '<div style="margin-top:12px"><button class="btn block" id="histClear">Hapus riwayat</button></div>' : '<p class="hint">Belum ada situs yang dibuka.</p>'}`);
  sh.onclick = async e => {
    const b = e.target.closest('[data-url]'); if (b) { closeSheet(); webLoad(b.dataset.url); return; }
    if (e.target.closest('#histClear')) { closeSheet(); const ok = await confirmDlg({ title: 'Hapus riwayat situs?', text: 'Daftar situs yang pernah dibuka akan dikosongkan.', ok: 'Hapus', danger: true }); if (ok) { Settings.set('webHist', []); if (!web.cur) webStart(); } }
  };
};

/* ===================== kosakata ===================== */
let vocabTab = 'words';
async function renderVocab() {
  const q = $('#vocabSearch').value.trim().toLowerCase();
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === vocabTab));
  const words = (await DB.all('words')).sort((a, b) => b.added - a.added);
  const hls = (await DB.all('hl')).sort((a, b) => b.added - a.added);
  $('#tabWords').textContent = `Kosakata · ${words.length}`; $('#tabHl').textContent = `Highlight · ${hls.length}`;
  const list = $('#vocabList');
  if (vocabTab === 'words') {
    const due = words.filter(w => w.due <= Date.now());
    $('#dueBox').innerHTML = words.length ? `<div class="due"><span><b>${due.length ? `${due.length} kata perlu diulang hari ini` : 'Semua kata sudah diulang'}</b><small>${due.length ? 'Kartu kilat: lihat kata, tebak artinya' : 'Mau latihan acak 10 kata?'}</small></span><button class="btn" id="cardsGo">${due.length ? 'Mulai' : 'Latihan'}</button></div>` : '';
    const f = words.filter(w => !q || w.word.toLowerCase().includes(q) || (w.tr || '').toLowerCase().includes(q));
    list.innerHTML = f.length ? f.map(w => `<div class="vitem" data-w="${esc(w.w)}"><button class="vi" style="text-align:left" data-detail="${esc(w.w)}"><b>${esc(w.word)}<span class="box-dots">${[0, 1, 2, 3, 4].map(i => `<i class="${i < (w.box || 0) ? 'f' : ''}"></i>`).join('')}</span></b><span>${esc(w.tr)}</span><small>${w.src ? 'dari ' + esc(w.src) : ''}</small></button><button class="icon-btn" data-say="${esc(w.word)}" aria-label="Dengarkan ${esc(w.word)}">${SVG.speak}</button></div>`).join('')
      : `<div class="empty">${SVG.book}<span>${q ? 'Tidak ada kata yang cocok.' : 'Belum ada kata. Saat membaca, tekan lama sebuah kata lalu ketuk <b>Simpan ke Kosakata</b>.'}</span></div>`;
  } else {
    $('#dueBox').innerHTML = '';
    const f = hls.filter(h => !q || (h.x + ' ' + h.tr + ' ' + h.note + ' ' + h.title).toLowerCase().includes(q));
    list.innerHTML = f.length ? f.map(h => `<button class="hitem" data-hl="${esc(h.id)}"><span class="ht">"${esc(h.tr || h.x)}"</span>${h.tr ? `<span class="ho">${esc(h.x)}</span>` : ''}${h.note ? `<span class="hn">Catatan: ${esc(h.note)}</span>` : ''}<small>${esc(h.title)} · ${fmtDate(h.added)}</small></button>`).join('')
      : `<div class="empty">${SVG.book}<span>${q ? 'Tidak ada highlight yang cocok.' : 'Belum ada highlight. Di pembaca, ketuk <b>Tandai</b> lalu ketuk paragraf.'}</span></div>`;
  }
}
onShow.vocab = renderVocab;
$$('.tabs button').forEach(b => b.onclick = () => { vocabTab = b.dataset.tab; renderVocab(); });
let vsT = null; $('#vocabSearch').oninput = () => { clearTimeout(vsT); vsT = setTimeout(renderVocab, 150); };
$('#s-vocab').addEventListener('click', async e => {
  const say = e.target.closest('[data-say]'); if (say) { speakWord(say.dataset.say); return; }
  if (e.target.closest('#cardsGo')) { startCards(); return; }
  const d = e.target.closest('[data-detail]'); if (d) { wordDetail(d.dataset.detail); return; }
  const h = e.target.closest('[data-hl]'); if (h) { hlDetail(h.dataset.hl); }
});
async function wordDetail(key) {
  const w = await DB.get('words', key); if (!w) return;
  const sh = openSheet(`<div class="dict-head"><span class="w">${esc(w.word)}</span>${w.ph ? `<span class="ph">/${esc(w.ph)}/</span>` : ''}<button class="icon-btn" id="wSay" aria-label="Dengarkan">${SVG.speak}</button></div>
    <div class="dict-main">${esc(w.tr)}</div>${w.pos ? `<div class="dict-pos">${esc(w.pos)}</div>` : ''}${w.ex ? `<div class="dict-ex">"${esc(w.ex)}"</div>` : ''}
    <p class="hint">${w.src ? 'Dari ' + esc(w.src) + ' · ' : ''}disimpan ${fmtDate(w.added)} · tingkat hafal ${w.box || 0}/5</p>
    <div class="acts"><button class="btn danger" id="wDel">Hapus kata</button><button class="btn" id="wClose">Tutup</button></div>`);
  sh.querySelector('#wSay').onclick = () => speakWord(w.word);
  sh.querySelector('#wClose').onclick = closeSheet;
  sh.querySelector('#wDel').onclick = async () => {
    closeSheet();
    const ok = await confirmDlg({ title: `Hapus "${w.word}"?`, text: 'Kata ini akan dihapus dari kosakatamu.', ok: 'Hapus', danger: true });
    if (!ok) return;
    await DB.del('words', key); renderVocab();
    toast('Kata dihapus', 'Batalkan', async () => { await DB.put('words', w); renderVocab(); }, 5000);
  };
}
async function hlDetail(id) {
  const h = await DB.get('hl', id); if (!h) return;
  const sh = openSheet(`<h3>${esc(h.title)}</h3><p style="line-height:1.55;margin:0 0 8px">"${esc(h.tr || h.x)}"</p>${h.tr ? `<p class="hint" style="font-style:italic">${esc(h.x)}</p>` : ''}${h.note ? `<p class="hint" style="color:var(--accent)">Catatan: ${esc(h.note)}</p>` : ''}
    <div class="acts"><button class="btn" id="hEdit">Ubah catatan</button><button class="btn primary" id="hOpen">Buka di buku</button></div>`);
  sh.querySelector('#hEdit').onclick = () => { closeSheet(); editMark(h, renderVocab); };
  sh.querySelector('#hOpen').onclick = async () => {
    closeSheet();
    const b = books.find(x => x.id === h.bookId);
    if (!b) { toast('Bukunya sudah tidak ada di rak'); return; }
    b.sec = h.sec; b.blk = h.i; await DB.put('books', b);
    stack = ['home']; openBook(b.id);
  };
}
$('#vocabExport').onclick = async () => {
  const words = await DB.all('words');
  if (!words.length) { toast('Belum ada kata untuk diekspor'); return; }
  const q = s => `"${String(s || '').replace(/"/g, '""')}"`;
  const csv = '\ufeffKata,Arti,Pengucapan,Contoh,Sumber,Disimpan\n' + words.map(w => [w.word, w.tr, w.ph, w.ex, w.src, new Date(w.added).toISOString().slice(0, 10)].map(q).join(',')).join('\n');
  if (window.JBNative) { JBNative.saveFile('kosakata-jendela-baca.csv', 'text/csv', csv); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'kosakata-jendela-baca.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};

/* ===================== kartu kilat ===================== */
let cardsState = null;
const BOX_DAYS = [1, 2, 4, 8, 16, 32];
async function startCards() {
  const words = await DB.all('words');
  if (!words.length) return;
  let q = words.filter(w => w.due <= Date.now()).sort((a, b) => a.due - b.due).slice(0, 15);
  if (!q.length) q = words.sort(() => Math.random() - .5).slice(0, 10);
  cardsState = { q, i: 0, revealed: false, choice: null, ok: 0 };
  show('cards'); renderCard();
}
function renderCard() {
  const st = cardsState, body = $('#cardsBody');
  if (st.i >= st.q.length) {
    $('#cardCount').textContent = 'Selesai';
    body.innerHTML = `<div class="fcard"><span class="fw">Hebat!</span><span class="fm">${st.ok} dari ${st.q.length} kata kamu ingat</span><span class="fp">+${st.ok} ${esc(Themes.current().pt)}. Kata yang belum hafal akan muncul lagi nanti.</span></div><button class="btn primary block" id="cardsDone">Selesai</button>`;
    $('#cardsDone').onclick = () => popScreen();
    return;
  }
  const w = st.q[st.i];
  $('#cardCount').textContent = `${st.i + 1} / ${st.q.length}`;
  body.innerHTML = `<button class="fcard" id="fcard"><span class="fw">${esc(w.word)}</span>${w.ph ? `<span class="fp">/${esc(w.ph)}/</span>` : ''}
      ${st.revealed ? `<span class="fm">${esc(w.tr)}</span>${w.ex ? `<span class="fe">"${esc(w.ex)}"</span>` : ''}` : '<span class="fp">Ketuk kartu untuk melihat arti</span>'}</button>
    <button class="btn" id="cardSay">${SVG.speak} Dengarkan</button>
    <div class="choice"><button data-c="0" class="${st.choice === 0 ? 'sel' : ''}" ${st.revealed ? '' : 'disabled style="opacity:.4"'}>Belum hafal</button><button data-c="1" class="${st.choice === 1 ? 'sel' : ''}" ${st.revealed ? '' : 'disabled style="opacity:.4"'}>Sudah hafal</button></div>
    <button class="btn primary block" id="cardLock" ${st.choice == null ? 'disabled' : ''}>Kunci jawaban &amp; lanjut</button>`;
  $('#fcard').onclick = () => { if (!st.revealed) { st.revealed = true; renderCard(); } };
  $('#cardSay').onclick = () => speakWord(w.word);
  $$('.choice button').forEach(b => b.onclick = () => { if (!st.revealed) return; st.choice = +b.dataset.c; $$('.choice button').forEach(x => x.classList.toggle('sel', x === b)); $('#cardLock').disabled = false; });
  let lockT = 0;
  $('#cardLock').onclick = async () => {
    if (st.choice == null || Date.now() - lockT < 400) return; lockT = Date.now();
    if (st.choice === 1) { w.box = Math.min(5, (w.box || 0) + 1); w.due = Date.now() + BOX_DAYS[w.box] * 864e5; st.ok++; addPoints(1); }
    else { w.box = 0; w.due = Date.now() + 10 * 60e3; }
    await DB.put('words', w);
    st.i++; st.revealed = false; st.choice = null; renderCard();
  };
}
onHide.cards = () => { cardsState = null; };

/* ===================== pengaturan ===================== */
/* Mesin terjemahan: Google (bawaan) atau model AI dengan kunci sendiri. */
const TR_MODEL_LIMIT = 100;
const trModels = { status: 'idle', items: [], error: '', query: '' };
const trTest = { busy: false, sig: null };
let trModelSeq = 0, trModelTimer = null;

function trCanLoad(c) { return !!c.baseUrl && /^https?:\/\//i.test(c.baseUrl) && (!!c.apiKey || c.keyRequired === false); }
function trNeedHint(c) {
  if (!c.baseUrl) return 'Isi URL dasar untuk memuat daftar model otomatis.';
  if (!/^https?:\/\//i.test(c.baseUrl)) return 'URL dasar harus diawali http:// atau https://.';
  return 'Isi API key untuk memuat daftar model otomatis.';
}
function trPanelAlive() { const p = $('#trModelPanel'); return !!(p && p.isConnected && sheetOpen() && Tr.config().engine === 'ai'); }
function trModelPanelHtml(c) {
  const st = trModels.status;
  if (st === 'loading') return `<div class="tr-mload" role="status" aria-live="polite"><span class="tr-dot"></span>Memuat daftar model…</div>`;
  if (st === 'error') return `<div class="tr-merr" role="alert"><p>${esc(trModels.error)}</p><button type="button" class="btn tr-retry" id="trModelRetry">Coba lagi</button></div>`;
  if (st === 'ok') return `<div class="tr-msrc">Daftar dari penyedia · ${trModels.items.length} model</div>
    <label class="sr" for="trModelSearch">Cari model</label>
    <input class="input tr-input tr-msearch" id="trModelSearch" type="search" placeholder="Cari model…" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(trModels.query)}">
    <div class="tr-mlist" id="trMList" role="listbox" aria-label="Daftar model"></div>
    <div class="tr-mcount" id="trMCount" aria-live="polite"></div>`;
  return trCanLoad(c) ? `<div class="tr-mload" role="status" aria-live="polite"><span class="tr-dot"></span>Memuat daftar model…</div>` : `<p class="tr-mhint">${esc(trNeedHint(c))}</p>`;
}
function trFilteredModels() {
  const q = trModels.query.trim().toLowerCase();
  return q ? trModels.items.filter(m => m.toLowerCase().includes(q)) : trModels.items;
}
function renderTrModelList() {
  const box = $('#trMList'), cnt = $('#trMCount'); if (!box) return;
  const all = trFilteredModels(), shown = all.slice(0, TR_MODEL_LIMIT), model = Tr.config().model;
  box.innerHTML = shown.length
    ? shown.map(m => `<button type="button" class="tr-mitem${m === model ? ' on' : ''}" role="option" aria-selected="${m === model}" data-model="${esc(m)}">${esc(m)}</button>`).join('')
    : `<div class="tr-mempty">Tidak ada model yang cocok.</div>`;
  if (cnt) cnt.textContent = all.length > shown.length ? `Menampilkan ${shown.length} dari ${all.length} model · ketik untuk mempersempit` : `${all.length} model`;
}
function trUpdatePanel() {
  const p = $('#trModelPanel'); if (!p) return;
  p.innerHTML = trModelPanelHtml(Tr.config());
  if (trModels.status === 'ok') renderTrModelList();
}
async function trLoadModels({ force = false } = {}) {
  if (!sheetOpen() || Tr.config().engine !== 'ai') return;
  const c = Tr.config();
  if (!trCanLoad(c)) { trModelSeq++; trModels.status = 'idle'; trModels.items = []; trModels.error = ''; trModels.query = ''; trUpdatePanel(); return; }
  const seq = ++trModelSeq;
  trModels.status = 'loading'; trModels.error = '';
  trUpdatePanel();
  try {
    const items = await Tr.listModels(force ? { force: true } : undefined);
    if (seq !== trModelSeq || !trPanelAlive()) return;
    trModels.status = 'ok'; trModels.items = items; trModels.query = '';
    trUpdatePanel();
  } catch (e) {
    if (seq !== trModelSeq || !trPanelAlive()) return;
    trModels.status = 'error'; trModels.error = String(e && e.message || e); trModels.items = []; trModels.query = '';
    trUpdatePanel();
  }
}
function trScheduleModels(ms = 850) {
  trModelSeq++; // abaikan respons lama untuk URL/kunci sebelumnya
  clearTimeout(trModelTimer);
  trModelTimer = setTimeout(() => { trLoadModels(); }, ms);
}
function trResetModelState() {
  trModelSeq++; clearTimeout(trModelTimer);
  trModels.status = 'idle'; trModels.items = []; trModels.error = ''; trModels.query = '';
}
function trSyncModelPick() {
  const sh = $('#sheet'); if (!sh) return;
  const m = Tr.config().model;
  sh.querySelectorAll('[data-pick]').forEach(b => b.classList.toggle('on', b.dataset.pick === m));
  sh.querySelectorAll('[data-model]').forEach(b => { const on = b.dataset.model === m; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
}
function trPickModel(m) {
  Tr.setModel(m);
  const sh = $('#sheet'); if (!sh) return;
  const inp = sh.querySelector('#trModel'); if (inp) inp.value = m;
  trSyncModelPick(); trMarkStale();
}
function trSig() { const c = Tr.config(); return [c.engine, c.provider, c.baseUrl, c.model, c.apiKey, c.fallback ? 1 : 0].join('|'); }
function trMarkStale() {
  const box = $('#trTestBox'); if (!box || box.hidden) return;
  if (trTest.sig === trSig()) return;
  box.classList.add('stale');
  if (!box.querySelector('.tr-stale')) { const p = document.createElement('p'); p.className = 'tr-stale'; p.textContent = 'Pengaturan berubah · uji lagi untuk memastikan'; box.appendChild(p); }
}

/* Terjemahan offline: model OPUS-MT di browser lewat WebAssembly */
const TR_OFF_PAIRS = ['en-id', 'id-en'];
const trOff = { seq: 0, status: { 'en-id': null, 'id-en': null }, loading: null, progress: 0, loaded: 0, total: 0, file: '', err: {} };
function trOffReset() {
  trOff.seq++;
  trOff.status = { 'en-id': null, 'id-en': null };
  trOff.loading = null; trOff.progress = 0; trOff.loaded = 0; trOff.total = 0; trOff.file = '';
  trOff.err = {};
}
function trOffAlive() { return sheetOpen() && Tr.config().engine === 'offline' && !!$('#trOffList'); }
function trOffModel(pair) {
  const m = Tr.offlineModels && Tr.offlineModels[pair];
  if (m) return m;
  return pair === 'id-en'
    ? { id: 'Xenova/opus-mt-id-en', label: 'Indonesia → Inggris', size: '± 107 MB' }
    : { id: 'Xenova/opus-mt-en-id', label: 'Inggris → Indonesia', size: '± 107 MB' };
}
function trOffMb(n) { return (n / 1048576).toFixed(1); }
function trOffErrText(e) {
  const s = String(e && e.message || e || 'Unduhan gagal').replace(/\s+/g, ' ').trim();
  return s.slice(0, 160) || 'Unduhan gagal';
}
function trOffRowHtml(pair) {
  const m = trOffModel(pair), label = esc(m.label), size = esc(m.size || '± 107 MB');
  const st = trOff.status[pair] || null;
  const loading = trOff.loading === pair, busy = !!trOff.loading;
  const err = trOff.err[pair];
  let info = '', act = '';
  if (loading) {
    const pct = Math.max(0, Math.min(100, Math.round(+trOff.progress || 0)));
    const hasBytes = trOff.total > 0;
    const bytes = hasBytes ? ` · ${trOffMb(trOff.loaded)} MB / ${trOffMb(trOff.total)} MB` : '';
    info = `<small class="tr-off-st" role="status" aria-live="polite">${hasBytes ? 'Mengunduh model' : 'Menyiapkan model'}… ${pct}%${bytes}</small>
      <div class="tr-off-bar" role="progressbar" aria-label="Unduh ${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>`;
    act = `<button type="button" class="tr-off-btn" disabled>Memuat…</button>`;
  } else if (err) {
    info = `<p class="tr-off-err" role="alert">${esc(err)}</p>`;
    act = `<button type="button" class="tr-off-btn" data-off-dl="${esc(pair)}"${busy ? ' disabled' : ''}>Coba lagi</button>`;
  } else if (st === 'ready') {
    info = `<small class="tr-off-st">Siap offline · ${size}</small>`;
    act = `<button type="button" class="tr-off-btn" data-off-rm="${esc(pair)}"${busy ? ' disabled' : ''}>Hapus</button>`;
  } else if (st === 'partial') {
    info = `<small class="tr-off-st">Unduhan belum lengkap · ${size}</small>`;
    act = `<button type="button" class="tr-off-btn pri" data-off-dl="${esc(pair)}"${busy ? ' disabled' : ''}>Lanjutkan</button>`;
  } else if (st === 'empty') {
    info = `<small class="tr-off-st">Belum diunduh · ${size}</small>`;
    act = `<button type="button" class="tr-off-btn pri" data-off-dl="${esc(pair)}"${busy ? ' disabled' : ''}>Unduh</button>`;
  } else if (st === 'unsupported') {
    info = `<p class="tr-off-note">Perangkat ini tidak mendukung penyimpanan model offline.</p>`;
  } else {
    info = `<small class="tr-off-st">Memeriksa…</small>`;
    act = `<button type="button" class="tr-off-btn" disabled>Unduh</button>`;
  }
  return `<div class="tr-off-row${st === 'ready' && !loading && !err ? ' ready' : ''}" data-off-row="${esc(pair)}">
    <div class="tr-off-info"><b>${label}</b>${info}</div>${act}
  </div>`;
}
function trOffListHtml() { return TR_OFF_PAIRS.map(trOffRowHtml).join(''); }
function trOffPaint() {
  if (!trOffAlive()) return;
  $('#trOffList').innerHTML = trOffListHtml();
}
async function trRefreshOff() {
  if (!trOffAlive()) return;
  const seq = ++trOff.seq;
  try {
    const st = Tr.offlineState && Tr.offlineState();
    if (st && st.pair) {
      if (st.phase === 'loading') {
        trOff.loading = st.pair;
        trOff.progress = Math.max(0, Math.min(100, +st.progress || 0));
        trOff.loaded = +st.loaded || 0; trOff.total = +st.total || 0; trOff.file = st.file || '';
      } else if (st.phase === 'error' && !trOff.err[st.pair]) {
        trOff.err[st.pair] = trOffErrText(st.error);
        if (trOff.loading === st.pair) trOff.loading = null;
      }
    }
  } catch (e) {}
  trOffPaint();
  await Promise.all(TR_OFF_PAIRS.map(async pair => {
    let r = null;
    try { r = await Tr.offlineStatus(pair); } catch (e) {}
    if (seq !== trOff.seq || !trOffAlive()) return;
    if (r === 'ready' || r === 'partial' || r === 'empty' || r === 'unsupported') trOff.status[pair] = r;
    else if (trOff.status[pair] == null) trOff.status[pair] = 'empty';
    if (r === 'ready') { delete trOff.err[pair]; if (trOff.loading === pair) trOff.loading = null; }
  }));
  if (seq !== trOff.seq || !trOffAlive()) return;
  trOffPaint();
}
async function trOffDownload(pair) {
  if (!TR_OFF_PAIRS.includes(pair) || trOff.loading) return;
  delete trOff.err[pair];
  if (trOff.status[pair] === 'ready') trOff.status[pair] = 'empty';
  trOff.loading = pair; trOff.progress = 0; trOff.loaded = 0; trOff.total = 0; trOff.file = '';
  trOffPaint();
  try {
    await Tr.offlineDownload(pair);
    if (trOff.loading === pair) trOff.loading = null;
    delete trOff.err[pair]; trOff.status[pair] = 'ready';
    trOffPaint();
    toast('Model offline siap');
  } catch (e) {
    if (trOff.loading === pair) trOff.loading = null;
    if (!trOff.err[pair]) trOff.err[pair] = trOffErrText(e);
    trOffPaint();
  }
  if (trOffAlive()) trRefreshOff();
}
async function trOffRemove(pair) {
  if (!TR_OFF_PAIRS.includes(pair) || trOff.loading) return;
  const m = trOffModel(pair);
  const ok = await confirmDlg({ title: 'Hapus model offline?', text: `Model ${m.label} akan dihapus dari perangkat. Perlu internet untuk mengunduhnya lagi.`, ok: 'Hapus', danger: true });
  if (!ok) return;
  try {
    await Tr.offlineRemove(pair);
    delete trOff.err[pair];
    if (trOff.status[pair] === 'ready') trOff.status[pair] = 'empty';
    trOffPaint();
    toast('Model offline dihapus');
  } catch (e) {
    trOff.err[pair] = trOffErrText(e);
    trOffPaint();
  }
  if (trOffAlive()) trRefreshOff();
}
function trOfflineHtml(c) {
  return `<div class="tr-note"><b>Gratis &amp; bisa offline</b><span>Model OPUS-MT (Helsinki-NLP) berjalan di browser lewat WebAssembly. Unduh sekali, lalu terjemahan Inggris ↔ Indonesia jalan tanpa internet. Kualitas di bawah Google/model AI dan hanya mendukung pasangan Inggris ↔ Indonesia.</span></div>
    <p class="tr-off-size">Sekali unduh ± 107 MB per arah + mesin ± 27 MB. Butuh internet saat pengunduhan pertama.</p>
    <div class="tr-off-list" id="trOffList">${trOffListHtml()}</div>
    <div class="tr-toggle">
      <span class="lbl" id="trFbLbl">Pakai Google jika model offline gagal<small>Cadangan saat model belum diunduh, error, atau bahasa tidak didukung.</small></span>
      <button type="button" class="switch" role="switch" id="trFb" aria-checked="${!!c.fallback}" aria-labelledby="trFbLbl"></button>
    </div>
    ${window.JBNative ? `<p class="tr-warn">Di APK, Mode Asli dan terjemahan gambar tetap memakai Google.</p>` : ''}
    <button type="button" class="btn block tr-testbtn" id="trTest">Uji terjemahan</button>
    <div class="tr-test" id="trTestBox" hidden></div>
    <p class="tr-foot">Kamus ketuk kata tetap memakai Google.</p>`;
}
function trGoogleHtml() {
  return `<div class="tr-note"><b>Gratis, tanpa kunci</b><span>Google Terjemahan langsung aktif di semua perangkat. Cocok kalau kamu ingin cepat dan sederhana.</span></div>
    <button type="button" class="tr-link" data-eng="ai">Coba model AI…</button>
    <p class="tr-foot">Kamus dan deteksi bahasa tetap memakai Google.</p>`;
}
function trAiHtml(c, p, oldApk) {
  const custom = c.provider === 'custom', index = c.provider === 'index';
  const chips = (p.models || []).slice(0, 8);
  return `<div class="tr-field">
      <label class="tr-lbl" for="trProvider">Penyedia</label>
      <div class="tr-select-wrap">
        <select class="input tr-input tr-select" id="trProvider">${Tr.order.map(id => `<option value="${id}"${id === c.provider ? ' selected' : ''}>${esc(Tr.presets[id].name)}</option>`).join('')}</select>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
      </div>
      <p class="tr-desc">${c.badge ? `<span class="tr-badge">${esc(c.badge)}</span>` : ''}<span>${esc(c.desc || '')}</span></p>
    </div>
    ${index ? `<div class="tr-field"><span class="tr-lbl">API key</span><p class="tr-noKey"><b>Tanpa API key</b> · Index-Translate bisa dipakai langsung.</p></div>` : `<div class="tr-field">
      <label class="tr-lbl" for="trKey">${custom ? 'API key (opsional)' : 'API key'}</label>
      <div class="tr-key">
        <input class="input tr-input" id="trKey" type="password" value="${esc(c.apiKey)}" placeholder="${custom ? 'Kosongkan bila server lokal' : 'Tempel API key di sini'}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
        <button type="button" class="tr-eye" id="trEye" aria-label="Tampilkan kunci" aria-pressed="false">${SVG.eye}</button>
      </div>
      <div class="tr-keyacts">
        ${p.keyUrl ? `<a class="tr-link" href="${esc(p.keyUrl)}" target="_blank" rel="noopener">Dapatkan API key ↗</a>` : ''}
        <button type="button" class="tr-clear" id="trClearKey"${c.apiKey ? '' : ' hidden'}>Hapus kunci</button>
      </div>
      <p class="tr-sec">Kunci tersimpan hanya di perangkat ini dan bisa dibaca oleh siapa pun yang memakai perangkat atau skrip di halaman ini.</p>
    </div>`}
    <div class="tr-field">
      <label class="tr-lbl" for="trUrl">URL dasar <small>Biasanya diakhiri /v1</small></label>
      <input class="input tr-input" id="trUrl" type="url" value="${esc(c.baseUrl)}" placeholder="${esc(c.defaultBaseUrl || 'https://contoh.com/v1')}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
      ${!custom && c.defaultBaseUrl ? `<button type="button" class="tr-reset" id="trResetUrl"${c.baseUrl === c.defaultBaseUrl ? ' hidden' : ''}>Pakai URL bawaan</button>` : ''}
    </div>
    <div class="tr-field">
      <label class="tr-lbl" for="trModel">Model <small>Nama persis seperti di penyedia</small></label>
      <div class="tr-modelrow">
        <input class="input tr-input" id="trModel" type="text" value="${esc(c.model)}" placeholder="nama-model" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">
        <button type="button" class="icon-btn tr-reload" id="trReloadModels" aria-label="Muat ulang daftar model" title="Muat ulang daftar model">${SVG.refresh}</button>
      </div>
      ${chips.length ? `<div class="tr-chips" aria-label="Saran model">${chips.map(m => `<button type="button" data-pick="${esc(m)}"${m === c.model ? ' class="on"' : ''}>${esc(m)}</button>`).join('')}</div>` : ''}
      <div class="tr-models" id="trModelPanel">${trModelPanelHtml(c)}</div>
    </div>
    <div class="tr-toggle">
      <span class="lbl" id="trFbLbl">Pakai Google jika AI gagal<small>Cadangan otomatis saat model error, lambat, atau kunci ditolak.</small></span>
      <button type="button" class="switch" role="switch" id="trFb" aria-checked="${c.fallback}" aria-labelledby="trFbLbl"></button>
    </div>
    ${oldApk ? `<p class="tr-warn">Versi APK ini belum bisa memakai model AI untuk Mode Asli dan terjemahan gambar. Perbarui APK untuk memakainya di sana.</p>` : ''}
    <button type="button" class="btn block tr-testbtn" id="trTest">Uji terjemahan</button>
    <div class="tr-test" id="trTestBox" hidden></div>
    <p class="tr-foot">Kamus dan deteksi bahasa tetap memakai Google.</p>`;
}
function trSheetHtml() {
  const c = Tr.config();
  const eng = c.engine === 'ai' ? 'ai' : c.engine === 'offline' ? 'offline' : 'google';
  const p = Tr.presets[c.provider] || {};
  const oldApk = !!window.JBNative && typeof window.JBNative.setTranslatorConfig !== 'function';
  return `<h3>Mesin terjemahan</h3>
    <p class="tr-intro">Google gratis dan langsung jalan tanpa kunci. Model AI lebih paham konteks dengan kunci API kamu sendiri. Offline memakai model OPUS-MT di browser untuk Inggris ↔ Indonesia tanpa internet.</p>
    <div class="tr-engines" role="group" aria-label="Pilih mesin">
      <button type="button" class="tr-eng ${eng === 'google' ? 'on' : ''}" data-eng="google" aria-pressed="${eng === 'google'}"><span class="tr-ico">${SVG.globe}</span><b>Google</b><small>Gratis · langsung jalan</small></button>
      <button type="button" class="tr-eng ${eng === 'ai' ? 'on' : ''}" data-eng="ai" aria-pressed="${eng === 'ai'}"><span class="tr-ico">${SVG.spark}</span><b>Model AI</b><small>Lebih peka konteks</small></button>
      <button type="button" class="tr-eng ${eng === 'offline' ? 'on' : ''}" data-eng="offline" aria-pressed="${eng === 'offline'}"><span class="tr-ico">${SVG.download}</span><b>Offline</b><small>OPUS-MT · en↔id</small></button>
    </div>
    ${eng === 'ai' ? trAiHtml(c, p, oldApk) : eng === 'offline' ? trOfflineHtml(c) : trGoogleHtml()}
    <button type="button" class="btn primary block tr-done" id="trDone">Selesai</button>`;
}
function trAfterDraw() {
  const c = Tr.config();
  if (c.engine === 'offline') { trRefreshOff(); return; }
  if (c.engine !== 'ai') return;
  if (trCanLoad(c)) trLoadModels(); else { trModels.status = 'idle'; trUpdatePanel(); }
}
function drawTrSheet(sh) {
  const top = sh.scrollTop; // ganti mesin/penyedia tanpa melompat ke atas
  sh.innerHTML = '<div class="grab"></div>' + trSheetHtml();
  sh.scrollTop = top;
  if (trModels.status === 'ok') renderTrModelList();
  sh.onclick = async e => {
    const eng = e.target.closest('[data-eng]');
    if (eng) {
      const want = ['google', 'ai', 'offline'].includes(eng.dataset.eng) ? eng.dataset.eng : 'google';
      if (Tr.config().engine !== want) { Tr.setEngine(want); trOff.seq++; trResetModelState(); trTest.sig = null; drawTrSheet(sh); trAfterDraw(); }
      return;
    }
    const dl = e.target.closest('[data-off-dl]');
    if (dl) { await trOffDownload(dl.dataset.offDl); return; }
    const rm = e.target.closest('[data-off-rm]');
    if (rm) { await trOffRemove(rm.dataset.offRm); return; }
    const eye = e.target.closest('#trEye');
    if (eye) {
      const inp = sh.querySelector('#trKey'); if (!inp) return;
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      eye.setAttribute('aria-pressed', String(show)); eye.setAttribute('aria-label', show ? 'Sembunyikan kunci' : 'Tampilkan kunci');
      eye.innerHTML = show ? SVG.eyeOff : SVG.eye;
      return;
    }
    const clr = e.target.closest('#trClearKey');
    if (clr) {
      Tr.setKey('');
      const inp = sh.querySelector('#trKey'); if (inp) { inp.value = ''; inp.focus(); }
      clr.hidden = true; trMarkStale(); trScheduleModels(0);
      return;
    }
    const rb = e.target.closest('#trResetUrl');
    if (rb) {
      Tr.setBaseUrl('');
      const inp = sh.querySelector('#trUrl'); if (inp) inp.value = Tr.config().baseUrl;
      rb.hidden = true; trMarkStale(); trScheduleModels(0);
      return;
    }
    if (e.target.closest('#trReloadModels, #trModelRetry')) { trLoadModels({ force: true }); return; }
    const item = e.target.closest('[data-model]'); if (item) { trPickModel(item.dataset.model); return; }
    const pick = e.target.closest('[data-pick]'); if (pick) { trPickModel(pick.dataset.pick); return; }
    const fb = e.target.closest('#trFb');
    if (fb) { const on = !Tr.config().fallback; Tr.setFallback(on); fb.setAttribute('aria-checked', String(on)); trMarkStale(); return; }
    if (e.target.closest('#trTest')) { await trRunTest(); return; }
    if (e.target.closest('#trDone')) { closeSheet(); }
  };
}
function openTranslateSheet() {
  trResetModelState(); trOffReset(); trTest.busy = false; trTest.sig = null;
  const sh = openSheet('<h3>Mesin terjemahan</h3>', () => {
    trModelSeq++; trOff.seq++; clearTimeout(trModelTimer); trTest.busy = false;
    if (cur() === 'settings') renderSettings();
  });
  sh.classList.add('tr-sheet');
  drawTrSheet(sh);
  trAfterDraw();
}
async function trRunTest() {
  const btn = $('#trTest'), box = $('#trTestBox');
  if (!btn || !box || trTest.busy) return;
  trTest.busy = true;
  btn.disabled = true; btn.textContent = 'Menguji…';
  box.hidden = true; box.innerHTML = ''; box.className = 'tr-test';
  const sig = trSig();
  let r;
  try { r = await Tr.test(); } catch (e) { r = { ok: false, ms: 0, error: String(e && e.message || e) }; }
  trTest.busy = false;
  if (!btn.isConnected || !box.isConnected) return;
  btn.disabled = false; btn.textContent = 'Uji terjemahan';
  if (r.ok) {
    box.className = 'tr-test ok';
    box.innerHTML = `<b>Berhasil · ${r.ms} ms</b><p class="tr-res">${esc(r.result)}</p><small class="tr-src">${esc(r.sample || '')}</small>`;
  } else {
    box.className = 'tr-test bad';
    box.innerHTML = `<b>Gagal</b><p class="tr-err">${esc(r.error || 'Tidak diketahui')}</p>`;
  }
  box.hidden = false; trTest.sig = sig;
  if (trSig() !== sig) trMarkStale();
  if (Tr.config().engine === 'offline') trRefreshOff();
}
function renderSettings() {
  const s = Settings.all(); const t = Themes.current();
  const sum = Tr.summary();
  const sumEng = sum.engine === 'offline' ? 'offline' : sum.engine === 'ai' ? 'ai' : 'google';
  const o = (k, v, l) => `<button data-k="${k}" data-v="${v}" class="${String(s[k]) === String(v) ? 'on' : ''}">${l}</button>`;
  const sw = (k) => `<button class="switch" role="switch" data-sw="${k}" aria-checked="${!!s[k]}" aria-label="${k}"></button>`;
  $('#settingsBody').innerHTML = `
    <div class="set-h">Tampilan</div><div class="set-group">
      <button class="theme-row" id="goThemes"><span class="theme-sw" aria-hidden="true">Aa</span><span class="lbl"><b>Tema: ${esc(t.name)}</b><small>4 tema · Terang, Gelap, Sepia, Kontras</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
    </div>
    <div class="set-h">Membaca</div><div class="set-group">
      <div class="set-row"><span class="lbl">Bahasa tujuan<small>Teks &amp; gambar ditampilkan dalam bahasa ini</small></span><div class="opts">${o('lang', 'id', 'Indonesia')}${o('lang', 'en', 'Inggris')}</div></div>
      <div class="set-row"><span class="lbl">Ukuran huruf <small id="sSz">${s.rsize}px</small></span><input type="range" min="10" max="28" value="${s.rsize}" id="sRange" style="max-width:170px" aria-label="Ukuran huruf"></div>
      <div class="set-row"><span class="lbl">Jenis huruf bacaan</span></div>${fontPicker()}
      <div class="set-row"><span class="lbl">Rata teks<small>Kiri, tengah, atau rata kiri-kanan seperti buku</small></span></div>${alignPicker()}
      <div class="set-row"><span class="lbl">Tema baca<small>Warna halaman saat membaca, ala e-reader</small></span></div>${paperPicker()}
      ${window.JBNative && JBNative.setAdblock ? `<div class="set-row"><span class="lbl">Blokir iklan di browser<small>Cegah pengalihan ke toko online, jendela iklan &amp; banner</small></span>${sw('adblock')}</div>` : ''}
      <div class="set-row"><span class="lbl">Mode e-reader<small>Tanpa animasi, balik per layar, bilah sembunyi otomatis</small></span>${sw('ereader')}</div>
      <div class="set-row"><span class="lbl">Kecepatan baca keras <small id="sRate">${s.rate}×</small></span><input type="range" min="0.6" max="1.6" step="0.1" value="${s.rate}" id="rRange" style="max-width:170px" aria-label="Kecepatan baca keras"></div>
    </div>
    <div class="set-h">Terjemahan</div><div class="set-group">
      <button class="tr-open" id="goTranslate">
        <span class="tr-ico ${sumEng === 'ai' ? 'ai' : sumEng === 'offline' ? 'off' : ''}">${sumEng === 'ai' ? SVG.spark : sumEng === 'offline' ? SVG.download : SVG.globe}</span>
        <span class="lbl"><b>${esc(sum.title)}</b><small>${esc(sum.sub)}</small></span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
      </button>
    </div>
    <div class="set-h">Data</div><div class="set-group">
      <div class="set-row"><span class="lbl">Ekspor kosakata<small>Unduh sebagai file CSV (bisa dibuka di Excel)</small></span><button class="btn" id="sExport">Ekspor</button></div>
      <div class="set-row"><span class="lbl">Hapus cache terjemahan<small>Terjemahan akan diambil ulang saat dibuka</small></span><button class="btn" id="sClear">Hapus</button></div>
    </div>
    <div class="version">Jendela Baca · versi ${VERSION} (${VERSION_DATE})</div>`;
}
onShow.settings = renderSettings;
$('#settingsBody').addEventListener('click', async e => {
  const k = e.target.closest('[data-k]');
  if (k) {
    const v = k.dataset.v; Settings.set(k.dataset.k, isNaN(+v) ? v : +v);
    if (['rfont', 'paper', 'ralign'].includes(k.dataset.k)) applyReaderVars();
    if (k.dataset.k === 'lang') setLangButtons();
    renderSettings(); return;
  }
  const s = e.target.closest('[data-sw]');
  if (s) { const key = s.dataset.sw; Settings.set(key, !Settings.get(key)); if (key === 'ereader') applyReaderVars(); if (key === 'adblock' && window.JBNative && JBNative.setAdblock) JBNative.setAdblock(!!Settings.get('adblock')); renderSettings(); return; }
  if (e.target.closest('#goThemes')) { show('themes'); return; }
  if (e.target.closest('#goTranslate')) { openTranslateSheet(); return; }
  if (e.target.closest('#sExport')) { $('#vocabExport').click(); return; }
  if (e.target.closest('#sClear')) {
    const ok = await confirmDlg({ title: 'Hapus cache terjemahan?', text: 'Buku tetap ada. Terjemahan akan diambil ulang dari internet saat halaman dibuka lagi.', ok: 'Hapus', danger: true });
    if (ok) { await Tr.clearCache(); toast('Cache terjemahan dihapus'); }
  }
});
$('#settingsBody').addEventListener('input', e => {
  if (e.target.id === 'sRange') { Settings.set('rsize', +e.target.value); $('#sSz').textContent = e.target.value + 'px'; applyReaderVars(); }
  if (e.target.id === 'rRange') { Settings.set('rate', +e.target.value); $('#sRate').textContent = e.target.value + '×'; }
});
// isian lembar mesin terjemahan: simpan langsung tanpa gambar ulang supaya fokus tidak hilang
$('#sheet').addEventListener('input', e => {
  const id = e.target.id, sh = $('#sheet');
  if (id === 'trModel') { Tr.setModel(e.target.value); trSyncModelPick(); trMarkStale(); }
  else if (id === 'trModelSearch') { trModels.query = e.target.value; renderTrModelList(); }
  else if (id === 'trKey') {
    Tr.setKey(e.target.value); trMarkStale();
    const clr = sh.querySelector('#trClearKey'); if (clr) clr.hidden = !e.target.value.trim();
    trScheduleModels();
  } else if (id === 'trUrl') {
    Tr.setBaseUrl(e.target.value); trMarkStale();
    const c = Tr.config(), rb = sh.querySelector('#trResetUrl');
    if (rb) rb.hidden = !c.defaultBaseUrl || c.baseUrl === c.defaultBaseUrl;
    trScheduleModels();
  }
});
$('#sheet').addEventListener('change', e => {
  if (e.target.id !== 'trProvider') return;
  const id = e.target.value; if (!Tr.presets[id] || Tr.config().provider === id) return;
  Tr.setProvider(id); trResetModelState(); trTest.sig = null; drawTrSheet($('#sheet')); trAfterDraw();
});
// AI/offline gagal lalu jatuh ke Google: beri tahu sekali, jangan sampai toast beruntun
let trFbToastT = 0;
window.addEventListener('jb-tr-fallback', e => {
  const now = Date.now();
  if (now - trFbToastT < 6000) return; trFbToastT = now;
  const d = e && e.detail || {};
  const who = d.engine === 'offline' ? 'Model offline' : 'Model AI';
  const msg = String(d.message || '').replace(/[·\s]+/g, ' ').trim().slice(0, 38);
  toast(who + ' gagal, sementara pakai Google' + (msg ? ' · ' + msg : ''), null, null, 5000);
});
// unduhan model offline: perbarui daftar model, status pembaca, dan tombol uji
window.addEventListener('jb-tr-offline', e => {
  const d = e && e.detail; if (!d || !d.pair) return;
  const pair = d.pair, phase = d.phase;
  const pct = Math.max(0, Math.min(100, Math.round(+d.progress || 0)));
  if (phase === 'loading') {
    trOff.loading = pair; trOff.progress = pct;
    trOff.loaded = +d.loaded || 0; trOff.total = +d.total || 0; trOff.file = d.file || '';
    if (trOffAlive()) trOffPaint();
  } else if (phase === 'ready') {
    if (trOff.loading === pair) trOff.loading = null;
    trOff.status[pair] = 'ready'; delete trOff.err[pair];
    if (trOffAlive()) trOffPaint();
  } else if (phase === 'error') {
    if (trOff.loading === pair) trOff.loading = null;
    if (!trOff.err[pair]) trOff.err[pair] = trOffErrText(d.error);
    if (trOffAlive()) trOffPaint();
  }
  if (cur() === 'reader' && phase === 'loading') statusSet('#rdStatus', 'Menyiapkan model offline… ' + pct + '%', 'load');
  if (trTest.busy && Tr.config().engine === 'offline') {
    const btn = $('#trTest');
    if (btn && btn.isConnected) {
      if (phase === 'loading') btn.textContent = 'Menyiapkan model… ' + pct + '%';
      else if (phase === 'ready') btn.textContent = 'Menguji…';
    }
  }
});

/* ===================== pemilih tema ===================== */
function renderThemes() {
  const curId = Themes.current().id;
  $('#themeHint').textContent = 'Pilih satu tema. Perubahan langsung tersimpan.';
  const g = $('#themeGrid'); g.innerHTML = '';
  Themes.list.forEach(t => {
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'tcard' + (t.id === curId ? ' cur' : ''); b.dataset.t = t.id;
    b.setAttribute('aria-pressed', String(t.id === curId));
    b.innerHTML = `<span class="tp" aria-hidden="true"><span class="tp-card"><i></i><i></i><i></i></span></span><span class="tinfo"><b>${esc(t.name)}</b><small>${esc(t.desc)}</small></span>${t.id === curId ? '<span class="now">Dipakai</span>' : ''}`;
    Themes.miniPreview(b, t);
    g.appendChild(b);
  });
}
onShow.themes = renderThemes;
$('#themeGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  const t = Themes.byId[b.dataset.t]; if (!t) return;
  Settings.set('theme', t.id); Themes.apply(t.id, { force: true }); renderThemes();
});

/* ===================== PWA ===================== */
let pendingReload = false;
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    setInterval(() => reg.update().catch(() => {}), 30 * 60e3);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
  let hadCtl = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadCtl) { hadCtl = true; return; }
    if (cur() === 'home' && !anyOverlay()) location.reload(); else pendingReload = true;
  });
}
addEventListener('pagehide', () => { Settings.flush(); if (book) DB.put('books', book); });
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('touchstart', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
let lastTouch = 0;
document.addEventListener('touchend', e => { const n = Date.now(); if (n - lastTouch < 300 && !e.target.closest('input,textarea')) e.preventDefault(); lastTouch = n; }, { passive: false });

/* ===================== jembatan APK ===================== */
// folder dipilih di APK: file disajikan aplikasi di alamat khusus lalu diambil di sini
window.__jbFolder = async (data) => {
  try {
    if (typeof data === 'string') data = JSON.parse(data);
    if (data.quiet) { // pindai otomatis: ambil hanya file yang belum ada di rak
      await loadBooks();
      const have = new Set(books.map(b => `${b.name}|${b.size}`));
      const fresh = (data.files || []).filter(f => SUPPORTED.test(f.name) && !have.has(`${f.name}|${f.size}`));
      if (!fresh.length) { if (data.manual) toast(`Tidak ada buku baru di folder ${data.folder}`, null, null, 2500); return; }
      const items = [];
      for (const f of fresh) { try { const r = await fetch(f.url); const b = await r.blob(); items.push({ file: new File([b], f.name, { type: b.type, lastModified: f.modified || Date.now() }), folder: f.folder }); } catch (e) {} }
      if (items.length) await importFiles(items, { folder: data.folder, quiet: true });
      return;
    }
    if (!data.files || !data.files.length) { toast('Tidak ada buku (PDF, EPUB, MOBI, AZW3, FB2, CBZ, DOCX, TXT) di folder itu', null, null, 4000); return; }
    toast(`Membaca folder ${data.folder}…`, null, null, 30000);
    const items = [];
    for (const f of data.files) {
      try { const r = await fetch(f.url); const b = await r.blob(); items.push({ file: new File([b], f.name, { type: b.type, lastModified: f.modified || Date.now() }), folder: f.folder }); } catch (e) {}
    }
    await importFiles(items, { folder: data.folder });
  } catch (e) { toast('Folder tidak bisa dibaca: ' + e.message, null, null, 5000); }
};
window.__jbToast = m => toast(m, null, null, 4000);
async function takeNativeWords() {
  if (!window.JBNative) return;
  try {
    const arr = JSON.parse(JBNative.takeWords() || '[]');
    for (const w of arr) { if (!(await DB.get('words', w.w))) { await DB.put('words', w); addPoints(2); } }
    if (arr.length && cur() === 'vocab') renderVocab(); else if (arr.length && cur() === 'home') renderHome();
  } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) takeNativeWords(); });
// Terjemahan gambar otomatis: tombol menyalakan/mematikan; setiap ganti halaman, terjemahan lama hilang
// dan halaman yang baru tampil diterjemahkan sendiri.
let ocrAuto = false, ocrT = null;
function ocrRects() {
  const ar = $('#rdArea').getBoundingClientRect();
  return $$('#rdArea .pdfpage, #rdArea .blk.img img').map(e => e.getBoundingClientRect())
    .filter(r => r.width > 40 && r.height > 40 && r.bottom > ar.top + 40 && r.top < ar.bottom - 40)
    .map(r => [Math.max(r.left, ar.left), Math.max(r.top, ar.top), Math.min(r.right, ar.right), Math.min(r.bottom, ar.bottom)]);
}
function ocrRun() {
  if (!window.JBNative || cur() !== 'reader' || anyOverlay()) return;
  const rects = ocrRects();
  if (!rects.length) return;
  // tunggu gambar halaman selesai digambar
  if ($$('#rdArea .pdfpage').some(p => { const r = p.getBoundingClientRect(); const ar = $('#rdArea').getBoundingClientRect(); return r.bottom > ar.top && r.top < ar.bottom && !p.querySelector('canvas'); })) { clearTimeout(ocrT); ocrT = setTimeout(ocrRun, 400); return; }
  try { Tr.syncNative(); } catch (e) {}
  if (JBNative.translateRegions) JBNative.translateRegions(JSON.stringify({ dpr: devicePixelRatio, rects, force: true, quiet: ocrAuto, tl: lang() }));
  else JBNative.translateScreen(lang());
}
function setOcrAuto(on) {
  ocrAuto = on; $('#rdOcr').classList.toggle('on', on);
  $('#rdOcr').setAttribute('aria-pressed', on);
  if (window.JBNative) JBNative.clearOverlay();
  if (on) ocrRun();
}
$('#rdOcr').onclick = () => {
  if (!window.JBNative) return;
  setOcrAuto(!ocrAuto);
  toast(ocrAuto ? 'Terjemahan gambar otomatis aktif' : 'Terjemahan gambar dimatikan', null, null, 1800);
};
function ocrPageChanged() {
  if (!window.JBNative) return;
  JBNative.clearOverlay();
  clearTimeout(ocrT);
  if (ocrAuto) ocrT = setTimeout(ocrRun, 650);
}
$('#rdArea').addEventListener('scroll', ocrPageChanged, { passive: true });

/* ===================== mulai ===================== */
(async function init() {
  if (!Themes.byId[Settings.get('theme')]) Settings.set('theme', 'terang');
  Themes.apply(Settings.get('theme'), { force: true });
  applyReaderVars(); setLangButtons();
  await loadBooks();
  render(null, false);
  takeNativeWords();
  // dukungan "Buka dengan" / share target sederhana lewat ?url=
  const p = new URLSearchParams(location.search);
  const u = p.get('url') || p.get('text');
  if (u && /https?:\/\//.test(u)) { const m = u.match(/https?:\/\/\S+/); if (m) webLoad(m[0]); }
})();
