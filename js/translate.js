/* Terjemahan + kamus. Memakai layanan terjemah Google (gratis, tanpa kunci), cadangan MyMemory. */
const Tr = (() => {
  const mem = new Map();
  const GT = 'https://translate.googleapis.com/translate_a/single';
  const MAX = 4500;
  const key = (t, sl, tl) => sl + '>' + tl + '|' + t;
  const BAD = /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE PAIR|USAGELIMITS/i;
  const good = v => typeof v === 'string' ? !BAD.test(v) : v !== undefined && v !== null;

  async function fetchT(url, opt, ms = 15000) {
    const c = new AbortController(); const id = setTimeout(() => c.abort(), ms);
    try { return await fetch(url, Object.assign({ signal: c.signal }, opt)); } finally { clearTimeout(id); }
  }

  async function google(text, sl, tl) {
    const body = new URLSearchParams({ q: text });
    const r = await fetchT(`${GT}?client=gtx&sl=${sl}&tl=${tl}&dt=t`, {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' }, body
    });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const d = await r.json();
    return (d[0] || []).map(s => s[0] || '').join('');
  }
  async function mymemory(text, sl, tl) {
    const r = await fetchT(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text.slice(0, 480))}&langpair=${sl === 'auto' ? 'en' : sl}|${tl}`);
    const d = await r.json();
    const t = d.responseData && d.responseData.translatedText;
    // MyMemory mengirim pesan batas harian sebagai "terjemahan": anggap gagal
    if (!t || +d.responseStatus !== 200 || BAD.test(t)) throw new Error('mm');
    return t;
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function retry(fn, n = 2) { for (let i = 0; ; i++) { try { return await fn(); } catch (e) { if (i >= n - 1) throw e; await wait(500 + i * 700); } } }
  async function one(text, sl, tl) {
    try { return await retry(() => google(text, sl, tl)); }
    catch (e) { return await mymemory(text, sl, tl); }
  }

  // Terjemahkan satu kelompok teks (sudah dipecah agar muat satu permintaan)
  // satu permintaan untuk banyak teks; urutan hasil selalu sama
  async function googleMany(texts, sl, tl) {
    const body = new URLSearchParams(); texts.forEach(t => body.append('q', t));
    const r = await fetchT(`https://translate.googleapis.com/translate_a/t?client=gtx&sl=${sl}&tl=${tl}&dt=t`, {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' }, body
    });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const d = await r.json();
    if (!Array.isArray(d) || d.length !== texts.length) throw new Error('jumlah hasil tidak cocok');
    return d.map(x => Array.isArray(x) ? x[0] : String(x));
  }
  async function batch(texts, sl, tl) {
    try { return await retry(() => googleMany(texts, sl, tl)); }
    catch (e) { if (/429/.test(e.message)) throw e; /* selain dibatasi: coba cara lama */ }
    if (texts.length === 1) return [await one(texts[0], sl, tl)];
    try {
      const joined = texts.join('\n\n');
      const out = await retry(() => google(joined, sl, tl));
      const parts = out.split(/\n\s*\n/).map(s => s.trim());
      if (parts.length === texts.length) return parts;
    } catch (e) { /* lanjut satu per satu */ }
    const res = [];
    for (const t of texts) res.push(await one(t, sl, tl));
    return res;
  }

  // Ambil dari cache dulu, sisanya diterjemahkan. onPart(index, hasil) dipanggil per teks.
  async function many(texts, onPart, sl = 'en', tl = 'id') {
    const out = new Array(texts.length);
    const need = [];
    texts.forEach((t, i) => { const m = mem.get(key(t, sl, tl)); if (m !== undefined && good(m)) { out[i] = m; onPart && onPart(i, m, true); } else need.push(i); });
    if (need.length) {
      const cached = await DB.getMany('tr', need.map(i => key(texts[i], sl, tl)));
      const still = [];
      need.forEach((i, n) => { if (cached[n] !== undefined && good(cached[n])) { out[i] = cached[n]; mem.set(key(texts[i], sl, tl), cached[n]); onPart && onPart(i, cached[n], true); } else still.push(i); });
      // kelompokkan
      const groups = []; let g = [], len = 0;
      for (const i of still) {
        const L = texts[i].length;
        if (g.length && (len + L > MAX || g.length >= 100)) { groups.push(g); g = []; len = 0; }
        g.push(i); len += L + 2;
      }
      if (g.length) groups.push(g);
      let err = null;
      const run = async (grp) => {
        const res = await batch(grp.map(i => texts[i].length > 4500 ? texts[i].slice(0, 4500) : texts[i]), sl, tl);
        const pairs = [];
        grp.forEach((i, n) => { if (!good(res[n])) { onPart && onPart(i, null, false); return; } out[i] = res[n]; mem.set(key(texts[i], sl, tl), res[n]); pairs.push([key(texts[i], sl, tl), res[n]]); onPart && onPart(i, res[n], false); });
        DB.putMany('tr', pairs);
      };
      // dua permintaan berjalan bersamaan
      let gi = 0;
      const worker = async () => { while (gi < groups.length) { const grp = groups[gi++]; try { await run(grp); } catch (e) { err = e; grp.forEach(i => onPart && onPart(i, null, false, e)); } } };
      await Promise.all([worker(), worker(), worker()]);
      if (err && out.every(x => x === undefined)) throw err;
    }
    return out;
  }

  async function lookup(word, sl, tl) {
    const k = 'dict|' + sl + '>' + tl + '|' + word.toLowerCase();
    const c = mem.get(k) || await DB.get('tr', k);
    if (c) return c;
    let d;
    try { d = await retry(async () => { const r = await fetchT(`${GT}?client=gtx&sl=${sl}&tl=${tl}&dt=t&dt=bd&dt=rm&q=${encodeURIComponent(word)}`, {}, 10000); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }, 3); }
    catch (e) { const m = await mymemory(word, sl, tl); return { main: m, ph: '', pos: [] }; }
    let main = '', ph = '';
    (d[0] || []).forEach(s => { if (s[0]) main += s[0]; if (s[3] && !ph) ph = s[3]; });
    const pos = (d[1] || []).map(p => ({ pos: p[0], terms: (p[1] || []).slice(0, 6), rev: (p[2] || []).map(x => [x[0], x[1] || []]) }));
    const res = { main: main.trim(), ph, pos };
    mem.set(k, res); DB.put('tr', res, k);
    return res;
  }

  async function clearCache() { mem.clear(); await DB.clear('tr'); }
  // mengenali bahasa asli dari beberapa contoh teks
  async function detect(texts) {
    try {
      const body = new URLSearchParams(); texts.slice(0, 8).forEach(t => body.append('q', t.slice(0, 300)));
      const r = await fetchT('https://translate.googleapis.com/translate_a/t?client=gtx&sl=auto&tl=en&dt=t', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' }, body }, 10000);
      const d = await r.json(); const cnt = {};
      (Array.isArray(d) ? d : []).forEach(x => { const l = Array.isArray(x) ? x[1] : null; if (l) cnt[l] = (cnt[l] || 0) + 1; });
      return Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || 'en';
    } catch (e) { return null; }
  }
  return { detect, many, one: (t, sl = 'en', tl = 'id') => many([t], null, sl, tl).then(r => r[0]), lookup, clearCache };
})();

const POS_ID = { noun: 'kata benda', verb: 'kata kerja', adjective: 'kata sifat', adverb: 'kata keterangan', pronoun: 'kata ganti', preposition: 'kata depan', conjunction: 'kata hubung', interjection: 'kata seru', abbreviation: 'singkatan', phrase: 'frasa', prefix: 'awalan', suffix: 'akhiran', article: 'kata sandang', particle: 'partikel' };

/* Suara: memakai TTS bawaan Android bila berjalan di APK, selain itu Web Speech */
const Say = (() => {
  const N = window.JBNative;
  let seq = 0; const waiters = {};
  window.__jbSpeakEnd = (id, ok) => { const w = waiters[id]; delete waiters[id]; w && w(ok); };
  function supported() { return !!N || 'speechSynthesis' in window; }
  // mengembalikan Promise yang selesai saat kalimat habis dibacakan (true) atau dibatalkan/gagal (false)
  function speak(text, lang = 'en-US', rate = 1) {
    if (N) { const id = 's' + (++seq); return new Promise(res => { waiters[id] = res; N.speak(id, text, lang, rate); }); }
    return new Promise(res => {
      try {
        const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = rate;
        const v = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').startsWith(lang.slice(0, 2))); if (v) u.voice = v;
        u.onend = () => res(true); u.onerror = e => res(e.error === 'interrupted' || e.error === 'canceled' ? false : true);
        speechSynthesis.speak(u);
      } catch (e) { res(false); }
    });
  }
  function stop() {
    if (N) { try { N.stopSpeak(); } catch (e) {} Object.keys(waiters).forEach(k => window.__jbSpeakEnd(k, false)); return; }
    try { speechSynthesis.cancel(); } catch (e) {}
  }
  if (!N && 'speechSynthesis' in window) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => {}; }
  return { speak, stop, supported };
})();
