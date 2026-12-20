# Auto blog harian GHS (n8n)

Workflow n8n: **GH · Auto Blog Harian** (folder 05 Global Hospitality)
https://n8n.pilarmas.online/workflow/S5ptg1UXmyorpCd1
Pengganti plugin WordPress "GHS Auto Blog" (dinonaktifkan setelah n8n jalan).

## Alur
1. Tiap hari 06.15 WIB ambil 1 topik dari tabel n8n `ghs_blog_topik` (status `antre`, urutan terkecil).
2. Ambil 40 artikel terbaru dari WordPress untuk tautan internal, cek judul dobel, dan pilih foto utama
   (foto GHS yang sudah ada di Media WordPress, bergiliran, bukan 7 foto terakhir).
3. AI (OpenRouter, Claude Sonnet) menulis artikel dengan gaya blog GHS yang sudah berjalan.
4. Artikel dicek (panjang, tanpa h1, tanpa nomor lain selain 0811-911-2025), ditambah kotak ajakan WhatsApp.
5. Dikirim ke WordPress dengan status terjadwal, terbit 07.00 WIB. Langsung terbit tanpa ACC (keputusan Irpan).
6. Topik ditandai `terjadwal` + link, lalu kabar ke Telegram owner dan grup GHS.

## Gaya blog (dari artikel yang sudah berjalan)
- Judul pola "Kata Kunci: kalimat pemancing", maksimal 65 karakter.
- Menyapa pembaca "kamu"; sasaran lulusan SMA/SMK 18-30 tahun dan orang tuanya.
- Ringkasan maks 155-160 karakter, memuat kata kunci + "GHS Sukabumi".
- 900-1300 kata, 4-6 subjudul h2, bagian "Pertanyaan yang sering ditanyakan".
- Kategori WordPress: 5 = Tips & edukasi, 3 = Karir & penempatan.
- Hanya fakta resmi GHS (lihat README). Tanpa angka biaya, gaji, jumlah alumni, "bebas pajak".

## Menambah topik
Isi baris baru di tabel `ghs_blog_topik`: urutan, kata_kunci, ide_judul, sudut, kategori ("5" atau "3,5"), status `antre`.

## Perlu disiapkan
- Credential n8n **WordPress GHS**: username admin + Application Password (WP Admin > Users > Profile > Application Passwords).
- Nonaktifkan plugin "GHS Auto Blog" supaya tidak terbit dobel.

## Perubahan 20 Des 2026: tanpa password WordPress
- **GH · Auto Blog Harian** (S5ptg1UXmyorpCd1, aktif): 06.15 WIB AI (Google Gemini, models/gemini-3-flash-preview) menulis artikel, disimpan di tabel n8n **ghs_blog_artikel** (R0Rr9FpH0tyV6oBj) status `siap`. Kunci OpenRouter lama habis kuota ($5).
- **GH · Blog Feed WordPress** (iiY8Qm4DexLCVXP3, aktif): webhook GET `/webhook/ghs-blog-siap` (artikel siap yang tanggalnya sudah lewat) dan POST `/webhook/ghs-blog-terbit` (WordPress lapor sudah terbit → tandai tabel, kabari Telegram owner & grup GHS).
- Plugin WordPress **GHS Beranda Baru 1.2.0** menarik artikel tiap 15 menit (wp-cron) mulai 07.00 WIB, menerbitkan, pasang foto utama & meta Rank Math. Tes manual: `?ghs_beranda=tarik-blog` (admin).

## Foto utama artikel (20 Des 2026)
Dipilih otomatis dari foto asli GHS (bank Drive "FOTO KEGIATAN GHS PILIHAN" yang sudah diunggah ke Media WordPress), sesuai tema kata kunci + judul. ID lampiran per tema ada di node "Siapkan Brief Artikel" (BANK). Foto yang dipakai 12 artikel terakhir dihindari. Foto bertanda "Mix AI" tidak dipakai. Tambah foto baru: unggah ke Media WordPress, lalu tambahkan ID-nya ke tema yang cocok.
