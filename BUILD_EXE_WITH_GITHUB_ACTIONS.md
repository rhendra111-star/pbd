# Membuat Installer EXE Windows — tanpa memasang Node.js di komputer sekolah

Paket ini sudah berisi workflow GitHub Actions untuk membangun installer Windows x64 menggunakan runner Windows milik GitHub. Komputer lokal tidak perlu memasang Node.js.

## Langkah

1. Buat repository baru di GitHub, misalnya `pbd-smart-school`.
2. Ekstrak seluruh isi ZIP ini.
3. Unggah seluruh isi folder `PBD_SMART_SCHOOL_V0_6` ke root repository GitHub. Pastikan folder `.github/workflows/build-windows.yml` ikut terunggah.
4. Buka repository → tab **Actions**.
5. Pilih workflow **Build PBD SMART SCHOOL Windows Installer**.
6. Klik **Run workflow** → **Run workflow**.
7. Tunggu proses selesai. Buka hasil run yang berstatus hijau.
8. Di bagian **Artifacts**, unduh `PBD-SMART-SCHOOL-Setup-Windows-x64`.
9. Ekstrak ZIP artifact. File di dalamnya adalah `PBD_SMART_SCHOOL_Setup_0.6.0_x64.exe`.

## Build otomatis lewat tag (opsional)

Setelah source sudah ada di repository, push tag `v0.6.0`. Workflow juga akan berjalan otomatis.

## Persyaratan dan catatan
- Build menghasilkan installer NSIS untuk Windows x64.
- GitHub Actions mengunduh Node.js 22 dan dependency saat proses build; Node.js tidak perlu dipasang di PC lokal.
- Repository harus dapat menjalankan GitHub Actions dan runner Windows harus memiliki akses jaringan ke npm registry.
- EXE yang dihasilkan belum ditandatangani sertifikat code-signing. Windows SmartScreen mungkin menampilkan peringatan untuk aplikasi baru/tidak dikenal.
- Setelah EXE terunduh, uji dahulu pada satu PC Windows bersih sebelum didistribusikan ke sekolah lain.
- Jangan membagikan file konfigurasi sekolah, database, atau backup yang berisi data pribadi bersama source repository.
