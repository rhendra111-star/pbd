# PBD SMART SCHOOL V0.6.2 — Advanced Rapor Importer

## Perbaikan utama
- Memperbaiki inisialisasi `PBD_VERSION` dan antrean `PBD_SAVE_QUEUE` yang sebelumnya dipakai tetapi tidak dideklarasikan. Kondisi ini dapat membuat penyimpanan SQLite gagal dan data lokal lama (misalnya hanya 3 indikator) muncul kembali saat aplikasi dibuka.
- Import resmi kini menunggu antrean penyimpanan SQLite dan menampilkan kegagalan simpan secara eksplisit.
- Deteksi sheet laporan dan rekomendasi dibuat lebih toleran terhadap variasi nama sheet.
- Deteksi baris header dilakukan berdasarkan kolom Indikator dan Capaian, tidak lagi mengunci header pada baris ke-8.
- Parser menghitung indikator berkode, rincian tanpa kode, baris tak terpetakan, rekomendasi keseluruhan, dan rekomendasi prioritas.
- Kode indikator duplikat menyebabkan impor dibatalkan agar data tidak tertimpa diam-diam.
- Metadata source row ditambahkan untuk membantu audit data.

## Pemeriksaan workbook SD contoh
Workbook `18. RAPOR-PBD-SD-NEGERI-MENGANTO-20503108-DATA-2026.xlsx`: 6 sheet; sheet laporan berisi 133 baris berkode indikator, 8 baris rincian tanpa kode (beberapa bisa kosong/non-data tergantung baris), dan header pada baris 7. Jumlah rekomendasi perlu dihitung dari sheet terkait.

## Catatan pengujian
Pemeriksaan sintaks JavaScript dijalankan. Pengujian build Electron/Windows dan pengujian impor pada komputer sekolah harus dilakukan melalui GitHub Actions dan instalasi uji. Jangan memasang di komputer produksi sebelum backup.
