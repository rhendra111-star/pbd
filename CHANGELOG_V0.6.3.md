# PBD SMART SCHOOL V0.6.3 — Manajemen Akun Sekolah

## Fitur baru
- Menambahkan menu Manajemen Akun khusus Administrator.
- Administrator dapat membuat akun Kepala Sekolah (role `admin`) dan Tim PBD (role `teacher`).
- Menampilkan daftar akun dan status aktif.
- Menampilkan audit log aktivitas akun.
- Validasi nama, username, peran, dan password di sisi antarmuka; validasi keamanan tetap dilakukan oleh proses utama.
- Password tidak ditampilkan kembali dan tetap disimpan menggunakan scrypt melalui fungsi autentikasi yang sudah ada.

## Hak akses
- Kepala Sekolah (`admin`): akses Administrator penuh.
- Tim PBD (`teacher`): akses dashboard, analisis, Benahi, RKT, KSP, dan monitoring sesuai role permissions yang sudah tersedia.
- Pembuatan akun tetap dibatasi di proses utama dan API Host hanya untuk role `admin`.

## Catatan
- V0.6.3 menambahkan antarmuka manajemen akun di atas API users-list/create yang telah ada.
- Tidak mengubah atau menghapus database sekolah.
- Installer Windows perlu dibangun ulang dari source ini.
