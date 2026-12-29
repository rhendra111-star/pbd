# Pemetaan Impor Workbook Rapor Pendidikan Kemendikdasmen

## Struktur workbook contoh yang diuji
Workbook contoh berisi 6 sheet:
1. `1. PANDUAN PBD`
2. `2. LAPORAN RAPOR`
3. `2.1 REKOM. KESELURUHAN`
4. `2.2 REKOM. PRIORITAS`
5. `3. LEMBAR KERJA RKJP`
6. `4. LEMBAR KERJA ARKAS`

## Pemetaan laporan
Pada sheet `2. LAPORAN RAPOR`, header tabel berada pada baris 7 dan data mulai baris 8.

| Kolom | Isi | Field aplikasi |
|---|---|---|
| A | Kode indikator | `code` |
| B | Nama indikator + definisi pada baris baru | `indicator`, `definition` |
| C | Capaian/kategori | `label` |
| D | Skor Rapor 2026 | `score` |
| E | Definisi capaian | `definitionAchievement` |
| F | Perubahan skor dari tahun 2025 | `change` |
| G | Skor Rapor 2025 | `score2025` |
| H | Peringkat di Kab/Kota | `rankDistrict` |
| I | Peringkat nasional | `rankNational` |
| J | Sumber data | `dataSource` |

Baris tanpa kode pada kolom A yang memiliki nama di kolom B disimpan di `subIndicators` pada indikator induk sebelumnya. Baris berkode seperti `.skor` tetap diimpor sebagai indikator skor tersendiri. Nilai asli disimpan sebagai teks agar tanda persen, label, dan pemformatan angka tidak hilang.

## Pemetaan rekomendasi
Pada sheet `2.1 REKOM. KESELURUHAN` dan `2.2 REKOM. PRIORITAS`, data dimulai pada baris 8:
- A: nomor
- B: indikator prioritas
- C: capaian
- D: skor
- E: akar masalah level 1
- F: akar masalah level 2
- G: kegiatan Benahi
- H: inspirasi kegiatan Benahi
- I: tautan referensi
- J: kegiatan ARKAS

Sheet rekomendasi keseluruhan dan prioritas disimpan terpisah. Pada menu Benahi, pasangan resmi dicocokkan menggunakan kode indikator dan akar masalah. Bila tidak ada pasangan, aplikasi memberi tanda bahwa opsi yang muncul adalah inspirasi generik.

## Metadata
Judul pada A1 sheet laporan dipakai untuk membaca nama sekolah, jenjang (SD/SMP), dan tahun. Delapan digit NPSN diambil dari nama file bila tersedia. NPSN tetap perlu diperiksa pada Profil Sekolah karena tidak diambil dari isi sheet laporan utama pada contoh workbook.

## Batasan
- Sheet panduan, RKJP, dan ARKAS tidak diperlakukan sebagai sumber indikator tambahan; RKJP dan ARKAS merupakan lembar kerja perencanaan, bukan tabel hasil capaian.
- Aplikasi tidak menyimpulkan akar masalah hanya dari skor. Akar masalah resmi diimpor sebagai rekomendasi awal dan tetap perlu diverifikasi melalui refleksi tim sekolah.
- Nama kegiatan dan padanan ARKAS dari file adalah rujukan; kode rekening, sumber dana, pagu, standar harga, serta kepatuhan juknis tetap harus diverifikasi.


## Pengenalan template otomatis (V0.6.1)
Aplikasi menggunakan profil `kemendikdasmen_rapor_pendidikan_xlsx_v1`. Nama sheet dinormalisasi (kapitalisasi, spasi, dan tanda baca diabaikan), sedangkan baris header dicari otomatis pada 20 baris pertama berdasarkan kolom utama. Sheet rekomendasi keseluruhan/prioritas bersifat opsional. Rincian profil teknis tersedia di `RAPOR_IMPORT_TEMPLATE_PROFILE.json`.
