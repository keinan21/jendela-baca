# Jendela Baca

Aplikasi baca dengan terjemahan langsung Inggris → Indonesia.

- Buka **PDF, EPUB, DOCX, TXT, HTML** dari perangkat, satu per satu atau **satu folder sekaligus** (dikelompokkan per folder di rak). Teks langsung diganti bahasa Indonesia; ketuk paragraf untuk melihat teks asli.
- **Browser**: mode **Asli** menampilkan situs seperti aslinya dengan teks yang diterjemahkan; mode **Baca** hanya isi artikel. Situs yang isinya dimuat lewat skrip otomatis dibuka di Mode Baca. Ikon ↗ membuka situs lewat Google Terjemahan.
- **Kamus ketuk kata**: tekan lama sebuah kata untuk melihat arti, pengucapan, dan menyimpannya ke Kosakata.
- **Kosakata & kartu kilat**, **highlight & catatan**, **baca keras**, **rak buku** yang mengingat posisi terakhir.
- 26 **tema hidup** (termasuk Kontras Tinggi dan Ramah Buta Warna), mode terang/gelap/otomatis, bisa dipasang sebagai aplikasi (PWA).

Buka: https://iiddon.github.io/jendela-baca/

File disimpan hanya di perangkat. Teks dikirim ke layanan terjemahan Google untuk diterjemahkan; situs web diambil lewat r.jina.ai.
Pustaka: pdf.js (Apache-2.0), JSZip (MIT), mammoth.js (BSD-2).

## Aplikasi Android (APK)

Unduh: https://iiddon.github.io/jendela-baca/apk/jendela-baca.apk

- Situs dibuka utuh di dalam aplikasi (skrip situs berjalan), lalu teksnya diterjemahkan langsung, termasuk teks yang muncul belakangan.
- Tombol **Gambar** / **Terjemahkan gambar** membaca tulisan di layar (Google ML Kit, di HP) lalu menempelkan terjemahannya di atas gambar.
- Bagian utama aplikasi tetap dimuat dari GitHub Pages, jadi update web langsung terpakai. APK hanya perlu dipasang ulang bila bagian Android berubah (aplikasi memberi tahu).
- Kode Android ada di folder `android/`. Build: `cd android && ./gradlew assembleRelease`.
- Kunci tanda tangan APK (`android/keystore/jendela-baca.jks`) tidak disimpan di repo. Kunci yang sama diperlukan agar update bisa dipasang di atas versi lama.
