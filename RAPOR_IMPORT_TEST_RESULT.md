# Hasil Uji Parser — Workbook Rapor Pendidikan

File contoh yang diuji:
`18. RAPOR-PBD-SD-NEGERI-MENGANTO-20503108-DATA-2026.xlsx`

## Identitas yang berhasil dibaca
- Nama sekolah: SD NEGERI MENGANTO
- Jenjang: SD
- Tahun laporan: 2026
- NPSN dari nama file: 20503108
- Tanggal pembaruan laporan: 31 Okt 2026

## Struktur dan jumlah data yang terdeteksi
- Sheet workbook: 6
- Baris indikator berkode pada `2. LAPORAN RAPOR`: 133
- Rincian/subindikator tanpa kode yang ditautkan ke indikator induk: 8
- Rekomendasi pada `2.1 REKOM. KESELURUHAN`: 64
- Rekomendasi pada `2.2 REKOM. PRIORITAS`: 7

## Pemeriksaan sintaks
- Electron main process: lulus pemeriksaan sintaks Node.js.
- Preload bridge: lulus pemeriksaan sintaks Node.js.
- Renderer/importer JavaScript: lulus pemeriksaan sintaks Node.js.
- Fungsi parser dijalankan dengan data sheet yang diekstrak dari workbook contoh dan menghasilkan jumlah serta metadata di atas.

## Catatan
Uji parser memverifikasi pemetaan struktur workbook. Uji antarmuka penuh di Electron/Windows, alur penyimpanan SQLite setelah impor, dan pengujian penerimaan sekolah tetap perlu dilakukan pada komputer Windows.
