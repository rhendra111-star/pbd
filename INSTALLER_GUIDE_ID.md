# Panduan Membuat Installer Windows PBD SMART SCHOOL 0.4

## Apa yang akan diterima sekolah
File installer:
`PBD_SMART_SCHOOL_Setup_0.4.0_x64.exe`

Konfigurasi installer:
- Windows 10/11 64-bit.
- NSIS wizard, bukan instalasi satu klik.
- Pilihan folder pemasangan.
- Shortcut Desktop dan Start Menu.
- Uninstaller.
- Data aplikasi tidak dihapus saat aplikasi di-uninstall.
- Aplikasi dijalankan setelah instalasi selesai.

## Komputer pembuat installer
Build native harus dijalankan pada Windows 10/11 64-bit agar modul native SQLite (`better-sqlite3`) dibangun untuk target Windows yang benar.
1. Pasang Node.js 20 LTS atau 22 LTS dari https://nodejs.org/.
2. Ekstrak source project ke folder lokal, misalnya `C:\PBD-Build`.
3. Klik kanan `BUILD_WINDOWS.bat` lalu Run (tidak perlu Administrator untuk build).
4. Tunggu proses npm install dan electron-builder selesai.
5. Ambil file EXE dari folder `release`.

Build memerlukan internet untuk mengunduh dependency Electron, NSIS dan modul npm, kecuali semua dependency sudah tersedia dalam cache.

## Pengujian sebelum dibagikan
- Pasang EXE pada PC Windows bersih.
- Jalankan pertama kali, buat akun administrator.
- Uji Standalone.
- Uji Host pada satu PC dan Client pada dua PC lain di jaringan lokal.
- Uji backup ke flashdisk dan restore pada PC uji.
- Uji restart Windows dan pastikan data tetap ada.
- Ikuti `ACCEPTANCE_TEST_CHECKLIST.md`.

## Penggunaan pertama di sekolah
1. Instal aplikasi pada komputer yang ditunjuk.
2. Buat akun administrator pertama.
3. Pilih Standalone atau Host Sekolah.
4. Untuk komputer lain, pasang installer yang sama, pilih pengaturan koneksi Client sebelum login, dan masukkan IP/port/token Host.
5. Login dengan akun yang dibuat administrator.

## Peringatan distribusi
Build ini masih development candidate. Jangan distribusikan untuk data riil sebelum uji penerimaan, audit keamanan, uji multiuser, dan uji pemulihan selesai. Untuk distribusi luas, tanda tangani EXE dengan sertifikat code-signing organisasi agar identitas penerbit dapat diverifikasi dan peringatan SmartScreen dapat dikurangi.
