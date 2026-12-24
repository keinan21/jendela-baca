/* Tema Jendela Baca: empat pilihan tenang untuk meja baca. */
const Themes = (() => {
  // Palet: latar, latar2, kartu padat, teks, teks redup, aksen, teks di aksen, garis, kertas, tinta, tinta2, info, bagus, bahaya
  const T = [
    {
      id: 'terang', name: 'Terang', desc: 'Kertas hangat, tinta gelap. Paling nyaman di siang hari.',
      bg1: '#F6F3EC', bg2: '#EFEAE0', card: '#FFFDF8', cardSolid: '#FFFDF8', text: '#1E1B16', muted: '#6F685C',
      accent: '#2F5D50', on: '#FFFFFF', line: '#E2DCD0', paper: '#FFFDF8', ink: '#1E1B16', ink2: '#6F685C',
      info: '#2C5C8A', good: '#2F6B4B', danger: '#A3271F'
    },
    {
      id: 'gelap', name: 'Gelap', desc: 'Hitam lembut dengan aksen mint. Untuk malam hari.',
      bg1: '#131411', bg2: '#191B17', card: 'rgba(31,33,28,.86)', cardSolid: '#1F211C', text: '#EEEBE3', muted: '#A09C90',
      accent: '#9BC7B3', on: '#0F201A', line: '#2D3029', paper: '#191B17', ink: '#EEEBE3', ink2: '#A09C90',
      info: '#8FB4E6', good: '#8FD9A8', danger: '#FF8A80'
    },
    {
      id: 'sepia', name: 'Sepia', desc: 'Kertas tua yang lembut untuk membaca lama.',
      bg1: '#EFE4CF', bg2: '#E7D9BF', card: 'rgba(249,241,225,.86)', cardSolid: '#F9F1E1', text: '#3B2D1D', muted: '#6E5C47',
      accent: '#96551F', on: '#FFF8EC', line: '#D6C4A5', paper: '#F9F1E1', ink: '#3B2D1D', ink2: '#6E5C47',
      info: '#3F5876', good: '#3E6B3A', danger: '#9C2B1B'
    },
    {
      id: 'kontras', name: 'Kontras Tinggi', desc: 'Tinta hitam di kertas putih, tanpa transparansi.',
      bg1: '#FFFFFF', bg2: '#FFFFFF', card: '#FFFFFF', cardSolid: '#FFFFFF', text: '#000000', muted: '#222222',
      accent: '#0033B3', on: '#FFFFFF', line: '#000000', paper: '#FFFFFF', ink: '#000000', ink2: '#222222',
      info: '#0033B3', good: '#006400', danger: '#B00020'
    }
  ];
  const byId = Object.fromEntries(T.map(t => [t.id, t]));
  T.forEach(t => { t.pt = 'poin'; });
  const lum = hex => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const PAPER = { putih: ['#FFFFFF', '#1D1D1F', '#5F6066'], krem: ['#FBF5E9', '#2B2620', '#6F665A'], sepia: ['#F1E4C9', '#3B2F20', '#6E5F4A'], abu: ['#3A3D44', '#E2E2E2', '#A9ABB0'], malam: ['#000000', '#B9B9B9', '#7A7A7A'] };
  let curId = null;

  function apply(id, opts = {}) {
    const t = byId[id] || byId.terang;
    const r = document.documentElement.style;
    const set = (k, v) => r.setProperty(k, v);
    set('--bg1', t.bg1); set('--bg2', t.bg2); set('--card', t.card); set('--card-solid', t.cardSolid);
    set('--text', t.text); set('--muted', t.muted); set('--accent', t.accent); set('--on', t.on);
    set('--line', t.line); set('--info', t.info); set('--good', t.good); set('--danger', t.danger);
    set('--ufont', "Inter, system-ui, -apple-system, sans-serif");
    set('--hfont', "'Literata', Georgia, serif");
    curId = t.id;
    applyPaper(t);
    document.body.dataset.theme = t.id;
    const meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.content = t.bg1;
    try { window.JBNative && JBNative.setBarColor(t.bg1, lum(t.bg1) < .3); } catch (e) {}
    return t;
  }
  function applyPaper(pal) {
    const t = pal && pal.paper ? pal : (byId[curId] || byId.terang);
    const paper = Settings.get('paper');
    const x = PAPER[paper] || [t.paper, t.ink, t.ink2];
    const r = document.documentElement.style;
    r.setProperty('--paper', x[0]); r.setProperty('--ink', x[1]); r.setProperty('--ink2', x[2]);
    r.setProperty('--mark', lum(x[0]) < .3 ? 'rgba(255,214,102,.30)' : 'rgba(255,200,40,.38)');
  }
  const current = () => byId[curId] || byId.terang;
  function miniPreview(el, t) {
    el.style.setProperty('--tb', t.bg1);
    el.style.setProperty('--tc', t.cardSolid);
    el.style.setProperty('--tt', t.text);
    el.style.setProperty('--ta', t.accent);
    el.style.setProperty('--tl', t.line);
  }
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Efek dekoratif lama: dipertahankan sebagai no-op agar pemanggil lama tetap aman.
  function sparkle() {}
  function confetti() {}
  function tone() {}
  function wipeTo(id, x, y, done) { apply(id, { force: true }); if (done) done(); }
  function greeting() {
    const h = new Date().getHours();
    const w = h < 4 ? 'malam' : h < 10 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam';
    return `Selamat ${w}.`;
  }
  return { list: T, byId, apply, applyPaper, current, miniPreview, sparkle, confetti, tone, wipeTo, calm, greeting };
})();
