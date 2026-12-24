/* Penyimpanan lokal: IndexedDB + localStorage untuk pengaturan */
const DB = (() => {
  let dbp = null;
  function open() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open('jendela-baca', 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains('books')) d.createObjectStore('books', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('files')) d.createObjectStore('files');
        if (!d.objectStoreNames.contains('tr')) d.createObjectStore('tr');
        if (!d.objectStoreNames.contains('words')) d.createObjectStore('words', { keyPath: 'w' });
        if (!d.objectStoreNames.contains('hl')) d.createObjectStore('hl', { keyPath: 'id' });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function tx(store, mode, fn) {
    const d = await open();
    return new Promise((res, rej) => {
      const t = d.transaction(store, mode);
      const s = t.objectStore(store);
      let out;
      const req = fn(s);
      if (req && 'onsuccess' in req) req.onsuccess = () => { out = req.result; };
      t.oncomplete = () => res(out);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error);
    });
  }
  return {
    get: (s, k) => tx(s, 'readonly', st => st.get(k)),
    put: (s, v, k) => tx(s, 'readwrite', st => k === undefined ? st.put(v) : st.put(v, k)),
    del: (s, k) => tx(s, 'readwrite', st => st.delete(k)),
    all: (s) => tx(s, 'readonly', st => st.getAll()),
    clear: (s) => tx(s, 'readwrite', st => st.clear()),
    count: (s) => tx(s, 'readonly', st => st.count()),
    async getMany(s, keys) {
      const d = await open();
      return new Promise((res) => {
        const t = d.transaction(s, 'readonly'); const st = t.objectStore(s); const out = new Array(keys.length);
        keys.forEach((k, i) => { const r = st.get(k); r.onsuccess = () => { out[i] = r.result; }; });
        t.oncomplete = () => res(out); t.onerror = () => res(out);
      });
    },
    async putMany(s, pairs) {
      const d = await open();
      return new Promise((res) => {
        const t = d.transaction(s, 'readwrite'); const st = t.objectStore(s);
        pairs.forEach(([k, v]) => st.put(v, k));
        t.oncomplete = () => res(); t.onerror = () => res();
      });
    }
  };
})();

const Settings = (() => {
  const KEY = 'jb-settings';
  const DEF = {
    v: 1, theme: 'terang', mode: 'auto', rsize: 17, rfont: 'serif', rlh: 1.65, ralign: 'left', adblock: true, paper: 'theme',
    sound: true, calm: false, rate: 1, points: 0, lang: 'id', shelfSort: 'opened',
    webHist: [], firstRun: true, pdfMode: 'scroll',
    trEngine: 'google', trProvider: 'index', trKeys: {}, trModels: {}, trBaseUrls: {}, trCustomUrl: '', trFallback: true
  };
  let s;
  try { s = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { s = Object.assign({}, DEF); }
  // migrasi versi data di sini bila struktur berubah
  s.v = 1;
  let tmr = null;
  function save() { clearTimeout(tmr); tmr = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }, 150); }
  return {
    get: k => s[k],
    set(k, v) { s[k] = v; save(); },
    all: () => s,
    flush() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  };
})();
