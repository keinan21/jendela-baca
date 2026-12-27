# Jendela Baca

Aplikasi baca dengan terjemahan langsung Inggris → Indonesia.

- Buka **PDF, EPUB, DOCX, TXT, HTML** dari perangkat, satu per satu atau **satu folder sekaligus** (dikelompokkan per folder di rak). Teks langsung diganti bahasa Indonesia; ketuk paragraf untuk melihat teks asli.
- **Browser**: mode **Asli** menampilkan situs seperti aslinya dengan teks yang diterjemahkan; mode **Baca** hanya isi artikel. Situs yang isinya dimuat lewat skrip otomatis dibuka di Mode Baca. Ikon ↗ membuka situs lewat Google Terjemahan.
- **Kamus ketuk kata**: tekan lama sebuah kata untuk melihat arti, pengucapan, dan menyimpannya ke Kosakata.
- **Kosakata & kartu kilat**, **highlight & catatan**, **baca keras**, **rak buku** yang mengingat posisi terakhir.
- 4 tema tenang: **Terang**, **Gelap**, **Sepia**, dan **Kontras Tinggi**, bisa dipasang sebagai aplikasi (PWA).
- **Mesin terjemahan**: Google Terjemahan (bawaan, gratis, tanpa kunci), **model AI** lewat API OpenAI-compatible dengan kunci API sendiri (BYOK), atau **offline OPUS-MT** (Inggris ↔ Indonesia, tanpa jaringan setelah model diunduh).

Buka: https://keinan21.github.io/jendela-baca/

Fork dari [iiddon/jendela-baca](https://github.com/iiddon/jendela-baca). File disimpan hanya di perangkat. Untuk Google Terjemahan, teks dikirim ke layanan Google; situs web diambil lewat r.jina.ai. Pustaka: pdf.js (Apache-2.0), JSZip (MIT), mammoth.js (BSD-2), @huggingface/transformers (Apache-2.0), onnxruntime-web (MIT).

## Mesin terjemahan AI (BYOK)

Di **Pengaturan → Terjemahan → Mesin terjemahan**, pilih **Model AI**. Bawaannya **Index-Translate** (gratis, tanpa API key); untuk penyedia lain, isi API key sendiri. Semua permintaan dikirim langsung dari browser ke penyedia yang dipilih; tidak ada server perantara.

Penyedia yang tersedia:

| Penyedia | URL dasar bawaan | Gratis? |
|---|---|---|
| OpenRouter | `https://openrouter.ai/api/v1` | Ada model gratis (`google/gemma-4-31b-it:free`) |
| Index-Translate (Bilibili) | `https://index-translate.bilibili.com/v1` | Gratis, tanpa API key (`Index-Translate-9B`) |
| Cohere | `https://api.cohere.ai/compatibility/v1` | Kuota trial terbatas (`north-small-translate-1.0`) |
| Vercel AI Gateway | `https://ai-gateway.vercel.sh/v1` | Kredit gratis terbatas, butuh kartu |
| Google Gemini | `https://generativelanguage.googleapis.com/v1beta/openai` | Kuota gratis harian terbatas |
| Groq | `https://api.groq.com/openai/v1` | Kuota gratis harian terbatas |
| Requesty | `https://router.requesty.ai/v1` | Ada model gratis, kuota harian terbatas |
| Mistral AI | `https://api.mistral.ai/openai/v1` | Berbayar (perlu kredit) |
| Lainnya | bebas (OpenAI-compatible) | Tergantung server sendiri (LiteLLM, Ollama, LM Studio, dll.) |

- **URL dasar bisa diubah untuk semua penyedia**, misalnya untuk memakai proxy sendiri. Model terjemahan dikirim dalam batch JSON `{"texts":[...]}` dan diminta membalas `{"translations":[...]}` dengan prompt semantik bawaan.
- Saat lembar dibuka, daftar model diambil otomatis dari `GET {baseUrl}/models` bila URL dan kunci tersedia (Mistral memakai `https://api.mistral.ai/v1/models`). Ada tombol muat ulang, kotak cari, saran model bawaan, dan input manual bila daftar gagal dimuat.
- **API key disimpan di `localStorage` perangkat** dan bisa dibaca oleh siapa pun yang memakai perangkat atau bisa menjalankan skrip di halaman ini. Jangan pakai kunci dengan izin berlebihan; ada tombol **Hapus kunci**. Ini bukan pengganti penyimpanan rahasia di server.
- Jika model AI gagal (jaringan, CORS, kunci ditolak, kuota habis), terjemahan otomatis memakai Google sebagai cadangan (bisa dimatikan). Cache terjemahan dipisahkan per penyedia + model + URL.
- **Kamus ketuk kata dan deteksi bahasa tetap memakai Google.** Gaya terjemahan dan glosarium belum tersedia.
- Beberapa penyedia mungkin memblokir permintaan langsung dari browser karena CORS (misalnya Vercel saat kunci ditolak); gunakan proxy sendiri lewat kolom URL dasar bila perlu.

## Mesin terjemahan offline (OPUS-MT)

Di **Pengaturan → Terjemahan → Mesin terjemahan**, pilih **Offline** untuk menerjemahkan tanpa jaringan setelah model diunduh. Gratis dan tanpa kunci API.

- Hanya mendukung pasangan **Inggris ↔ Indonesia** (`Xenova/opus-mt-en-id` dan `Xenova/opus-mt-id-en`). Bahasa lain ditolak.
- Unduh model sekali per arah dari lembar pengaturan: **± 107 MB per arah**, ditambah runtime ONNX WebAssembly **± 27 MB**. Butuh internet saat unduhan pertama; setelah itu terjemahan berjalan sepenuhnya di perangkat.
- Model disimpan di Cache API `transformers-cache` dan tidak ikut terhapus saat pembaruan aplikasi. Hapus lewat lembar pengaturan bila ingin menghemat ruang.
- Kualitas terjemahan di bawah Google Terjemahan atau model AI (LLM), dan proses berjalan di CPU perangkat sehingga lebih lambat pada teks panjang.
- Teks panjang dipecah per paragraf dan kalimat agar hemat memori; hanya satu model yang dimuat di memori pada satu waktu.
- Bila model gagal dimuat, terjemahan otomatis memakai Google sebagai cadangan (bisa dimatikan di pengaturan). Hasil cadangan Google tidak dicampur ke cache offline.
- Di **APK**, Mode Asli dan terjemahan gambar tetap memakai Google; mesin offline hanya untuk terjemahan halaman baca di web. Kamus dan deteksi bahasa tetap memakai Google, kecuali deteksi bahasa Inggris/Indonesia saat mesin offline aktif yang dijalankan lokal di perangkat.

## Aplikasi Android (APK)

Kode Android ada di folder `android/` dan tetap proyek Kotlin yang sama (bukan Capacitor). Bagian web dimuat dari GitHub Pages fork ini (`https://keinan21.github.io/jendela-baca/`).

- Unduh APK: https://github.com/keinan21/jendela-baca/releases/latest/download/jendela-baca.apk
- Build otomatis lewat GitHub Actions (`.github/workflows/android-apk.yml`) saat file di `android/`, workflow, atau `apk/version.json` berubah di `main`. APK dirilis ke GitHub Releases dengan tag `apk-v<versi>`; `apk/version.json` dipakai aplikasi untuk memeriksa pembaruan.
- Package APK fork adalah `io.github.keinan21.jendelabaca`, jadi bisa terpasang berdampingan dengan APK upstream dan tidak bisa memperbarui upstream langsung.
- Di APK, mesin terjemahan yang dipilih di halaman web (Google atau model AI) juga dipakai untuk **Mode Asli**, **terjemahan gambar**, dan permintaan AI halaman baca lewat jembatan native (bebas CORS); pilihan Offline hanya berlaku untuk terjemahan halaman baca di web. Daftar model AI juga dimuat lewat jembatan native. Kamus dan deteksi bahasa tetap memakai Google; kunci API tetap tersimpan lokal di perangkat.
- Build release ditandatangani dengan keystore fork yang disimpan sebagai GitHub Secret `KEYSTORE_BASE64` dan kata sandinya di `KEYSTORE_PASSWORD`. Tanpa kedua secret itu workflow membangun APK debug. Salinan lokal keystore ada di `android/keystore/` (tidak masuk repo); untuk build rilis lokal, isi environment `JB_STORE_PASSWORD` (dan opsional `JB_KEY_PASSWORD`, `JB_KEY_ALIAS`, `JB_KEYSTORE_PATH`).
