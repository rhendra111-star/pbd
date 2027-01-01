# PBD SMART SCHOOL V0.6.4 — School Administration

- Pengaturan Awal sekarang memiliki form identitas sekolah, jenjang, NPSN, tahun aktif, wilayah, nama Kepala Sekolah dan Ketua Tim PBD.
- Validasi NPSN 8 digit bila diisi.
- Menghubungkan mode Standalone, Host dan Client dengan konfigurasi jaringan Electron yang sudah tersedia.
- Menambahkan pengaturan backup otomatis, backup manual, restore, dan informasi lokasi data.
- Manajemen Akun menampilkan nama/peran dengan field publicUser yang benar.
- Administrator dapat membuat akun Kepala Sekolah dan Tim PBD, reset password, serta mengaktifkan/menonaktifkan akun.
- Endpoint reset password dan status akun dilindungi sesi Administrator untuk Standalone maupun Host/Client.
- Mencegah penonaktifan akun sendiri dan Administrator aktif terakhir.
- Tidak mengubah skema database dan tidak menghapus data sekolah.
