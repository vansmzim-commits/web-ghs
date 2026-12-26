# Pasang web GHS di VPS (untuk Claude Code di server 43.157.203.235)

Diminta Pak Irpan 27 Des 2026: pindahkan kerjakeluarnegeri.com ke VPS ini.

1. Ambil repo ini (cabang main), jalankan `sh web-baru/pasang.sh`. Wajib tampil "Artikel: N" (lebih dari 9) dan periksa "Kode pelacakan". Jika kode pelacakan 0, periksa manual skrip Konektor di situs lama.
2. Simpan `web-baru/src/data/` dan `web-baru/public/wp/` (commit ke repo bila bisa push). Setelah domain pindah, data ini tidak bisa diambil lagi.
3. Sajikan `web-baru/dist` mengikuti pola situs statis yang sudah ada di server, dengan aturan `web-baru/nginx.conf`.
4. Uji lewat IP (header Host: kerjakeluarnegeri.com): beranda, /blog, dua alamat artikel lama dengan garis miring di akhir, tombol EN, tombol WhatsApp.
5. Cadangkan situs WordPress lama (berkas + database) dan JANGAN hentikan hostingnya.
6. DNS: catat dulu semua record. Ubah hanya A record `@` dan `www` ke 43.157.203.235. Jangan ubah MX. Jika MX menunjuk ke `@` atau email domain dipakai, berhenti dan tanya Pak Irpan. Jika panel DNS butuh login, minta Pak Irpan yang masuk.
7. Pasang SSL, uji lagi. Bila gagal, kembalikan A record lama.
