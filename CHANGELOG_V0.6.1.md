# Changelog V0.6.1

## Template Recognition — Rapor Pendidikan
- Menambahkan profil template resmi Rapor Pendidikan Kemendikdasmen SD/SMP.
- Nama sheet dikenali tanpa bergantung pada variasi spasi, kapitalisasi, atau tanda baca.
- Baris header laporan dan rekomendasi dideteksi otomatis dari nama kolom, bukan hanya nomor baris tetap.
- Sheet rekomendasi keseluruhan dan prioritas tetap opsional; jika tersedia, keduanya dipetakan terpisah.
- Validasi tetap mensyaratkan judul laporan resmi serta kolom utama Indikator, Capaian, dan Skor Rapor.
- Menambahkan manifest profil template `RAPOR_IMPORT_TEMPLATE_PROFILE.json`.

## Catatan
Pengenalan otomatis ini ditujukan untuk file sejenis dengan struktur resmi yang sama. Perubahan besar pada susunan kolom atau format ekspor perlu ditambahkan sebagai profil template baru.
