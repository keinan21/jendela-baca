/* Jendela Baca — aplikasi utama */
const VERSION = 1, VERSION_DATE = '21 Des 2026';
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
  globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>'
};
const COVER_COLORS = [['#3D6AE0', '#7A4FD8'], ['#2F8F83', '#1E5E7A'], ['#D9675A', '#9C3D6B'], ['#E09A3D', '#B4532A'], ['#4C9A4A', '#2D6A4F'], ['#5A67D8', '#2C3E8F'], ['#C2185B', '#7B1FA2'], ['#00838F', '#1565C0']];
const FMT = { pdf: 'PDF', epub: 'EPUB', docx: 'DOCX', txt: 'TXT', html: 'HTML', web: 'WEB' };

/* ===================== umum ===================== */
let toastT = null;
function toast(msg, action, fn, ms = 3200) {
  const t = $('#toast'); t.innerHTML = '';
  const s = document.createElement('span'); s.textContent = msg; t.appendChild(s);
  if (action) { const b = document.createElement('button'); b.textContent = action; b.onclick = () => { hideToast(); fn && fn(); }; t.appendChild(b); }
  t.hidden = false; clearTimeout(toastT); toastT = setTimeout(hideToast, ms);
}
function hideToast() { $('#toast').hidden = true; }

let dlgResolve = null;
function confirmDlg({ title, text, ok = 'Ya', cancel = 'Batal', danger = false }) {
  return new Promise(res => {
    dlgResolve = res;
    $('#dlg').innerHTML = `<h3>${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}<div class="acts"><button class="btn" data-a="0">${esc(cancel)}</button><button class="btn ${danger ? 'danger' : 'primary'}" data-a="1">${esc(ok)}</button></div>`;
    $('#dlgWrap').hidden = false;
    $$('#dlg [data-a]').forEach(b => b.onclick = () => closeDlg(b.dataset.a === '1'));
    setTimeout(() => $('#dlg [data-a="1"]').focus(), 50);
  });
}
function closeDlg(v) { $('#dlgWrap').hidden = true; const r = dlgResolve; dlgResolve = null; r && r(!!v); }
function dlgOpen() { return !$('#dlgWrap').hidden; }

let sheetClose = null;
function openSheet(html, onClose) {
  const sh = $('#sheet'); sh.innerHTML = '<div class="grab"></div>' + html; sh.scrollTop = 0;
  $('#sheetWrap').hidden = false; sheetClose = onClose || null;
  return sh;
}
function closeSheet() { if ($('#sheetWrap').hidden) return; $('#sheetWrap').hidden = true; const f = sheetClose; sheetClose = null; f && f(); }
function sheetOpen() { return !$('#sheetWrap').hidden; }
$('#sheetWrap .sheet-back').addEventListener('click', closeSheet);

function addPoints(n) { Settings.set('points', (Settings.get('points') || 0) + n); }
function fmtDate(t) { return new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }); }
function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
function coverHtml(b) {
  const c = COVER_COLORS[hash(b.title || b.id) % COVER_COLORS.length];
  return `<div class="cover" style="--c1:${c[0]};--c2:${c[1]}"><span class="fmt">${FMT[b.type] || ''}</span>${b.cover ? `<img src="${b.cover}" alt="">` : `<span class="ct">${esc(b.title)}</span>`}</div>`;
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
  const full = ['reader', 'browser', 'cards'].includes(name);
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
function anyOverlay() { return dlgOpen() || sheetOpen() || !!previewTheme; }
async function onBack() {
  if (dlgOpen()) { closeDlg(false); return; }
  if (previewTheme) { cancelPreview(); return; }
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
function sortBooks(by) {
  const b = books.slice();
  if (by === 'title') b.sort((x, y) => (x.title || '').localeCompare(y.title || ''));
  else if (by === 'added') b.sort((x, y) => y.added - x.added);
  else b.sort((x, y) => (y.opened || y.added) - (x.opened || x.added));
  return b;
}
function bookPct(b) { return Math.round((b.pct || 0) * 100); }
async function renderHome() {
  $('#greet').textContent = Themes.greeting(Settings.get('name'));
  const recent = sortBooks('opened');
  const c = recent.filter(b => b.opened).find(b => (b.pct || 0) < 0.995) || recent.find(b => b.opened) || recent[0];
  const box = $('#continueBox');
  if (c) {
    box.innerHTML = `<button class="card cont" data-open="${c.id}">${coverHtml(c)}<span class="cont-info"><span class="lbl">LANJUTKAN MEMBACA</span><b>${esc(c.title)}</b><small>${esc(c.posLabel || 'Belum dibuka')}</small><span class="pbar"><i style="width:${bookPct(c)}%"></i></span></span><span class="pct">${bookPct(c)}%</span></button>`;
  } else {
    box.innerHTML = `<div class="card empty" style="padding:16px"><span>Belum ada buku. Ketuk <b>Buka file</b> untuk menambah PDF, EPUB, DOCX atau TXT dari HP-mu.</span></div>`;
  }
  const cols = innerWidth >= 760 ? 4 : 3;
  const show = recent.slice(0, cols - 1);
  $('#shelfMini').innerHTML = show.map(b => `<button class="book" data-open="${b.id}">${coverHtml(b)}<span class="t">${esc(b.title)}</span><span class="pbar"><i style="width:${bookPct(b)}%"></i></span></button>`).join('') +
    `<button class="book" id="addTile" aria-label="Tambah buku"><span class="add-tile">+</span><span class="t" style="color:var(--muted)">Tambah buku</span></button>`;
  $('#btnShelfAll').hidden = books.length < 1;
  $('#btnShelfAll').textContent = books.length ? `Lihat semua (${books.length})` : 'Lihat semua';
  const words = await DB.all('words');
  const week = words.filter(w => w.added > Date.now() - 7 * 864e5).length;
  const due = words.filter(w => w.due <= Date.now()).length;
  if (words.length) {
    $('#statTitle').textContent = week ? `${week} kata baru minggu ini` : `${words.length} kata tersimpan`;
    $('#statSub').textContent = due ? `${due} kata perlu diulang · ketuk untuk latihan` : 'Ketuk untuk lihat kosakatamu';
  } else { $('#statTitle').textContent = 'Belum ada kata tersimpan'; $('#statSub').textContent = 'Tekan lama sebuah kata saat membaca untuk menyimpannya'; }
}
onShow.home = () => { renderHome(); };
$('#s-home').addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) { openBook(o.dataset.open); return; }
  if (e.target.closest('#addTile')) $('#fileInput').click();
});
$('#btnOpenFile').onclick = () => $('#fileInput').click();
$('#btnOpenWeb').onclick = () => { stack = ['home', 'browser']; render('home'); setTimeout(() => !web.cur && $('#webUrl').focus(), 250); };
$('#btnShelfAll').onclick = () => show('shelf');
$('#btnThemeTop').onclick = () => show('themes');
$('#statCard').onclick = () => { stack = ['home', 'vocab']; render('home'); };
let rT = null; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (cur() === 'home') renderHome(); if (cur() === 'reader' && rv) { applyReaderLayout(); } }, 200); });

/* ===================== rak ===================== */
function renderShelf() {
  const by = Settings.get('shelfSort'); $('#shelfSort').value = by;
  const list = sortBooks(by);
  $('#shelfGrid').innerHTML = list.length ? list.map(b => `<div class="book"><button class="book" data-open="${b.id}" style="width:100%">${coverHtml(b)}<span class="t">${esc(b.title)}</span><span class="pbar"><i style="width:${bookPct(b)}%"></i></span></button><button class="menu" data-menu="${b.id}" aria-label="Pilihan untuk ${esc(b.title)}">${SVG.dots}</button></div>`).join('')
    : `<div class="empty" style="grid-column:1/-1">${SVG.book}<span>Rak masih kosong.</span><button class="btn primary" id="shelfAdd">Buka file</button></div>`;
}
onShow.shelf = renderShelf;
$('#shelfSort').onchange = e => { Settings.set('shelfSort', e.target.value); renderShelf(); };
$('#shelfGrid').addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) { openBook(o.dataset.open); return; }
  if (e.target.closest('#shelfAdd')) { $('#fileInput').click(); return; }
  const m = e.target.closest('[data-menu]'); if (m) bookMenu(m.dataset.menu);
});
function bookMenu(id) {
  const b = books.find(x => x.id === id); if (!b) return;
  const sh = openSheet(`<h3>${esc(b.title)}</h3><p class="hint">${FMT[b.type]} · ditambahkan ${fmtDate(b.added)} · ${bookPct(b)}% dibaca</p>
    <button class="list-btn" data-a="open">${SVG.book}Buka</button>
    ${b.url ? `<button class="list-btn" data-a="web">${SVG.globe}Buka situs aslinya</button>` : ''}
    <button class="list-btn" data-a="del" style="color:#E5484D"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>Hapus dari rak</button>`);
  sh.querySelector('[data-a=open]').onclick = () => { closeSheet(); openBook(id); };
  const w = sh.querySelector('[data-a=web]'); if (w) w.onclick = () => { closeSheet(); stack = ['home', 'browser']; render('home'); webLoad(b.url); };
  sh.querySelector('[data-a=del]').onclick = async () => {
    closeSheet();
    const ok = await confirmDlg({ title: 'Hapus buku ini dari rak?', text: `"${b.title}" akan dihapus dari aplikasi. Highlight dan kosakata tetap ada.`, ok: 'Hapus', danger: true });
    if (!ok) return;
    const file = await DB.get('files', id);
    await DB.del('books', id); await DB.del('files', id); docCache.delete(id);
    await loadBooks(); renderShelf();
    toast('Buku dihapus', 'Batalkan', async () => { await DB.put('books', b); if (file) await DB.put('files', file, id); await loadBooks(); renderShelf(); }, 5000);
  };
}

/* ===================== impor file ===================== */
$('#fileInput').addEventListener('change', async e => {
  const files = [...e.target.files]; e.target.value = '';
  let last = null;
  for (const f of files) {
    try {
      toast(`Membuka ${f.name}…`, null, null, 20000);
      const doc = await Parsers.parseFile(f);
      const id = 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      const rec = { id, title: doc.title || f.name, author: doc.author || '', type: doc.type, size: f.size, name: f.name, added: Date.now(), opened: 0, sec: 0, blk: 0, pct: 0, nSec: doc.sections.length, cover: doc.cover || null, posLabel: 'Belum dibuka' };
      await DB.put('files', f, id);
      await DB.put('books', rec);
      docCache.set(id, doc);
      last = id;
      hideToast();
    } catch (err) {
      console.error(err);
      toast(`${f.name} tidak bisa dibuka: ${err.message || 'format tidak dikenal'}`, null, null, 5000);
    }
  }
  await loadBooks();
  if (last) openBook(last);
});

/* ===================== pembaca ===================== */
const docCache = new Map();
let rv = null, book = null, bookMarks = [], saveT = null;
const lang = () => Settings.get('lang');
const isPaged = () => innerWidth >= 1000;

async function getDoc(b) {
  if (docCache.has(b.id)) return docCache.get(b.id);
  const f = await DB.get('files', b.id);
  if (!f) throw new Error('File tidak ditemukan');
  let doc;
  if (b.type === 'web') { doc = Parsers.wrap(Parsers.splitByHeading(f.blocks, 'Bagian'), { title: b.title, type: 'web' }); }
  else { const buf = await f.arrayBuffer(); doc = await Parsers.parseBuf(buf, b.type, b.title); }
  docCache.set(b.id, doc); return doc;
}
function applyReaderVars() {
  const r = document.documentElement.style;
  r.setProperty('--rsize', Settings.get('rsize') + 'px');
  r.setProperty('--rfont', Settings.get('rfont') === 'sans' ? "Inter, system-ui, sans-serif" : "'Literata', Georgia, serif");
  r.setProperty('--rlh', Settings.get('rlh'));
  Themes.applyPaper();
}
function setLangButtons() { $$('.seg [data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === lang())); }
$$('.seg [data-lang]').forEach(b => b.addEventListener('click', () => {
  if (lang() === b.dataset.lang) return;
  Settings.set('lang', b.dataset.lang); setLangButtons();
  rv && rv.refreshText(); wv && wv.refreshText();
}));
function statusSet(elId, text, state) {
  const s = $(elId);
  s.className = 'status' + (state === 'warn' ? ' warn' : '');
  s.innerHTML = state === 'load' ? `<span class="dot"></span>${esc(text)}` : state === 'done' && text ? `<svg viewBox="0 0 24 24" style="width:16px;height:16px"><path d="M5 12l5 5 9-10"/></svg>${esc(text)}` : esc(text);
  s.dataset.state = state;
}
$('#rdStatus').onclick = () => { if ($('#rdStatus').dataset.state === 'warn') rv && rv.retry(); };
$('#webStatus').onclick = () => { if ($('#webStatus').dataset.state === 'warn') wv && wv.retry(); };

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
    onEnd: () => { Themes.confetti(); Themes.tone('win'); toast('Selamat! Kamu sudah sampai di akhir buku.'); addPoints(3); },
    onLink: u => { stack = ['home', 'browser']; render('reader'); webLoad(u); },
    onTranslated: () => {}
  });
}
async function openBook(id) {
  const b = books.find(x => x.id === id) || await DB.get('books', id);
  if (!b) return;
  ensureRv();
  book = b;
  $('#rdTitle').textContent = b.title; $('#rdSub').textContent = '';
  statusSet('#rdStatus', 'Membuka buku…', 'load');
  rv.inner.innerHTML = '';
  if (cur() !== 'reader') show('reader');
  applyReaderVars(); setLangButtons(); rv.setMarkMode(false); $('#rdMark').classList.remove('on');
  try {
    const doc = await getDoc(b);
    bookMarks = (await DB.all('hl')).filter(h => h.bookId === b.id);
    b.opened = Date.now(); b.nSec = doc.sections.length; DB.put('books', b);
    await rv.open(doc, b.sec || 0, b.blk || 0);
    renderSide();
  } catch (e) {
    console.error(e);
    statusSet('#rdStatus', 'Buku tidak bisa dibuka: ' + e.message, 'warn');
  }
}
function applyReaderLayout() { if (!rv || !rv.doc) return; const a = rv.anchor(); rv.render(); rv.els.forEach((d, i) => { const s = d.querySelector('.tx'); if (s && rv.tr[i] && lang() === 'id') { s.textContent = rv.tr[i]; d.classList.remove('pending'); } else if (s && lang() === 'id' && !rv.tr[i]) d.classList.add('pending'); }); rv.scrollToBlock(a.i, false); renderSide(); }
function readerProgress(sec, blk, frac) {
  if (!book || !rv.doc) return;
  const n = rv.doc.sections.length;
  const pct = Math.min(1, (sec + frac) / n);
  book.sec = sec; book.blk = blk; book.pct = Math.max(pct, frac >= 1 && sec === n - 1 ? 1 : pct);
  const t = rv.doc.sections[sec].title || '';
  book.posLabel = (rv.doc.isPdf ? `Hal. ${sec + 1} dari ${n}` : `${t.slice(0, 40)}${n > 1 ? ` · ${sec + 1}/${n}` : ''}`);
  $('#rdSub').textContent = book.posLabel;
  $('#rdPct').textContent = Math.round(book.pct * 100) + '%';
  $('#rdBar').style.width = book.pct * 100 + '%';
  $('#rdLeft').textContent = rv.doc.isPdf ? `hal. ${sec + 1}/${n}` : `bagian ${sec + 1}/${n}`;
  $('#rdPrev').disabled = sec === 0 && blk === 0 && !(isPaged() && rv.inner.scrollLeft > 8);
  clearTimeout(saveT); saveT = setTimeout(() => DB.put('books', book), 400);
  $$('#rdSide [data-sec]').forEach(x => x.classList.toggle('on', +x.dataset.sec === sec));
  const sp = $('#rdSide .sidepct'); if (sp) sp.textContent = bookPct(book) + '% dibaca';
}
onHide.reader = () => { if (rv) { rv.stopSpeak(); rv.clearWord(); } if (book) DB.put('books', book).then(loadBooks); };
$('#rdPrev').onclick = () => rv && rv.prev();
$('#rdNext').onclick = () => rv && rv.next();
$('#rdSpeak').onclick = () => { if (!rv) return; rv.speaking ? rv.stopSpeak() : rv.speak(); };
$('#rdMark').onclick = () => {
  const on = !rv.markMode; rv.setMarkMode(on); $('#rdMark').classList.toggle('on', on);
  if (on) toast('Ketuk paragraf yang ingin ditandai');
};
$('#rdToc').onclick = () => openToc();
$('#btnAa').onclick = () => openTextSettings(rv);
$('#webAa').onclick = () => openTextSettings(wv);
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
    <input type="range" min="14" max="28" step="1" value="${cs.rsize}" id="szRange" aria-label="Ukuran huruf">
    <div class="set-row"><span class="lbl">Jenis huruf</span><div class="opts">${o('rfont', 'serif', 'Serif')}${o('rfont', 'sans', 'Sans')}</div></div>
    <div class="set-row"><span class="lbl">Jarak baris</span><div class="opts">${o('rlh', 1.45, 'Rapat')}${o('rlh', 1.65, 'Normal')}${o('rlh', 1.9, 'Lega')}</div></div>
    <div class="set-row"><span class="lbl">Warna kertas</span><div class="opts paper-opts">
      <button data-k="paper" data-v="theme" class="${cs.paper === 'theme' ? 'on' : ''}" style="background:var(--card-solid);color:var(--text)" aria-label="Ikut tema">T</button>
      <button data-k="paper" data-v="putih" class="${cs.paper === 'putih' ? 'on' : ''}" style="background:#fff;color:#111" aria-label="Putih">A</button>
      <button data-k="paper" data-v="sepia" class="${cs.paper === 'sepia' ? 'on' : ''}" style="background:#F4ECD8;color:#3B2F20" aria-label="Sepia">A</button>
      <button data-k="paper" data-v="malam" class="${cs.paper === 'malam' ? 'on' : ''}" style="background:#121212;color:#eee" aria-label="Malam">A</button></div></div>
    <div class="set-row"><span class="lbl">Terjemahan<small>Ambil ulang terjemahan yang belum selesai</small></span><button class="btn" id="retryTr">Coba lagi</button></div>`);
  const r = sh.querySelector('#szRange');
  r.oninput = () => { Settings.set('rsize', +r.value); sh.querySelector('#szLbl').textContent = r.value + 'px'; applyReaderVars(); view && view.relayout(); };
  sh.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    const k = b.dataset.k, v = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v;
    Settings.set(k, v); sh.querySelectorAll(`[data-k="${k}"]`).forEach(x => x.classList.toggle('on', x === b));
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
  Themes.tone('tap');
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
  const sh = openSheet(`<div class="dict-head"><span class="w">${esc(info.word)}</span><span class="ph">mencari arti…</span></div><div class="dict-main" style="opacity:.6">Sebentar…</div>`, () => view && view.clearWord());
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
      await DB.put('words', w); addPoints(2); Themes.tone('tap');
      const r = btn.getBoundingClientRect(); Themes.sparkle(r.left + r.width / 2, r.top);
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
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(w); u.lang = lng; u.rate = 0.9; const v = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').startsWith(lng.slice(0, 2))); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) { toast('Baca keras tidak tersedia di perangkat ini'); }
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
function ensureWv() {
  if (wv) return;
  wv = makeView($('#webArea'), {
    paged: () => false,
    speakBtn: () => $('#webSpeak'),
    onStatus: (t, s) => statusSet('#webStatus', t, s),
    onLink: u => webLoad(u),
    onProgress: () => {}
  });
}
function webStart() {
  ensureWv(); wv.doc = null; wv.blocks = []; wv.els = []; wv.gen++;
  statusSet('#webStatus', '', 'done');
  const hist = Settings.get('webHist') || [];
  wv.inner.innerHTML = `<div class="web-start"><p style="margin:0;color:var(--ink2);font-size:14px;line-height:1.5">Ketik alamat situs berbahasa Inggris atau kata pencarian. Isi halaman akan langsung diterjemahkan ke bahasa Indonesia.</p>
    ${hist.length ? `<h3>Terakhir dibuka</h3><div class="site-list">${hist.slice(0, 6).map(h => `<button class="site" data-url="${esc(h.u)}"><b>${esc(h.t || h.u)}</b><small>${esc(host(h.u))}</small></button>`).join('')}</div>` : ''}
    <h3>Coba situs ini</h3><div class="site-list">${SITES.map(s => `<button class="site" data-url="${esc(s.u)}"><b>${esc(s.t)}</b><small>${esc(s.d)}</small></button>`).join('')}</div></div>`;
  $('#webUrl').value = '';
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
async function fetchArticle(url) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 25000);
  try {
    const r = await fetch('https://r.jina.ai/' + url, { signal: ctl.signal });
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
    const r = await fetch('https://api.allorigins.win/raw?url=' + encodeURIComponent(url), { signal: ctl.signal });
    if (!r.ok) throw new Error('Situs tidak bisa diambil');
    const a = Parsers.parseArticleHtml(await r.text(), url);
    if (!a.blocks.length) throw new Error('Halaman kosong');
    return { title: a.title || host(url), url, blocks: a.blocks };
  } finally { clearTimeout(t); }
}
async function webLoad(raw, push = true) {
  ensureWv();
  const url = normUrl(unwrapUrl(raw)); if (!url) return;
  if (cur() !== 'browser') { stack = ['home', 'browser']; render(cur()); }
  $('#webUrl').value = url.startsWith('https://html.duckduckgo.com') ? decodeURIComponent(url.split('q=')[1] || '') : url;
  $('#webUrl').blur();
  wv.stopSpeak(); wv.gen++;
  statusSet('#webStatus', 'Membuka ' + host(url) + '…', 'load');
  wv.inner.innerHTML = '';
  try {
    const art = await fetchArticle(url);
    const page = { url: art.url || url, title: art.title, blocks: art.blocks.slice(0, 1200) };
    if (push) { web.hist = web.hist.slice(0, web.idx + 1); web.hist.push(page); web.idx = web.hist.length - 1; }
    else web.hist[web.idx] = page;
    showWebPage(page);
    if (!url.startsWith('https://html.duckduckgo.com')) {
      const h = (Settings.get('webHist') || []).filter(x => x.u !== page.url); h.unshift({ u: page.url, t: page.title, at: Date.now() }); Settings.set('webHist', h.slice(0, 30));
    }
  } catch (e) {
    statusSet('#webStatus', 'Halaman tidak bisa dibuka', 'warn');
    wv.inner.innerHTML = `<div class="web-start"><div class="empty">${SVG.globe}<span>Situs ini tidak bisa dibuka di Mode Baca (${esc(e.message)}).<br>Kamu masih bisa membuka tampilan situs aslinya yang sudah diterjemahkan Google.</span>
      <button class="btn primary" id="openGt">Buka tampilan situs</button><button class="btn" id="retryWeb">Coba lagi</button></div></div>`;
    $('#openGt').onclick = () => openSiteView(url);
    $('#retryWeb').onclick = () => webLoad(url, push);
  }
  updWebBtns();
}
function showWebPage(page) {
  web.cur = page;
  const doc = Parsers.wrap([{ title: page.title, blocks: page.blocks }], { title: page.title, type: 'web' });
  $('#webUrl').value = page.url.startsWith('https://html.duckduckgo.com') ? $('#webUrl').value : page.url;
  wv.open(doc, 0, 0).then(() => {
    const h = document.createElement('div'); h.className = 'art-head'; h.textContent = host(page.url);
    const t = document.createElement('div'); t.className = 'sec-title'; t.textContent = page.title;
    wv.inner.prepend(h, t);
    Tr.one(page.title).then(x => { if (web.cur === page && lang() === 'id' && x) t.textContent = x; }).catch(() => {});
  });
}
function webGo(i) { if (i < 0 || i >= web.hist.length) return; web.idx = i; showWebPage(web.hist[i]); updWebBtns(); }
function updWebBtns() { $('#webBack').disabled = web.idx <= 0; $('#webFwd').disabled = web.idx >= web.hist.length - 1; $('#webSave').disabled = !web.cur || !wv || !wv.doc; $('#webSpeak').disabled = !wv || !wv.doc; }
function openSiteView(url) { window.open('https://translate.google.com/translate?sl=auto&tl=id&hl=id&u=' + encodeURIComponent(url), '_blank', 'noopener'); }
onShow.browser = () => { ensureWv(); setLangButtons(); applyReaderVars(); if (!web.cur && !(wv.doc)) webStart(); };
onHide.browser = () => { wv && wv.stopSpeak(); };
$('#webForm').onsubmit = e => { e.preventDefault(); const v = $('#webUrl').value; if (v.trim()) webLoad(v); };
$('#webArea').addEventListener('click', e => { const s = e.target.closest('.site[data-url]'); if (s) webLoad(s.dataset.url); });
$('#webHome').onclick = () => { stack = ['home']; render('browser'); };
$('#webReload').onclick = () => { if (web.cur) webLoad(web.cur.url, false); };
$('#webBack').onclick = () => webGo(web.idx - 1);
$('#webFwd').onclick = () => webGo(web.idx + 1);
$('#webSpeak').onclick = () => { if (!wv.doc) return; wv.speaking ? wv.stopSpeak() : wv.speak(); };
$('#webSiteView').onclick = () => { const u = web.cur ? web.cur.url : normUrl($('#webUrl').value || ''); if (!u) { toast('Ketik alamat situs dulu'); return; } openSiteView(u); };
$('#webSave').onclick = async () => {
  const p = web.cur; if (!p) return;
  if (books.find(b => b.url === p.url)) { toast('Halaman ini sudah ada di rak'); return; }
  const id = 'w' + Date.now().toString(36);
  const title = (lang() === 'id' && wv.inner.querySelector('.sec-title')) ? wv.inner.querySelector('.sec-title').textContent : p.title;
  await DB.put('files', { blocks: p.blocks }, id);
  await DB.put('books', { id, title, type: 'web', url: p.url, added: Date.now(), opened: 0, sec: 0, blk: 0, pct: 0, posLabel: host(p.url) });
  await loadBooks(); Themes.tone('tap');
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
    Themes.confetti(); Themes.tone('win');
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
    if (st.choice === 1) { w.box = Math.min(5, (w.box || 0) + 1); w.due = Date.now() + BOX_DAYS[w.box] * 864e5; st.ok++; addPoints(1); Themes.tone('tap'); }
    else { w.box = 0; w.due = Date.now() + 10 * 60e3; }
    await DB.put('words', w);
    st.i++; st.revealed = false; st.choice = null; renderCard();
  };
}
onHide.cards = () => { cardsState = null; };

/* ===================== pengaturan ===================== */
function renderSettings() {
  const s = Settings.all(); const t = Themes.current();
  const o = (k, v, l) => `<button data-k="${k}" data-v="${v}" class="${String(s[k]) === String(v) ? 'on' : ''}">${l}</button>`;
  const sw = (k) => `<button class="switch" role="switch" data-sw="${k}" aria-checked="${!!s[k]}" aria-label="${k}"></button>`;
  $('#settingsBody').innerHTML = `
    <div class="set-h">Tampilan</div><div class="set-group">
      <div class="set-row"><span class="lbl">Tema<small>${esc(t.name)} · ${esc(t.trait)}</small></span><button class="btn" id="goThemes">Ganti</button></div>
      <div class="set-row"><span class="lbl">Mode warna</span><div class="opts">${o('mode', 'auto', 'Otomatis')}${o('mode', 'light', 'Terang')}${o('mode', 'dark', 'Gelap')}</div></div>
      <div class="set-row"><span class="lbl">Kurangi gerakan<small>Matikan animasi latar dan efek</small></span>${sw('calm')}</div>
      <div class="set-row"><label for="nameIn">Nama panggilan</label><input id="nameIn" class="input" style="width:150px" value="${esc(s.name || '')}" maxlength="20" placeholder="Nama"></div>
    </div>
    <div class="set-h">Membaca</div><div class="set-group">
      <div class="set-row"><span class="lbl">Bahasa tampilan<small>Teks Inggris langsung diganti terjemahannya</small></span><div class="opts">${o('lang', 'id', 'Indonesia')}${o('lang', 'en', 'Asli')}</div></div>
      <div class="set-row"><span class="lbl">Ukuran huruf <small id="sSz">${s.rsize}px</small></span><input type="range" min="14" max="28" value="${s.rsize}" id="sRange" style="max-width:170px" aria-label="Ukuran huruf"></div>
      <div class="set-row"><span class="lbl">Jenis huruf</span><div class="opts">${o('rfont', 'serif', 'Serif')}${o('rfont', 'sans', 'Sans')}</div></div>
      <div class="set-row"><span class="lbl">Kecepatan baca keras <small id="sRate">${s.rate}×</small></span><input type="range" min="0.6" max="1.6" step="0.1" value="${s.rate}" id="rRange" style="max-width:170px" aria-label="Kecepatan baca keras"></div>
    </div>
    <div class="set-h">Suara</div><div class="set-group">
      <div class="set-row"><span class="lbl">Efek suara tema<small>Bunyi kecil saat mengetuk & menyimpan</small></span>${sw('sound')}</div>
    </div>
    <div class="set-h">Data</div><div class="set-group">
      <div class="set-row"><span class="lbl">Ekspor kosakata<small>Unduh sebagai file CSV (bisa dibuka di Excel)</small></span><button class="btn" id="sExport">Ekspor</button></div>
      <div class="set-row"><span class="lbl">Hapus cache terjemahan<small>Terjemahan akan diambil ulang saat dibuka</small></span><button class="btn" id="sClear">Hapus</button></div>
    </div>
    <p class="hint">File yang kamu buka disimpan hanya di perangkat ini. Untuk menerjemahkan, potongan teks dikirim ke layanan terjemahan Google. Situs web diambil lewat layanan pembaca r.jina.ai.</p>
    <div class="version">Jendela Baca · versi ${VERSION} (${VERSION_DATE})</div>`;
}
onShow.settings = renderSettings;
$('#settingsBody').addEventListener('click', async e => {
  const k = e.target.closest('[data-k]');
  if (k) {
    const v = k.dataset.v; Settings.set(k.dataset.k, isNaN(+v) ? v : +v);
    if (k.dataset.k === 'mode') Themes.apply(Settings.get('theme'), { force: true });
    if (k.dataset.k === 'rfont') applyReaderVars();
    if (k.dataset.k === 'lang') setLangButtons();
    renderSettings(); return;
  }
  const s = e.target.closest('[data-sw]');
  if (s) { const key = s.dataset.sw; Settings.set(key, !Settings.get(key)); if (key === 'calm') Themes.apply(Settings.get('theme'), { force: true }); renderSettings(); return; }
  if (e.target.closest('#goThemes')) { show('themes'); return; }
  if (e.target.closest('#sExport')) { $('#vocabExport').click(); return; }
  if (e.target.closest('#sClear')) {
    const ok = await confirmDlg({ title: 'Hapus cache terjemahan?', text: 'Buku tetap ada. Terjemahan akan diambil ulang dari internet saat halaman dibuka lagi.', ok: 'Hapus', danger: true });
    if (ok) { await Tr.clearCache(); toast('Cache terjemahan dihapus'); }
  }
});
$('#settingsBody').addEventListener('input', e => {
  if (e.target.id === 'sRange') { Settings.set('rsize', +e.target.value); $('#sSz').textContent = e.target.value + 'px'; applyReaderVars(); }
  if (e.target.id === 'rRange') { Settings.set('rate', +e.target.value); $('#sRate').textContent = e.target.value + '×'; }
  if (e.target.id === 'nameIn') Settings.set('name', e.target.value.trim());
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (Settings.get('mode') === 'auto') Themes.apply(Settings.get('theme'), { force: true }); });
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => Themes.apply(Settings.get('theme'), { force: true }));

/* ===================== pemilih tema ===================== */
let previewTheme = null;
const CARD_NAME = { glass: 'kaca bening', neon: 'neon menyala', wood: 'papan kayu (efek ditekan)', pastel: 'lembut & sangat bulat', ice: 'es bening', pixel: 'kotak piksel berbayang', chalk: 'garis kapur', paper: 'gaya koran', flat: 'polos & tegas' };
const SND_NAME = { bell: 'denting lonceng', chime: 'gemerincing', wood: 'ketukan kayu', chip: 'chiptune', water: 'tetes air', soft: 'nada lembut' };
const CONF_NAME = { star: 'bintang', petal: 'kelopak', leaf: 'daun', flake: 'kepingan salju', bubble: 'gelembung', pixel: 'piksel', circle: 'bulatan warna' };
function renderThemes() {
  const pts = Settings.get('points') || 0; const curT = Settings.get('theme');
  const t0 = Themes.current();
  $('#pointPill').textContent = `${pts} ${t0.pt}`;
  $('#themeHint').innerHTML = `Ketuk tema untuk mencoba dulu. Kumpulkan poin dengan menyimpan kata (+2), latihan kartu (+1) dan menyelesaikan bagian buku (+1) untuk membuka tema baru.`;
  const g = $('#themeGrid'); g.innerHTML = '';
  Themes.list.forEach(t => {
    const locked = (t.unlock || 0) > pts;
    const b = document.createElement('button'); b.className = 'tcard' + (t.id === curT ? ' cur' : ''); b.dataset.t = t.id;
    b.innerHTML = `<div class="tp"></div><b>${esc(t.name)}</b><small>${esc(t.trait)}</small>${t.id === curT ? '<span class="now">DIPAKAI</span>' : ''}${locked ? `<div class="lock">${SVG.lock}Terbuka di ${t.unlock} poin</div>` : ''}`;
    g.appendChild(b); Themes.miniPreview(b, t);
  });
}
onShow.themes = renderThemes;
$('#themeGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-t]'); if (!b) return;
  const t = Themes.byId[b.dataset.t];
  if ((t.unlock || 0) > (Settings.get('points') || 0)) { toast(`Kumpulkan ${t.unlock - (Settings.get('points') || 0)} poin lagi untuk membuka ${t.name}`); return; }
  const r = b.getBoundingClientRect();
  startPreview(t, r.left + r.width / 2, r.top + r.height / 2);
});
function startPreview(t, x, y) {
  const old = $('.preview-bar'); if (old) old.remove();
  previewTheme = { id: t.id, prev: previewTheme ? previewTheme.prev : Settings.get('theme') };
  Themes.wipeTo(t.id, x, y);
  const bar = document.createElement('div'); bar.className = 'preview-bar'; bar.setAttribute('role', 'dialog');
  bar.innerHTML = `<h3>${esc(t.name)}</h3><ul><li>Latar: ${esc(t.trait.toLowerCase())}</li><li>Gaya kartu: ${CARD_NAME[t.card]}</li><li>Huruf judul: ${esc(t.font)}</li><li>Suara: ${SND_NAME[t.snd]} · perayaan: ${CONF_NAME[t.conf]}</li><li>Nama poin: ${esc(t.pt)}</li></ul>
    <div class="acts"><button class="btn" id="pvCancel">Batal</button><button class="btn primary" id="pvUse">Pakai tema</button></div>`;
  document.body.appendChild(bar);
  $('#pvCancel').onclick = cancelPreview;
  $('#pvUse').onclick = () => {
    Settings.set('theme', t.id); previewTheme = null; bar.remove(); Themes.tone('win'); Themes.confetti(); renderThemes();
  };
  Themes.tone('tap');
}
function cancelPreview() {
  if (!previewTheme) return;
  const p = previewTheme.prev; previewTheme = null;
  const bar = $('.preview-bar'); if (bar) bar.remove();
  Themes.apply(p); renderThemes();
}
onHide.themes = () => { if (previewTheme) cancelPreview(); };

/* ===================== efek ketuk ===================== */
document.addEventListener('pointerdown', e => {
  if (e.target.closest('button,a,input,select,textarea,label,.reader-area,.sheet,.dlg,.preview-bar,.tcard,.tabbar,.bar,.reader-foot,.web-foot,summary')) return;
  Themes.sparkle(e.clientX, e.clientY);
}, { passive: true });
document.addEventListener('click', e => {
  if (e.target.closest('.big-btn,.btn.primary,.tool,.chip,.book')) Themes.tone('tap');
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
if ('speechSynthesis' in window) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => {}; }

/* ===================== mulai ===================== */
(async function init() {
  if (Settings.get('name') === undefined) Settings.set('name', 'Idon');
  Themes.apply(Settings.get('theme') || 'malam', { force: true });
  applyReaderVars(); setLangButtons();
  await loadBooks();
  render(null, false);
  // dukungan "Buka dengan" / share target sederhana lewat ?url=
  const p = new URLSearchParams(location.search);
  const u = p.get('url') || p.get('text');
  if (u && /https?:\/\//.test(u)) { const m = u.match(/https?:\/\/\S+/); if (m) webLoad(m[0]); }
})();
