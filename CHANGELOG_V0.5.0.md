# Changelog — PBD SMART SCHOOL V0.5.0

## Cakupan 6 fitur lanjutan
1. Importer SD/SMP: deteksi jenjang dari judul workbook Rapor Pendidikan; impor sheet laporan, rekomendasi keseluruhan, dan prioritas.
2. Perbandingan antar tahun: snapshot lebih lengkap dan perubahan numerik bila dapat dibandingkan.
3. Prioritas interaktif: checklist indikator, pilih semua sesuai filter, kosongkan pilihan; pilihan menjadi filter menu Benahi.
4. Benahi ke RKT: hanya akar masalah yang disepakati dapat dibuat otomatis; rekomendasi resmi dan sumber ikut dibawa jika tersedia.
5. Benahi ke RKAS: pilih kegiatan padanan ARKAS dari rekomendasi; simpan jejak padanan di item anggaran dan ekspor.
6. KSP: ringkasan otomatis dari indikator terpilih, akar masalah tervalidasi, dan RKT; tambahan kesepakatan sekolah serta keterkaitan PBD dengan visi/misi/tujuan; ikut ekspor Word.

## Pemeriksaan yang dilakukan
- Node syntax check main.cjs, preload.cjs, dan renderer.
- Parser dijalankan dengan workbook contoh SD Negeri Menganto: 133 indikator berkode, 8 subindikator, 64 rekomendasi keseluruhan, 7 rekomendasi prioritas; metadata SD, tahun 2026, dan NPSN dari nama file terbaca.

## Belum dilakukan
- Uji UI interaktif end-to-end di Windows/Electron.
- Uji penyimpanan multiuser LAN saat beberapa pengguna mengubah prioritas/RKT/RKAS bersamaan.
- Verifikasi isi rekomendasi terhadap dokumen resmi lintas format SD dan SMP.
- Validasi kode rekening, standar harga, pagu, dan juknis BOSP/ARKAS tahun berjalan.
- Uji ekspor Word/PDF pada perangkat sekolah.
