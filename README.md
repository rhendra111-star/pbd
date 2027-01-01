# PBD SMART SCHOOL 3.0 — Hybrid Offline Professional (Development Build)

## Target
Aplikasi desktop Windows untuk SD/SMP yang dapat berjalan:
- Standalone: satu PC dengan database SQLite lokal.
- Host: satu PC sekolah menjadi pusat database dan API LAN.
- Client: PC lain terhubung melalui LAN/Wi-Fi sekolah tanpa internet.
- Pertukaran antar-komputer/sekolah: backup/restore manual melalui USB.

## Fitur yang sudah ditambahkan pada source
1. Wizard pengaturan Standalone / Host / Client, termasuk pairing Client sebelum login.
2. Login lokal/Host dan pembuatan administrator pertama.
3. Password disimpan sebagai hash scrypt dengan salt acak, bukan plaintext.
4. Role: Kepala Sekolah (admin), Operator, Bendahara, Guru/Tim PBD.
5. Pembatasan menu, endpoint, dan perubahan state berdasarkan role.
6. Data yang dikirim ke akun Bendahara tidak menyertakan refleksi/KSP; data akun Guru tidak menyertakan anggaran.
7. Audit log aktivitas dan daftar pengguna (khusus admin).
8. Version checking untuk mencegah silent overwrite saat dua pengguna menyimpan data yang sama.
9. Backup manual/restore JSON melalui dialog native; backup/restore penuh hanya admin.
10. Jadwal backup otomatis lokal untuk Host/Standalone, retensi 30 backup terakhir.
11. SheetJS dimuat dari dependency lokal, bukan CDN.
12. Electron contextIsolation aktif, nodeIntegration nonaktif, preload dengan API terbatas.

## Batasan keamanan yang harus diketahui
- File SQLite belum dienkripsi pada level database. Aktifkan BitLocker/device encryption pada komputer Host dan batasi akses akun Windows ke folder data aplikasi.
- API LAN pada build ini masih menggunakan HTTP di jaringan lokal, bukan TLS. Gunakan hanya pada jaringan Private sekolah yang dipercaya, jangan gunakan Wi-Fi publik, jangan lakukan port forwarding, dan jangan buka akses dari internet.
- Token pairing dan sesi login tetap harus dijaga sebagai rahasia.
- Untuk penerapan produksi lintas sekolah, tambahkan TLS dengan sertifikat yang dikelola, enkripsi database/backup, serta review keamanan independen.

## Status kesiapan
Ini masih **development build / preview**, bukan rilis produksi yang sudah disertifikasi. Sistem telah memiliki baseline autentikasi, role, audit, dan version conflict check, tetapi masih perlu:
- Uji integrasi Windows pada perangkat nyata.
- Review keamanan independen dan uji penetrasi LAN.
- Uji beban multiuser dan simulasi putus jaringan.
- Pengujian restore dari backup besar dan kerusakan daya.
- Penyempurnaan struktur data menjadi tabel relasional per modul.
- Pengelolaan pergantian/reset password, nonaktif akun, dan pencabutan sesi.
- Perbaikan UX bila terjadi konflik, timeout, atau koneksi Host terputus.
- Uji seluruh aksi modul terhadap role (khususnya aksi yang menyimpan banyak modul sekaligus).

Jangan gunakan data pribadi/riil sekolah sebelum pengujian penerimaan selesai. Mulai dengan data simulasi.

## Persyaratan build
- Windows 10/11 64-bit.
- Node.js 20 LTS atau lebih baru.
- Internet hanya diperlukan di komputer build untuk mengunduh dependency, kecuali dependency sudah tersedia di cache.
- Setelah installer dibuat dan dipasang, fungsi inti dirancang berjalan offline.

## Build di Windows
```bash
npm install
npm start
npm run dist:win
```
Installer akan berada di folder `release/`.

## Penggunaan pertama
1. Buka aplikasi.
2. Pada instalasi pertama Standalone/Host, buat akun administrator pertama.
3. Buka Pengaturan Awal.
4. Pilih Standalone atau Host Sekolah.
5. Jika memilih Host, simpan token pairing dan cari IPv4 lokal komputer Host.
6. Pada PC Client, sebelum login pilih "Pengaturan koneksi ke Host Sekolah", masukkan IP, port, dan token.
7. Login pada Client menggunakan akun yang dibuat di Host.

## Firewall Host
Jalankan `ALLOW_PBD_LAN_FIREWALL.ps1` dengan Run as Administrator pada komputer Host. Aturan dibuat hanya untuk profil Private dan TCP port 47831. Jangan membuka port ke jaringan publik/internet.

## Hak akses
- Kepala Sekolah: seluruh modul, pengguna, audit, backup dan restore.
- Operator: profil, impor, analisis, Benahi, RKT, KSP, monitoring, validasi.
- Bendahara: dashboard, RKAS, monitoring dan pengubahan komponen anggaran.
- Guru/Tim PBD: dashboard, analisis/refleksi, Benahi, RKT, KSP dan monitoring.

Akun Bendahara dan Guru memperoleh tampilan data terbatas. Penyimpanan dibatasi pada bagian state yang diizinkan.

## Backup
- Manual: gunakan tombol Backup Desktop; simpan ke flashdisk atau media terpisah.
- Otomatis: admin atur interval pada Pengaturan Awal. Pengaturan mulai berlaku setelah aplikasi dimulai ulang.
- Retensi otomatis: maksimum 30 berkas terakhir.
- Backup otomatis lokal bukan pengganti salinan eksternal. Simpan setidaknya satu backup di media terpisah dan uji restore berkala.

## Catatan LAN
- Semua PC harus berada pada LAN/Wi-Fi sekolah yang sama.
- Database hanya berada di Host. Client mengakses melalui API, bukan membuka file SQLite di folder sharing.
- Token pairing adalah rahasia jaringan; bagikan hanya ke perangkat sekolah yang diizinkan.
- Versi ini memakai satu dokumen state aplikasi dengan optimistic version check. Jika ada konflik, pengguna diminta memuat ulang data. Untuk kerja multiuser intensif, migrasikan ke penyimpanan per modul/transaksi dan uji beban terlebih dahulu.


## Format impor Rapor Pendidikan yang didukung
Importer mengenali workbook resmi dengan sheet:
- `2. LAPORAN RAPOR`: kode/nama indikator, capaian, skor 2026, definisi capaian, perubahan skor dari tahun sebelumnya, skor tahun sebelumnya, peringkat kabupaten/kota dan nasional, sumber data.
- `2.1 REKOM. KESELURUHAN`: pasangan indikator prioritas dan akar masalah, kegiatan Benahi, inspirasi kegiatan, tautan referensi, serta padanan kegiatan ARKAS.
- `2.2 REKOM. PRIORITAS`: daftar rekomendasi prioritas yang lebih terfokus.
- Baris tanpa kode indikator pada sheet laporan disimpan sebagai rincian/subindikator dari indikator induknya.
- Metadata nama sekolah, jenjang, dan tahun dibaca dari judul laporan. NPSN dibaca dari nama file jika nama file mengandung 8 digit NPSN.

Rekomendasi resmi ditampilkan pada menu Benahi jika ada pasangan kode indikator/akar masalah yang sesuai. Rekomendasi generik hanya ditampilkan jika tidak ada pasangan resmi yang cocok. File sumber tidak diubah. Periksa kembali NPSN dan profil sekolah sebelum melanjutkan perencanaan.

Lihat `RAPOR_IMPORT_MAPPING.md` dan `RAPOR_IMPORT_TEST_RESULT.md` untuk pemetaan serta hasil uji parser workbook Rapor Pendidikan.


## V0.5.0 — Integrasi alur PBD sampai KSP
- Importer workbook Rapor Pendidikan mendeteksi jenjang SD/SMP dari judul laporan dan membaca data indikator serta sheet rekomendasi.
- Pemilihan indikator prioritas interaktif; pilihan sekolah menjadi filter rekomendasi Benahi dan sumber ringkasan KSP.
- Snapshot antar tahun menyimpan skor, label, definisi, sumber data, dan metadata sekolah; perbandingan menampilkan nilai hilang sebagai tanda —, bukan nol.
- Rekomendasi resmi yang dipilih atau dihasilkan dari akar masalah tervalidasi diturunkan ke RKT beserta padanan ARKAS dan referensinya.
- Menu RKAS menampilkan padanan kegiatan ARKAS yang tersedia pada file sumber. Sekolah dapat memilih butir kegiatan untuk membantu mengisi uraian belanja.
- Rincian anggaran menyimpan jejak kegiatan RKT, padanan ARKAS, volume, harga, sumber dana, dan kode rekening yang diisi setelah verifikasi.
- KSP menambahkan bagian kesepakatan warga sekolah dan keterkaitan prioritas PBD dengan visi/misi/tujuan; isi ringkasan dapat diturunkan dari data terpilih dan RKT.
- Ekspor paket Word memasukkan bagian KSP dan kolom padanan ARKAS.

### Batasan penting
Padanan kegiatan ARKAS dalam workbook adalah rekomendasi kegiatan, bukan kode rekening atau persetujuan pengeluaran. Aplikasi tidak menebak kode rekening, standar harga, pagu, komponen yang diperbolehkan, atau sumber dana. Semua harus diverifikasi terhadap juknis BOSP dan referensi ARKAS tahun anggaran berjalan. Perbandingan antar tahun perlu memeriksa kesetaraan definisi indikator, skala, dan arah perbaikan.


## V0.6.0 — Document Generator & Validation Engine
### Generator dokumen
- RKT Word-compatible (`.doc`) dengan tabel indikator, akar masalah, kegiatan, tujuan, target, waktu, PIC, dan lembar pengesahan.
- KSP Word-compatible (`.doc`) dengan delapan bagian KSP, dasar PBD, dan lembar pengesahan.
- RKAS Excel (`.xlsx`) dengan sheet Rancangan RKAS, Ringkasan, dan Petunjuk.
- Paket Word gabungan menyertakan RKT, RKAS, KSP, monitoring, dan lembar pengesahan.
### Mesin validasi
- Memeriksa kelengkapan profil, data Rapor, hubungan RKT dengan indikator, akar masalah/bukti, status validasi, tujuan/target/PIC, hubungan item RKAS dengan RKT, volume/harga, sumber dana, kode rekening, kelengkapan KSP, dan data pengesahan.
- Mengelompokkan hasil sebagai kesalahan struktural, peringatan, atau pemeriksaan terpenuhi.
- Menampilkan jejak indikator → akar masalah → RKT → RKAS dan mengekspor hasil validasi ke CSV.
### Pengesahan
- Form nama Kepala Sekolah, NIP (opsional), Ketua Tim PBD, NIP (opsional), tempat dan tanggal.
- Dokumen menyediakan ruang tanda tangan manual; aplikasi tidak membuat tanda tangan digital atau mengesahkan dokumen.
### Batasan format dan regulasi
- File `.doc` adalah HTML Word-compatible agar generator dapat berjalan offline tanpa paket DOCX tambahan; dapat dibuka di Microsoft Word/LibreOffice dan disimpan ulang sebagai `.docx`.
- File RKAS `.xlsx` dibuat memakai pustaka SheetJS yang sudah menjadi dependensi aplikasi.
- Kode rekening, standar harga, pagu, sumber dana, kelayakan komponen, dan kepatuhan juknis tidak diputuskan otomatis. Verifikasi tetap wajib.


## Membuat installer EXE
Lihat `BUILD_EXE_WITH_GITHUB_ACTIONS.md` untuk membangun installer Windows x64 melalui GitHub Actions tanpa memasang Node.js pada komputer lokal. Workflow ada di `.github/workflows/build-windows.yml`.


## V0.6.2 — Hapus Data Rapor Pendidikan
Menu ini tersedia untuk Administrator. Sistem membuat backup SQLite otomatis, lalu membersihkan data impor dan refleksi terkait. RKT, RKAS, KSP, profil sekolah, pengguna, dan pengesahan tetap dipertahankan. Snapshot historis memiliki pilihan terpisah. Tinjau kembali keterhubungan dokumen setelah penghapusan.


## V0.6.3 — Manajemen Akun
Administrator dapat membuka menu Manajemen Akun untuk membuat akun Kepala Sekolah dan Tim PBD, melihat daftar akun, serta melihat audit log. Pembuatan akun hanya dapat dilakukan oleh Administrator yang sudah login.


## V0.6.4 — School Administration
Pengaturan Awal berisi profil sekolah, tahun perencanaan, mode Standalone/Host/Client, backup/restore, dan informasi instalasi. Manajemen Akun mendukung pembuatan akun, daftar, reset password, aktif/nonaktif, dan audit log. Lihat PANDUAN_V0.6.4.md.
