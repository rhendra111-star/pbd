# Checklist Uji Penerimaan PBD SMART SCHOOL 3.0

Gunakan data simulasi. Catat versi aplikasi, spesifikasi PC, tanggal, dan hasil tiap skenario.

## A. Instalasi
- [ ] Installer Windows x64 berhasil dipasang.
- [ ] Shortcut Start Menu dan Desktop terbentuk.
- [ ] Aplikasi dapat dibuka setelah restart Windows.
- [ ] Aplikasi dapat dibuka tanpa koneksi internet.
- [ ] Pembaruan aplikasi tidak menghapus database lokal.

## B. Pengaturan jaringan
- [ ] Mode Standalone menyimpan data lokal.
- [ ] Mode Host membuka API pada port yang ditentukan.
- [ ] Token pairing Host ditampilkan dan dapat disalin.
- [ ] Mode Client dapat menguji IP, port, dan token yang benar.
- [ ] Token salah ditolak.
- [ ] Client dapat login menggunakan akun Host.
- [ ] Client tetap dapat membaca pesan yang jelas ketika Host mati/terputus.
- [ ] Firewall hanya mengizinkan profil Private.

## C. Akun dan hak akses
- [ ] Administrator pertama dapat dibuat.
- [ ] Password kurang dari 10 karakter ditolak.
- [ ] Password tidak tersimpan sebagai plaintext.
- [ ] Login salah ditolak.
- [ ] Kepala Sekolah dapat membuat akun Operator, Bendahara, dan Guru.
- [ ] Bendahara tidak menerima data refleksi/KSP dan hanya dapat mengubah anggaran.
- [ ] Guru tidak menerima data anggaran dan hanya dapat mengubah area yang diizinkan.
- [ ] Operator tidak dapat mengelola akun atau mengubah pengaturan jaringan.
- [ ] Endpoint menolak permintaan tanpa sesi/token yang valid.
- [ ] Audit log mencatat login, pembuatan akun, penyimpanan, backup, dan restore.

## D. Konflik multiuser
- [ ] Dua Client membuka versi data yang sama.
- [ ] Client A menyimpan perubahan.
- [ ] Client B mencoba menyimpan versi lama dan menerima konflik 409.
- [ ] Data Client A tidak tertimpa diam-diam.
- [ ] Client B dapat memuat ulang data terbaru dan melanjutkan.
- [ ] Putus jaringan saat menyimpan menghasilkan pesan jelas.

## E. Backup dan restore
- [ ] Backup manual dapat disimpan ke USB.
- [ ] File backup berisi format dan waktu pembuatan.
- [ ] Restore hanya dapat dilakukan admin.
- [ ] Restore mengganti data sesuai konfirmasi.
- [ ] Backup otomatis dibuat sesuai interval.
- [ ] Retensi backup otomatis maksimal 30 file.
- [ ] Restore diuji pada instalasi terpisah.
- [ ] Data hasil restore diverifikasi.

## F. Modul PBD
- [ ] Upload Rapor Pendidikan Excel/CSV.
- [ ] Analisis indikator.
- [ ] Refleksi dan validasi akar masalah.
- [ ] Rekomendasi Benahi.
- [ ] RKT.
- [ ] RKAS.
- [ ] KSP.
- [ ] Monitoring dan evaluasi.
- [ ] Ekspor DOCX/XLSX/PDF.
- [ ] Validasi konsistensi indikator sampai dokumen.

## Kriteria kelulusan
Tidak boleh ada kehilangan data, akses lintas-role yang tidak sah, penimpaan konflik tanpa peringatan, atau kegagalan restore. Semua skenario kritis harus lulus sebelum digunakan dengan data sekolah yang sebenarnya.
