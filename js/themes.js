/* Tema hidup: warna, latar bergerak, hiasan, gaya kartu, huruf, sapaan, suara, perayaan */
const Themes = (() => {
  // palet: [bg1, bg2, kartuPadat, teks, teksRedup, aksen, teksDiAksen, kertas, tinta, tinta2]
  const T = [
    { id: 'galeri', name: 'Galeri Malam', trait: 'Gelap imersif & aksen mint', greet: 'Lampu diredupkan, cerita dimulai.', pt: 'koin kata', p: 'stars', deco: 'none', card: 'glass', font: 'Space Grotesk', snd: 'chime', conf: 'star',
      d: ['#0B0B12', '#101018', '#1A1A24', '#F2F2F7', '#9A9AB0', '#7CF5C8', '#06140F', '#16161F', '#E8E8F0', '#9A9AB0'],
      l: ['#F3F4F8', '#E8EAF2', '#FFFFFF', '#14141E', '#5E6075', '#0F8F6A', '#FFFFFF', '#FFFFFF', '#14141E', '#5E6075'] },
    { id: 'malam', name: 'Malam Perpustakaan', trait: 'Bintang & rak kayu', greet: 'Lampu baca sudah menyala.', pt: 'koin kata', p: 'stars', deco: 'books', card: 'glass', font: 'Fraunces', snd: 'bell', conf: 'star',
      d: ['#141A33', '#1B1530', '#232A4A', '#EEF0F7', '#B7BDD6', '#F2B544', '#1A1530', '#171C33', '#E7E9F3', '#A3AAC8'],
      l: ['#F5EFE2', '#EADFC8', '#FFFDF8', '#2A2238', '#665C72', '#A0620F', '#FFFFFF', '#FFFBF2', '#2A2238', '#6F6578'] },
    { id: 'galaksi', name: 'Galaksi', trait: 'Bintang jatuh & planet', greet: 'Malam berbintang, saatnya menjelajah kata.', pt: 'bintang', p: 'stars', deco: 'planet', card: 'glass', font: 'Orbitron', snd: 'chime', conf: 'star',
      d: ['#0B0820', '#1D0F3D', '#211A45', '#F1ECFF', '#B9AEDD', '#B48CFF', '#14092E', '#120D2B', '#ECE6FF', '#A79CCB'],
      l: ['#EAE6FF', '#D8D0FB', '#FFFFFF', '#21183F', '#5D5385', '#6A3FD0', '#FFFFFF', '#FAF9FF', '#21183F', '#605886'] },
    { id: 'sakura', name: 'Sakura', trait: 'Kelopak jatuh & dahan', greet: 'Kelopak sakura menemani bacaanmu.', pt: 'kelopak', p: 'petals', deco: 'branch', card: 'pastel', font: 'Baloo 2', snd: 'soft', conf: 'petal',
      l: ['#FFF1F5', '#FDE3EC', '#FFFFFF', '#4A2236', '#83475F', '#C2185B', '#FFFFFF', '#FFFAFC', '#3E1F2E', '#7E5466'],
      d: ['#2A1420', '#3A1A2B', '#3F2232', '#FCE7EF', '#D7A9BC', '#F48FB1', '#2A1420', '#2B1822', '#F8E4EC', '#C8A3B2'] },
    { id: 'hutan', name: 'Hutan Kunang-kunang', trait: 'Kunang-kunang & bukit', greet: 'Hutan tenang, kunang-kunang menyala.', pt: 'daun', p: 'fireflies', deco: 'hills', card: 'wood', font: 'Lora', snd: 'wood', conf: 'leaf',
      d: ['#0F1F17', '#16301F', '#22402C', '#E8F3E5', '#A9C5A6', '#C6E06A', '#13240F', '#13241A', '#E5F0E2', '#9DB89B'],
      l: ['#EEF5E6', '#DDEBCE', '#FFFFFF', '#1F3320', '#4E6A4C', '#3C7A2E', '#FFFFFF', '#FBFDF7', '#1F3320', '#566E54'] },
    { id: 'laut', name: 'Laut Biru', trait: 'Gelembung & ikan', greet: 'Ombak tenang, ayo menyelam ke cerita.', pt: 'mutiara', p: 'bubbles', deco: 'fish', card: 'glass', font: 'Nunito', snd: 'water', conf: 'bubble',
      d: ['#06243A', '#0A3A55', '#0F3C58', '#E4F6FF', '#9FC8DC', '#4FD1C5', '#04222F', '#0A2A40', '#E0F2FB', '#93BCD0'],
      l: ['#E3F6FF', '#C6EBFA', '#FFFFFF', '#0D3550', '#3F6A85', '#0A7C9C', '#FFFFFF', '#F7FCFF', '#0D3550', '#476F87'] },
    { id: 'salju', name: 'Salju', trait: 'Salju turun & manusia salju', greet: 'Salju turun pelan, hangatkan diri dengan buku.', pt: 'kepingan', p: 'snow', deco: 'snowman', card: 'ice', font: 'Quicksand', snd: 'bell', conf: 'flake',
      l: ['#EAF3FB', '#D5E6F5', '#FFFFFF', '#1D3348', '#4D6680', '#2F6FB5', '#FFFFFF', '#FBFDFF', '#1D3348', '#536A82'],
      d: ['#0F1C2C', '#1A2C42', '#203550', '#EAF3FB', '#A7BED6', '#8EC5FF', '#0F1C2C', '#14243A', '#E6EFF8', '#9CB2C9'] },
    { id: 'cyber', name: 'Cyber', trait: 'Hujan kode & neon', greet: 'Sistem siap. Muat bacaan berikutnya.', pt: 'bit', p: 'code', deco: 'city', card: 'neon', font: 'Share Tech Mono', snd: 'chip', conf: 'pixel',
      d: ['#05070D', '#0A1222', '#0E1628', '#D9F7FF', '#8FB4C4', '#00E5FF', '#001218', '#0A0F1A', '#D3F2FA', '#86A9B8'],
      l: ['#E6FBFF', '#CDEFF7', '#FFFFFF', '#082033', '#3C5B6C', '#007C99', '#FFFFFF', '#F8FEFF', '#082033', '#44606F'] },
    { id: 'vulkanik', name: 'Vulkanik', trait: 'Bara & gunung api', greet: 'Semangat membara, lanjutkan bacaan!', pt: 'bara', p: 'embers', deco: 'volcano', card: 'glass', font: 'Oswald', snd: 'wood', conf: 'circle',
      d: ['#1A0B07', '#2E120A', '#3A1A10', '#FFEDE4', '#D6A894', '#FF7A3D', '#1A0B07', '#1F0F0A', '#FCE9DF', '#C9A08F'],
      l: ['#FFF0E8', '#FFDCCB', '#FFFFFF', '#3A1A10', '#7A4A38', '#C2410C', '#FFFFFF', '#FFFAF7', '#3A1A10', '#7A5140'] },
    { id: 'retro', name: 'Retro Piksel', trait: 'Piksel & alien 8-bit', greet: 'Player 1 siap membaca.', pt: 'koin', p: 'pixels', deco: 'alien', card: 'pixel', font: 'Press Start 2P', snd: 'chip', conf: 'pixel',
      d: ['#0E1A12', '#10241A', '#132B1C', '#C8FFB0', '#8FD18A', '#3BFF6B', '#06140A', '#0D1810', '#D2FFC0', '#8FC98A'],
      l: ['#F2F7E8', '#E1EED0', '#FFFFFF', '#14301A', '#456A48', '#1F8A3A', '#FFFFFF', '#FBFDF6', '#14301A', '#4A6B4C'] },
    { id: 'kopi', name: 'Kedai Kopi', trait: 'Uap kopi & papan kayu', greet: 'Secangkir kopi dan satu bab lagi.', pt: 'biji kopi', p: 'steam', deco: 'cup', card: 'wood', font: 'Playfair Display', snd: 'wood', conf: 'circle',
      l: ['#F6EDE3', '#E9D7C3', '#FFFAF4', '#3B2618', '#73553F', '#8B4A1F', '#FFFFFF', '#FFFBF6', '#3B2618', '#755B47'],
      d: ['#1E140E', '#2B1C13', '#3A281C', '#F6EBDF', '#C9AE97', '#E0A46A', '#1E140E', '#211710', '#F2E6D9', '#BFA48D'] },
    { id: 'koran', name: 'Koran Pagi', trait: 'Debu kertas & gaya koran', greet: 'Kabar pagi: waktunya membaca.', pt: 'tinta', p: 'dust', deco: 'quill', card: 'paper', font: 'Old Standard TT', snd: 'soft', conf: 'circle',
      l: ['#F4F1EA', '#E8E3D7', '#FFFFFF', '#1C1C1C', '#555048', '#1C1C1C', '#FFFFFF', '#FBF9F4', '#1C1C1C', '#5A554C'],
      d: ['#1B1A17', '#24221E', '#2E2B26', '#EFEBE2', '#B5AE9F', '#E8DFC9', '#1B1A17', '#1F1E1A', '#ECE7DC', '#ABA493'] },
    { id: 'kapur', name: 'Papan Kapur', trait: 'Debu kapur & garis tulisan', greet: 'Kelas dimulai, siapkan catatanmu.', pt: 'kapur', p: 'dust', deco: 'abc', card: 'chalk', font: 'Caveat', snd: 'wood', conf: 'star',
      d: ['#1F2B25', '#24342C', '#2C3D34', '#F1F5EE', '#BFCDC4', '#FFE27A', '#1F2B25', '#22302A', '#EEF3EA', '#B4C3B9'],
      l: ['#EAF0EA', '#D9E3DA', '#FFFFFF', '#1F2B25', '#4F6257', '#2E6B4B', '#FFFFFF', '#FAFCFA', '#1F2B25', '#54675C'] },
    { id: 'senja', name: 'Senja Pantai', trait: 'Matahari & kilau ombak', greet: 'Langit jingga, tenang membaca.', pt: 'kerang', p: 'sparkles', deco: 'sun', card: 'glass', font: 'Josefin Sans', snd: 'water', conf: 'circle',
      l: ['#FFE9D6', '#FFC9B0', '#FFF8F2', '#4A2418', '#80503D', '#C2410C', '#FFFFFF', '#FFFAF6', '#40201A', '#7C5446'],
      d: ['#2A1328', '#4A1F33', '#4A2436', '#FFE9DC', '#D7AFA8', '#FF9F6B', '#2A1328', '#2B1527', '#FBE4D7', '#C9A49C'] },
    { id: 'hujan', name: 'Hujan Sore', trait: 'Rintik hujan & awan', greet: 'Hujan di luar, nyaman di dalam.', pt: 'tetes', p: 'rain', deco: 'cloud', card: 'glass', font: 'Inter', snd: 'water', conf: 'bubble',
      d: ['#121A24', '#1C2633', '#233040', '#E6EDF5', '#A6B4C4', '#7FB4FF', '#0E1A2E', '#151E2A', '#E2E9F1', '#9AA9BA'],
      l: ['#E9EEF4', '#D3DCE6', '#FFFFFF', '#1B2633', '#4D5B6B', '#2F65B5', '#FFFFFF', '#FAFCFE', '#1B2633', '#536170'] },
    { id: 'gurun', name: 'Gurun', trait: 'Debu pasir & kaktus', greet: 'Petualangan kata di padang pasir.', pt: 'pasir', p: 'dust', deco: 'cactus', card: 'wood', font: 'Rubik', snd: 'wood', conf: 'star', unlock: 10,
      l: ['#FBEBD2', '#F2D3A6', '#FFF9EF', '#4A2E12', '#7E5A33', '#B45309', '#FFFFFF', '#FFFBF3', '#4A2E12', '#7A5A39'],
      d: ['#24180C', '#3A2612', '#45301A', '#FCEBD2', '#D1B38D', '#F5B04C', '#24180C', '#271B0F', '#F8E6CC', '#C6A882'] },
    { id: 'aurora', name: 'Aurora', trait: 'Cahaya utara & gunung', greet: 'Langit menari, kata-kata menunggu.', pt: 'cahaya', p: 'stars', deco: 'mountain', card: 'glass', font: 'Raleway', snd: 'chime', conf: 'star', unlock: 20, aurora: true,
      d: ['#061A24', '#0B2B33', '#12333E', '#E5FBF6', '#9FCFC5', '#5EF2C2', '#04221B', '#0B1F28', '#E0F6F1', '#94C2B8'],
      l: ['#E4F8F3', '#CDEEE6', '#FFFFFF', '#0E3A34', '#43706A', '#0F7D69', '#FFFFFF', '#F7FDFB', '#0E3A34', '#4A716B'] },
    { id: 'lentera', name: 'Festival Lentera', trait: 'Lentera terbang', greet: 'Lentera naik membawa harapan.', pt: 'lentera', p: 'lanterns', deco: 'lantern', card: 'glass', font: 'Cinzel', snd: 'bell', conf: 'circle', unlock: 30,
      d: ['#1A0F24', '#2A1430', '#33203D', '#FFF1DC', '#D8BBA2', '#FFB347', '#24120A', '#1E1226', '#FCECD5', '#CCAF96'],
      l: ['#FFF3E0', '#FFE0B8', '#FFFBF4', '#3D1F12', '#77513C', '#B4530A', '#FFFFFF', '#FFFCF7', '#3D1F12', '#775844'] },
    { id: 'taman', name: 'Taman Kupu-kupu', trait: 'Kupu-kupu & bunga', greet: 'Bunga mekar, kupu-kupu menari.', pt: 'bunga', p: 'butterflies', deco: 'flower', card: 'pastel', font: 'Fredoka', snd: 'soft', conf: 'petal', unlock: 45,
      l: ['#F3F7E4', '#E6EFCC', '#FFFFFF', '#2E3A16', '#5D6B40', '#7A3EB1', '#FFFFFF', '#FDFEF8', '#2E3A16', '#606C45'],
      d: ['#1A2010', '#243018', '#2D3A1F', '#F2F6E4', '#BCC9A3', '#D7A6FF', '#1A1024', '#1D2413', '#EEF3DF', '#B2BF99'] },
    { id: 'musik', name: 'Ruang Musik', trait: 'Not melayang & neon', greet: 'Irama tenang untuk membaca.', pt: 'nada', p: 'notes', deco: 'note', card: 'neon', font: 'Comfortaa', snd: 'chime', conf: 'star', unlock: 60,
      d: ['#120A1F', '#1E0F33', '#25153D', '#F6EAFF', '#C3AEDB', '#FF5FD2', '#200A1C', '#160D25', '#F3E6FF', '#B8A3D0'],
      l: ['#FBEFFF', '#F1DBFB', '#FFFFFF', '#2E1240', '#674C79', '#A3218A', '#FFFFFF', '#FFFAFF', '#2E1240', '#6A5079'] },
    { id: 'dongeng', name: 'Negeri Dongeng', trait: 'Kilau & istana', greet: 'Pada suatu hari… bacaanmu dimulai.', pt: 'permata', p: 'sparkles', deco: 'castle', card: 'pastel', font: 'Cormorant Garamond', snd: 'bell', conf: 'star', unlock: 80,
      l: ['#F4EEFF', '#E5DAFB', '#FFFFFF', '#2E2050', '#625685', '#7B4BD6', '#FFFFFF', '#FDFBFF', '#2E2050', '#665A86'],
      d: ['#1A1430', '#261C45', '#2E2552', '#F2EDFF', '#BDB2E0', '#C9A7FF', '#1A1430', '#1C1734', '#EEE8FF', '#B2A7D6'] },
    { id: 'jamur', name: 'Hutan Jamur', trait: 'Spora bercahaya & jamur', greet: 'Spora berkilau di hutan ajaib.', pt: 'spora', p: 'fireflies', deco: 'mushroom', card: 'wood', font: 'Patrick Hand', snd: 'wood', conf: 'leaf', unlock: 100,
      d: ['#14121F', '#1D1A2D', '#272338', '#F3EEFA', '#BFB6D3', '#FF8A7A', '#1F0E0B', '#17152A', '#EFEAF7', '#B4AAC8'],
      l: ['#F7F1EA', '#EBDDCB', '#FFFFFF', '#33241A', '#6D5847', '#B23A2E', '#FFFFFF', '#FFFCF8', '#33241A', '#6E5B4B'] },
    { id: 'antariksa', name: 'Antariksa', trait: 'Roket & bintang', greet: 'Hitung mundur: 3, 2, 1, baca!', pt: 'bahan bakar', p: 'stars', deco: 'rocket', card: 'neon', font: 'Exo 2', snd: 'chip', conf: 'star', unlock: 130,
      d: ['#070B1A', '#0E1838', '#141F42', '#E8EEFF', '#A6B3DA', '#FF6B4A', '#170805', '#0B1126', '#E3E9FB', '#9AA7CE'],
      l: ['#E9EEFF', '#D3DCFA', '#FFFFFF', '#141F42', '#4B5785', '#C2361A', '#FFFFFF', '#FAFBFF', '#141F42', '#525D88'] },
    { id: 'matcha', name: 'Teh Matcha', trait: 'Daun teh & cangkir', greet: 'Seduh teh, buka halaman baru.', pt: 'daun teh', p: 'leaves', deco: 'teacup', card: 'pastel', font: 'Zen Maru Gothic', snd: 'soft', conf: 'leaf', unlock: 160,
      l: ['#F1F5E8', '#DFE9CF', '#FFFFFF', '#263220', '#566550', '#4F7A2E', '#FFFFFF', '#FCFDF8', '#263220', '#5B6955'],
      d: ['#151C12', '#1F2A1A', '#283522', '#EEF4E7', '#B5C4AA', '#A8D37A', '#151C12', '#182015', '#EAF0E2', '#AABA9E'] },
    { id: 'paus', name: 'Paus Malam', trait: 'Paus & gelembung', greet: 'Paus bernyanyi di laut dalam.', pt: 'gelembung', p: 'bubbles', deco: 'whale', card: 'glass', font: 'Nunito', snd: 'water', conf: 'bubble', unlock: 200,
      d: ['#041526', '#08233D', '#0D2B49', '#E2F0FF', '#9DB8D6', '#6EC1FF', '#031424', '#06192D', '#DEECFC', '#92ADCB'],
      l: ['#E3EFFC', '#C9DDF5', '#FFFFFF', '#0B2A47', '#43617F', '#1D5FA8', '#FFFFFF', '#F8FBFF', '#0B2A47', '#4A6684'] },
    { id: 'kontras', name: 'Kontras Tinggi', trait: 'Paling jelas, tanpa animasi', greet: 'Tampilan paling jelas.', pt: 'poin', p: 'none', deco: 'none', card: 'flat', font: 'Inter', snd: 'soft', conf: 'circle', a11y: true,
      d: ['#000000', '#000000', '#111111', '#FFFFFF', '#E6E6E6', '#FFE600', '#000000', '#000000', '#FFFFFF', '#E0E0E0'],
      l: ['#FFFFFF', '#FFFFFF', '#FFFFFF', '#000000', '#222222', '#0033CC', '#FFFFFF', '#FFFFFF', '#000000', '#222222'] },
    { id: 'butawarna', name: 'Ramah Buta Warna', trait: 'Biru & jingga, tanpa animasi', greet: 'Warna mudah dibedakan.', pt: 'poin', p: 'none', deco: 'none', card: 'flat', font: 'Inter', snd: 'soft', conf: 'circle', a11y: true,
      l: ['#F2F5FA', '#E4EAF3', '#FFFFFF', '#132238', '#4A5870', '#0F5BB5', '#FFFFFF', '#FCFDFF', '#132238', '#4C5A71'],
      d: ['#10182A', '#172238', '#1E2B45', '#EEF3FB', '#AEBAD0', '#FFA94D', '#1A1206', '#131C30', '#EAF0F9', '#A3B0C7'] }
  ];
  const byId = Object.fromEntries(T.map(t => [t.id, t]));
  const lum = hex => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };

  /* hiasan besar (SVG sederhana, warna mengikuti aksen) */
  const DECO = {
    books: '<svg viewBox="0 0 150 190"><g fill="currentColor"><rect x="10" y="40" width="26" height="140" rx="3"/><rect x="40" y="20" width="30" height="160" rx="3" opacity=".8"/><rect x="74" y="56" width="22" height="124" rx="3" opacity=".9"/><path d="M104 180 L126 70 L148 76 L126 186 Z" opacity=".7"/></g></svg>',
    planet: '<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="58" fill="currentColor"/><ellipse cx="100" cy="104" rx="96" ry="22" fill="none" stroke="currentColor" stroke-width="7" opacity=".7"/><circle cx="80" cy="84" r="9" fill="#fff" opacity=".25"/></svg>',
    branch: '<svg viewBox="0 0 220 200"><path d="M10 195 C70 150 120 120 215 40" stroke="#8B5A4A" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M110 125 C120 100 140 90 165 88" stroke="#8B5A4A" stroke-width="5" fill="none"/><g fill="currentColor"><circle cx="70" cy="150" r="16"/><circle cx="120" cy="112" r="14"/><circle cx="165" cy="86" r="15"/><circle cx="200" cy="52" r="13"/><circle cx="150" cy="128" r="10" opacity=".7"/></g></svg>',
    hills: '<svg viewBox="0 0 260 160"><path d="M0 160 C40 70 110 60 160 120 C190 90 230 80 260 110 V160Z" fill="currentColor"/><path d="M60 160 C100 110 150 110 200 160Z" fill="currentColor" opacity=".6"/><rect x="190" y="60" width="8" height="40" fill="currentColor"/><circle cx="194" cy="52" r="20" fill="currentColor" opacity=".8"/></svg>',
    fish: '<svg viewBox="0 0 220 140"><path d="M40 70 C80 20 160 20 190 70 C160 120 80 120 40 70Z" fill="currentColor"/><path d="M40 70 L5 40 L15 70 L5 100Z" fill="currentColor" opacity=".8"/><circle cx="160" cy="62" r="7" fill="#fff" opacity=".6"/><circle cx="70" cy="120" r="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="50" cy="20" r="5" fill="none" stroke="currentColor" stroke-width="3"/></svg>',
    snowman: '<svg viewBox="0 0 160 220"><circle cx="80" cy="160" r="52" fill="currentColor"/><circle cx="80" cy="80" r="36" fill="currentColor" opacity=".9"/><rect x="56" y="26" width="48" height="18" fill="currentColor" opacity=".7"/><rect x="62" y="0" width="36" height="30" fill="currentColor" opacity=".7"/><path d="M84 84 L112 90 L84 94Z" fill="#F39C3C"/></svg>',
    city: '<svg viewBox="0 0 260 200"><g fill="currentColor"><rect x="0" y="90" width="40" height="110"/><rect x="46" y="40" width="34" height="160" opacity=".8"/><rect x="86" y="110" width="40" height="90"/><rect x="132" y="20" width="30" height="180" opacity=".7"/><rect x="168" y="70" width="44" height="130"/><rect x="218" y="120" width="42" height="80" opacity=".8"/></g><g fill="#000" opacity=".35"><rect x="52" y="60" width="6" height="6"/><rect x="66" y="80" width="6" height="6"/><rect x="140" y="50" width="6" height="6"/><rect x="178" y="90" width="6" height="6"/></g></svg>',
    volcano: '<svg viewBox="0 0 240 180"><path d="M0 180 L90 50 L150 50 L240 180Z" fill="currentColor"/><path d="M90 50 C100 70 140 70 150 50Z" fill="#FFB347"/><path d="M112 50 C100 20 130 15 120 0" stroke="#FFB347" stroke-width="5" fill="none" opacity=".7"/></svg>',
    alien: '<svg viewBox="0 0 88 64"><g fill="currentColor"><rect x="16" y="0" width="8" height="8"/><rect x="64" y="0" width="8" height="8"/><rect x="24" y="8" width="40" height="8"/><rect x="16" y="16" width="56" height="8"/><rect x="8" y="24" width="16" height="8"/><rect x="32" y="24" width="24" height="8"/><rect x="64" y="24" width="16" height="8"/><rect x="0" y="32" width="88" height="8"/><rect x="0" y="40" width="8" height="16"/><rect x="16" y="40" width="56" height="8"/><rect x="80" y="40" width="8" height="16"/><rect x="24" y="56" width="16" height="8"/><rect x="48" y="56" width="16" height="8"/></g></svg>',
    cup: '<svg viewBox="0 0 200 180"><path d="M30 70 H150 V120 C150 150 120 170 90 170 C60 170 30 150 30 120Z" fill="currentColor"/><path d="M150 85 C185 85 185 130 150 130" stroke="currentColor" stroke-width="10" fill="none"/><path d="M70 55 C60 35 85 30 75 10 M100 55 C90 35 115 30 105 10" stroke="currentColor" stroke-width="5" fill="none" opacity=".6"/></svg>',
    quill: '<svg viewBox="0 0 160 220"><path d="M140 10 C60 40 30 120 30 200 C70 140 120 90 140 10Z" fill="currentColor"/><path d="M30 200 L10 215" stroke="currentColor" stroke-width="5"/><rect x="40" y="200" width="110" height="10" fill="currentColor" opacity=".5"/></svg>',
    abc: '<svg viewBox="0 0 240 120"><text x="0" y="90" font-size="96" font-family="Caveat,cursive" fill="currentColor">a b c</text></svg>',
    sun: '<svg viewBox="0 0 240 170"><circle cx="120" cy="100" r="60" fill="currentColor"/><g fill="none" stroke="#fff" stroke-width="7" opacity=".55"><path d="M0 120 C40 105 80 135 120 120 S200 105 240 120"/><path d="M0 145 C40 130 80 160 120 145 S200 130 240 145"/></g></svg>',
    cloud: '<svg viewBox="0 0 240 160"><path d="M50 110 C20 110 15 70 45 65 C45 30 95 20 110 50 C125 25 175 30 175 70 C215 65 220 110 190 110Z" fill="currentColor"/><g stroke="currentColor" stroke-width="4" opacity=".6"><path d="M70 125 L62 150"/><path d="M110 125 L102 150"/><path d="M150 125 L142 150"/></g></svg>',
    cactus: '<svg viewBox="0 0 160 220"><rect x="62" y="20" width="36" height="200" rx="18" fill="currentColor"/><path d="M62 120 H35 V70" stroke="currentColor" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M98 100 H125 V55" stroke="currentColor" stroke-width="22" fill="none" stroke-linecap="round"/></svg>',
    mountain: '<svg viewBox="0 0 260 170"><path d="M0 170 L80 50 L130 110 L180 30 L260 170Z" fill="currentColor"/><path d="M180 30 L160 64 L180 56 L196 66Z" fill="#fff" opacity=".6"/><path d="M0 40 C60 0 120 60 180 10 S250 30 260 20" stroke="#5EF2C2" stroke-width="10" fill="none" opacity=".35"/></svg>',
    lantern: '<svg viewBox="0 0 120 200"><path d="M60 0 V30" stroke="currentColor" stroke-width="4"/><rect x="38" y="30" width="44" height="12" rx="3" fill="currentColor"/><ellipse cx="60" cy="100" rx="52" ry="60" fill="currentColor"/><rect x="38" y="158" width="44" height="12" rx="3" fill="currentColor"/><path d="M60 170 V200" stroke="currentColor" stroke-width="4"/><ellipse cx="60" cy="100" rx="22" ry="60" fill="#fff" opacity=".2"/></svg>',
    flower: '<svg viewBox="0 0 200 220"><path d="M100 220 V110" stroke="#5E8C3A" stroke-width="8"/><path d="M100 170 C70 160 60 140 60 130 C80 130 95 145 100 165" fill="#5E8C3A"/><g fill="currentColor"><circle cx="100" cy="60" r="28"/><circle cx="60" cy="90" r="28"/><circle cx="140" cy="90" r="28"/><circle cx="75" cy="130" r="26"/><circle cx="125" cy="130" r="26"/></g><circle cx="100" cy="100" r="20" fill="#FFD54F"/></svg>',
    note: '<svg viewBox="0 0 160 200"><path d="M60 160 V30 L140 10 V140" stroke="currentColor" stroke-width="10" fill="none"/><ellipse cx="40" cy="162" rx="28" ry="20" fill="currentColor"/><ellipse cx="120" cy="142" rx="28" ry="20" fill="currentColor"/></svg>',
    castle: '<svg viewBox="0 0 240 200"><g fill="currentColor"><rect x="30" y="80" width="180" height="120"/><rect x="10" y="50" width="40" height="150"/><rect x="190" y="50" width="40" height="150"/><path d="M10 50 L30 10 L50 50Z"/><path d="M190 50 L210 10 L230 50Z"/><rect x="95" y="40" width="50" height="60"/><path d="M95 40 L120 0 L145 40Z"/></g><path d="M100 200 V150 C100 130 140 130 140 150 V200Z" fill="#000" opacity=".3"/></svg>',
    mushroom: '<svg viewBox="0 0 200 200"><path d="M80 200 C80 160 75 130 85 110 H115 C125 130 120 160 120 200Z" fill="#F3E3D3"/><path d="M10 115 C10 40 190 40 190 115Z" fill="currentColor"/><g fill="#fff" opacity=".8"><circle cx="60" cy="80" r="10"/><circle cx="110" cy="65" r="12"/><circle cx="150" cy="90" r="8"/></g></svg>',
    rocket: '<svg viewBox="0 0 140 220"><path d="M70 0 C110 40 110 120 95 160 H45 C30 120 30 40 70 0Z" fill="currentColor"/><circle cx="70" cy="70" r="16" fill="#fff" opacity=".7"/><path d="M45 130 L15 170 L45 160Z M95 130 L125 170 L95 160Z" fill="currentColor" opacity=".8"/><path d="M50 165 C55 195 70 215 70 215 C70 215 85 195 90 165Z" fill="#FFB347"/></svg>',
    teacup: '<svg viewBox="0 0 220 160"><ellipse cx="100" cy="150" rx="90" ry="10" fill="currentColor" opacity=".5"/><path d="M30 60 H170 C170 120 140 140 100 140 C60 140 30 120 30 60Z" fill="currentColor"/><path d="M168 75 C205 75 205 115 160 115" stroke="currentColor" stroke-width="9" fill="none"/><path d="M80 45 C95 30 70 20 90 5" stroke="currentColor" stroke-width="5" fill="none" opacity=".5"/></svg>',
    whale: '<svg viewBox="0 0 260 160"><path d="M20 90 C20 40 120 30 190 60 C220 72 235 60 250 40 C252 70 240 90 215 95 C190 140 60 150 20 90Z" fill="currentColor"/><circle cx="60" cy="80" r="6" fill="#fff" opacity=".7"/><path d="M70 30 C70 10 60 5 55 0 M70 30 C70 10 80 5 85 0" stroke="currentColor" stroke-width="4" fill="none" opacity=".6"/></svg>',
    none: ''
  };

  let curId = null, previewing = null;
  let audio = null;

  function palette(t, mode) {
    const dark = mode === 'dark' || (mode === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    const p = dark ? t.d : t.l;
    const isDark = lum(p[0]) < 0.25;
    return { bg1: p[0], bg2: p[1], cs: p[2], text: p[3], muted: p[4], accent: p[5], on: p[6], paper: p[7], ink: p[8], ink2: p[9], isDark,
      card: isDark ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.72)', line: isDark ? 'rgba(255,255,255,.14)' : 'rgba(20,20,40,.12)' };
  }
  function fontHref(f) { return f === 'Inter' ? '' : `https://fonts.googleapis.com/css2?family=${f.replace(/ /g, '+')}:wght@400;700&display=swap`; }

  function calm() { return Settings.get('calm') || matchMedia('(prefers-reduced-motion: reduce)').matches; }

  function apply(id, opts = {}) {
    const t = byId[id] || byId.malam;
    const pal = palette(t, Settings.get('mode'));
    const r = document.documentElement.style;
    r.setProperty('--bg1', pal.bg1); r.setProperty('--bg2', pal.bg2); r.setProperty('--card', pal.card); r.setProperty('--card-solid', pal.cs);
    r.setProperty('--text', pal.text); r.setProperty('--muted', pal.muted); r.setProperty('--accent', pal.accent); r.setProperty('--on', pal.on);
    r.setProperty('--line', pal.line);
    applyPaper(pal);
    r.setProperty('--hfont', `'${t.font}', ${t.font === 'Press Start 2P' || t.font === 'Share Tech Mono' ? 'monospace' : 'Georgia, serif'}`);
    document.getElementById('fontTheme').href = fontHref(t.font);
    document.body.dataset.card = t.card;
    document.body.dataset.theme = t.id;
    document.querySelector('meta[name=theme-color]').content = pal.bg1;
    try { window.JBNative && JBNative.setBarColor(pal.bg1, pal.isDark); } catch (e) {}
    document.body.classList.toggle('calm', calm());
    if (curId !== t.id || opts.force) buildBg(t, pal);
    curId = t.id;
    return t;
  }
  function applyPaper(pal) {
    const r = document.documentElement.style;
    const paper = Settings.get('paper');
    const P = { putih: ['#FFFFFF', '#1D1D1F', '#5F6066'], krem: ['#FBF5E9', '#2B2620', '#6F665A'], sepia: ['#F1E4C9', '#3B2F20', '#6E5F4A'], abu: ['#3A3D44', '#E2E2E2', '#A9ABB0'], malam: ['#000000', '#B9B9B9', '#7A7A7A'] };
    const x = P[paper] || [pal.paper, pal.ink, pal.ink2];
    r.setProperty('--paper', x[0]); r.setProperty('--ink', x[1]); r.setProperty('--ink2', x[2]);
    r.setProperty('--mark', lum(x[0]) < .3 ? 'rgba(255,214,102,.30)' : 'rgba(255,200,40,.38)');
  }

  const rnd = (a, b) => a + Math.random() * (b - a);
  function particle(type, pal, i, n) {
    const e = document.createElement('i'); e.className = 'pt';
    const s = e.style;
    const W = 100;
    s.setProperty('--x', rnd(0, W) + 'vw'); s.setProperty('--y', rnd(0, 92) + 'vh');
    s.setProperty('--dx', rnd(-12, 12) + 'vw'); s.setProperty('--r', rnd(-360, 360) + 'deg'); s.setProperty('--o', rnd(.4, .9).toFixed(2));
    const dur = (a, b) => s.animation = `${a} ${rnd(b[0], b[1]).toFixed(1)}s ${rnd(-20, 0).toFixed(1)}s linear infinite`;
    const acc = pal.accent;
    switch (type) {
      case 'stars': {
        if (i < 2) { s.width = '90px'; s.height = '2px'; s.background = `linear-gradient(90deg,transparent,${pal.isDark ? '#fff' : acc})`; s.setProperty('--y', rnd(5, 40) + 'vh'); s.setProperty('--x', rnd(40, 100) + 'vw'); s.animation = `ptShoot ${rnd(7, 12)}s ${rnd(-8, 0)}s linear infinite`; break; }
        const z = rnd(1.5, 3.5); s.width = s.height = z + 'px'; s.borderRadius = '50%'; s.background = pal.isDark ? '#FFF4D0' : acc; dur('ptTwinkle', [2.5, 6]); s.animationTimingFunction = 'ease-in-out'; break;
      }
      case 'sparkles': { const z = rnd(6, 12); s.width = s.height = z + 'px'; s.background = acc; s.clipPath = 'polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)'; dur('ptTwinkle', [2, 5]); break; }
      case 'petals': { const z = rnd(8, 14); s.width = z + 'px'; s.height = z * .65 + 'px'; s.background = i % 3 ? '#F7A8C4' : '#FBD0DE'; s.borderRadius = '0 100% 0 100%'; s.opacity = .85; dur('ptFall', [9, 16]); break; }
      case 'leaves': { const z = rnd(9, 15); s.width = z + 'px'; s.height = z * .55 + 'px'; s.background = i % 2 ? acc : '#9CC66B'; s.borderRadius = '0 100% 0 100%'; s.opacity = .8; dur('ptFall', [10, 18]); break; }
      case 'butterflies': { const z = rnd(10, 16); s.width = z + 'px'; s.height = z * .7 + 'px'; s.background = `radial-gradient(circle at 25% 50%,${['#C792EA', '#FFB74D', '#4FC3F7', '#F48FB1'][i % 4]} 48%,transparent 50%),radial-gradient(circle at 75% 50%,${['#C792EA', '#FFB74D', '#4FC3F7', '#F48FB1'][i % 4]} 48%,transparent 50%)`; dur('ptDrift', [6, 11]); s.animationTimingFunction = 'ease-in-out'; break; }
      case 'fireflies': { const z = rnd(3, 5); s.width = s.height = z + 'px'; s.borderRadius = '50%'; s.background = acc; s.boxShadow = `0 0 10px 3px ${acc}`; dur('ptDrift', [6, 12]); s.animationTimingFunction = 'ease-in-out'; break; }
      case 'bubbles': { const z = rnd(6, 18); s.width = s.height = z + 'px'; s.borderRadius = '50%'; s.border = `1.5px solid ${pal.isDark ? 'rgba(255,255,255,.55)' : acc}`; dur('ptRise', [9, 18]); break; }
      case 'snow': { const z = rnd(3, 7); s.width = s.height = z + 'px'; s.borderRadius = '50%'; s.background = pal.isDark ? '#fff' : '#9EC3E6'; s.setProperty('--dx', rnd(-6, 6) + 'vw'); dur('ptFall', [10, 20]); break; }
      case 'rain': { s.width = '1.5px'; s.height = rnd(14, 26) + 'px'; s.background = pal.isDark ? 'rgba(170,200,255,.5)' : 'rgba(60,100,170,.35)'; s.setProperty('--dx', '-2vw'); s.setProperty('--r', '0deg'); dur('ptFall', [1.2, 2.4]); break; }
      case 'code': { e.textContent = Math.random() > .5 ? '1' : '0'; s.font = `${Math.round(rnd(11, 16))}px 'Share Tech Mono',monospace`; s.color = acc; s.setProperty('--dx', '0vw'); s.setProperty('--r', '0deg'); s.opacity = rnd(.3, .8); dur('ptFall', [5, 11]); break; }
      case 'embers': { const z = rnd(3, 6); s.width = s.height = z + 'px'; s.borderRadius = '50%'; s.background = i % 2 ? '#FF7A3D' : '#FFC14D'; s.boxShadow = '0 0 8px #FF7A3D'; dur('ptRise', [6, 12]); break; }
      case 'lanterns': { const z = rnd(10, 18); s.width = z + 'px'; s.height = z * 1.3 + 'px'; s.borderRadius = '40%'; s.background = `linear-gradient(${acc},#FF7043)`; s.boxShadow = `0 0 14px ${acc}`; s.setProperty('--dx', rnd(-5, 5) + 'vw'); dur('ptRise', [14, 26]); break; }
      case 'pixels': { const z = [4, 6, 8][i % 3]; s.width = s.height = z + 'px'; s.background = i % 4 ? acc : '#FFD23B'; dur('ptTwinkle', [1.5, 4]); s.animationTimingFunction = 'steps(3)'; break; }
      case 'dust': { const z = rnd(2, 4); s.width = s.height = z + 'px'; s.borderRadius = '50%'; s.background = pal.text; s.opacity = .25; dur('ptDrift', [8, 16]); s.animationTimingFunction = 'ease-in-out'; break; }
      case 'steam': { const z = rnd(20, 44); s.width = s.height = z + 'px'; s.borderRadius = '50%'; s.background = pal.isDark ? 'rgba(255,240,220,.10)' : 'rgba(120,80,50,.08)'; s.filter = 'blur(6px)'; s.setProperty('--o', '.9'); dur('ptRise', [12, 20]); break; }
      case 'notes': { e.textContent = ['♪', '♫', '♩', '♬'][i % 4]; s.font = `${Math.round(rnd(14, 24))}px serif`; s.color = acc; dur('ptRise', [9, 16]); break; }
    }
    return e;
  }
  function buildBg(t, pal) {
    const box = document.getElementById('particles'); box.innerHTML = '';
    const deco = document.getElementById('deco'); deco.innerHTML = DECO[t.deco] || ''; deco.style.color = pal.accent;
    if (t.aurora) { const a = document.createElement('i'); a.className = 'pt'; Object.assign(a.style, { left: '-20vw', top: '-10vh', width: '140vw', height: '50vh', background: 'radial-gradient(ellipse at 30% 60%,rgba(94,242,194,.22),transparent 60%),radial-gradient(ellipse at 70% 40%,rgba(140,120,255,.18),transparent 60%)', filter: 'blur(10px)', animation: 'ptDrift 14s ease-in-out infinite', '--x': '0', '--y': '0', '--dx': '6vw' }); a.style.setProperty('--x', '0px'); a.style.setProperty('--y', '0px'); a.style.setProperty('--dx', '6vw'); box.appendChild(a); }
    if (t.p === 'none' || calm()) return;
    const n = t.p === 'rain' ? 42 : t.p === 'code' ? 34 : t.p === 'steam' ? 14 : 26;
    const fr = document.createDocumentFragment();
    for (let i = 0; i < n; i++) fr.appendChild(particle(t.p, pal, i, n));
    box.appendChild(fr);
  }
  // pratinjau kecil di kartu tema
  function miniPreview(el, t) {
    const pal = palette(t, Settings.get('mode'));
    el.style.background = `linear-gradient(160deg,${pal.bg1},${pal.bg2})`;
    el.style.color = pal.text;
    el.querySelector('.tp').innerHTML = `<div style="position:absolute;right:-6px;bottom:-6px;width:70px;color:${pal.accent};opacity:.45">${DECO[t.deco] || ''}</div>`;
    if (t.p !== 'none' && !calm()) {
      const tp = el.querySelector('.tp');
      for (let i = 0; i < 7; i++) {
        const p = particle(t.p, pal, i + 2, 7);
        p.style.setProperty('--x', rnd(0, 140) + 'px'); p.style.setProperty('--y', rnd(0, 110) + 'px'); p.style.setProperty('--dx', rnd(-20, 20) + 'px');
        p.style.animationName = ({ ptFall: 'tpFall', ptRise: 'tpRise' })[p.style.animationName] || p.style.animationName;
        tp.appendChild(p);
      }
    }
    const b = el.querySelector('b'); b.style.fontFamily = `'${t.font}',Inter,sans-serif`; b.style.color = pal.text;
    if (t.font === 'Press Start 2P') b.style.fontSize = '10px';
    const sm = el.querySelector('small'); sm.style.color = pal.muted;
  }

  /* efek: percikan, konfeti, transisi */
  function shapeEl(kind, color) {
    const e = document.createElement('i'); const s = e.style;
    s.position = 'absolute';
    const z = rnd(6, 12);
    s.width = s.height = z + 'px'; s.background = color;
    if (kind === 'star') s.clipPath = 'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)';
    else if (kind === 'petal') { s.borderRadius = '0 100% 0 100%'; s.height = z * .65 + 'px'; }
    else if (kind === 'leaf') { s.borderRadius = '0 100% 0 100%'; s.height = z * .55 + 'px'; }
    else if (kind === 'flake') { s.clipPath = 'polygon(50% 0,58% 40%,100% 50%,58% 60%,50% 100%,42% 60%,0 50%,42% 40%)'; }
    else if (kind === 'bubble') { s.background = 'transparent'; s.border = `2px solid ${color}`; s.borderRadius = '50%'; }
    else if (kind === 'pixel') { /* kotak */ }
    else s.borderRadius = '50%';
    return e;
  }
  function colors() { const t = byId[curId] || byId.malam; const p = palette(t, Settings.get('mode')); return [p.accent, p.text, '#FFD166', '#7FB4FF', '#F48FB1']; }
  function sparkle(x, y) {
    if (calm()) return;
    const t = byId[curId]; if (!t || t.a11y) return;
    const fx = document.getElementById('fx'); const cs = colors();
    for (let i = 0; i < 9; i++) {
      const e = shapeEl(t.conf, cs[i % 3]);
      const a = (i / 9) * Math.PI * 2, d = rnd(30, 70);
      e.style.left = x + 'px'; e.style.top = y + 'px';
      e.style.setProperty('--dx', Math.cos(a) * d + 'px'); e.style.setProperty('--dy', Math.sin(a) * d + 'px'); e.style.setProperty('--r', rnd(-180, 180) + 'deg');
      e.style.animation = 'spark .7s ease-out forwards';
      fx.appendChild(e); setTimeout(() => e.remove(), 750);
    }
  }
  function confetti() {
    if (calm()) return;
    const t = byId[curId] || byId.malam;
    const fx = document.getElementById('fx'); const cs = colors();
    for (let i = 0; i < 56; i++) {
      const e = shapeEl(t.conf, cs[i % cs.length]);
      e.style.setProperty('--x', rnd(0, 100) + 'vw'); e.style.setProperty('--dx', rnd(-15, 15) + 'vw'); e.style.setProperty('--r', rnd(-720, 720) + 'deg');
      e.style.animation = `conf ${rnd(1.8, 3.2)}s ${rnd(0, .6)}s ease-in forwards`; e.style.top = '0'; e.style.left = '0';
      fx.appendChild(e); setTimeout(() => e.remove(), 4200);
    }
  }
  function wipeTo(id, x, y, done) {
    const t = byId[id];
    if (calm() || !t) { apply(id); done && done(); return; }
    const pal = palette(t, Settings.get('mode'));
    const w = document.createElement('div'); w.className = 'wipe';
    const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 2;
    Object.assign(w.style, { left: x + 'px', top: y + 'px', width: R + 'px', height: R + 'px', background: `linear-gradient(${pal.bg1},${pal.bg2})` });
    document.body.appendChild(w);
    requestAnimationFrame(() => { w.style.transform = 'translate(-50%,-50%) scale(1)'; });
    setTimeout(() => { apply(id); w.style.opacity = '0'; done && done(); }, 430);
    setTimeout(() => w.remove(), 800);
  }

  /* suara per tema (dibuat langsung, tanpa file) */
  function tone(kind) {
    if (!Settings.get('sound')) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const t = byId[curId] || byId.malam; const pack = t.snd; const now = audio.currentTime;
      const play = (f, at, len, type = 'sine', vol = .06, f2) => {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = type; o.frequency.setValueAtTime(f, now + at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, now + at + len);
        g.gain.setValueAtTime(0.0001, now + at); g.gain.exponentialRampToValueAtTime(vol, now + at + .01); g.gain.exponentialRampToValueAtTime(0.0001, now + at + len);
        o.connect(g).connect(audio.destination); o.start(now + at); o.stop(now + at + len + .02);
      };
      const P = {
        bell: { tap: () => play(1320, 0, .25, 'sine', .04), win: () => [880, 1108, 1320, 1760].forEach((f, i) => play(f, i * .09, .5, 'sine', .05)) },
        chime: { tap: () => { play(990, 0, .2, 'sine', .035); play(1480, .02, .2, 'sine', .02); }, win: () => [660, 990, 1320, 1980].forEach((f, i) => play(f, i * .08, .45, 'triangle', .04)) },
        wood: { tap: () => play(240, 0, .07, 'triangle', .09, 180), win: () => [330, 392, 494, 659].forEach((f, i) => play(f, i * .1, .14, 'triangle', .08)) },
        chip: { tap: () => play(660, 0, .05, 'square', .025), win: () => [523, 659, 784, 1046].forEach((f, i) => play(f, i * .08, .09, 'square', .03)) },
        water: { tap: () => play(420, 0, .12, 'sine', .05, 900), win: () => [400, 600, 800, 1000].forEach((f, i) => play(f, i * .09, .2, 'sine', .05, f * 1.6)) },
        soft: { tap: () => play(520, 0, .12, 'sine', .035), win: () => [523, 659, 784].forEach((f, i) => play(f, i * .12, .4, 'sine', .04)) }
      };
      (P[pack] || P.soft)[kind === 'win' ? 'win' : 'tap']();
    } catch (e) {}
  }

  function greeting(name) {
    const h = new Date().getHours();
    const w = h < 4 ? 'malam' : h < 10 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam';
    const t = byId[curId] || byId.malam;
    return `Selamat ${w}${name ? ', ' + name : ''}. ${t.greet}`;
  }
  return { list: T, byId, apply, applyPaper: () => applyPaper(palette(byId[curId] || byId.malam, Settings.get('mode'))), miniPreview, sparkle, confetti, wipeTo, tone, greeting, current: () => byId[curId] || byId.malam, calm };
})();
