# Catatan Keamanan PBD SMART SCHOOL 3.0

## Perlindungan yang sudah ada di development build
- Password akun tidak disimpan sebagai plaintext; menggunakan scrypt + salt acak.
- Sesi login berlaku terbatas (maksimal 8 jam dan diperpanjang saat aktif).
- API LAN mensyaratkan token pairing dan sesi login.
- Hak akses diperiksa pada proses utama/host, bukan hanya menyembunyikan menu.
- Data yang dikirim ke Bendahara dan Guru dibatasi menurut role.
- Version check mencegah perubahan lama menimpa perubahan yang lebih baru tanpa peringatan.
- Audit log menyimpan aktivitas penting.

## Perlindungan yang wajib dilakukan sekolah
1. Gunakan komputer Host khusus atau komputer yang akses Windows-nya dibatasi.
2. Aktifkan BitLocker/device encryption pada disk Host.
3. Jalankan helper firewall hanya pada jaringan Private sekolah.
4. Jangan membuka port aplikasi ke internet.
5. Jangan menggunakan jaringan Wi-Fi publik.
6. Simpan backup USB di tempat aman dan batasi siapa yang boleh memegangnya.
7. Gunakan password unik minimal 10 karakter dan jangan membagikan akun.
8. Nonaktifkan/ubah password akun ketika personel pindah tugas (fitur manajemen status/reset akun perlu ditambahkan pada rilis berikutnya).

## Belum boleh diklaim
Build ini belum menjalani penetration test, audit keamanan independen, pengujian beban multiuser, atau sertifikasi. HTTP LAN dan database SQLite yang belum terenkripsi merupakan batasan yang harus ditangani sebelum pemakaian produksi untuk data sensitif.
