# Changelog V0.6.0 — Document Generator & Validation Engine

## Dokumen yang dihasilkan
- RKT Word-compatible `.doc`: daftar program, indikator, akar masalah, tujuan, target, waktu, PIC, lembar pengesahan.
- KSP Word-compatible `.doc`: delapan bagian KSP, dasar PBD, tabel prioritas, lembar pengesahan.
- RKAS Excel `.xlsx`: Rancangan RKAS, Ringkasan per kegiatan RKT, Petunjuk/validasi.
- Paket Word gabungan diperbarui dan dilengkapi halaman pengesahan.

## Mesin validasi
- Error: profil/data belum lengkap, hubungan indikator hilang, anggaran yatim, uraian belanja kosong, volume/harga tidak valid.
- Warning: kegiatan tanpa akar masalah/bukti, akar masalah belum divalidasi, tujuan/target/PIC belum lengkap, sumber dana/kode rekening belum diisi, KSP belum lengkap, pengesahan belum lengkap.
- Traceability table memperlihatkan indikator, refleksi, RKT dan jumlah RKAS.
- Hasil validasi dapat diekspor CSV.

## Uji teknis
- `node --check` pada Electron main, preload, dan renderer.
- Pemeriksaan keberadaan fungsi generator RKT/KSP/RKAS dan validasi.
- Belum dilakukan UI end-to-end pada Windows dan pengujian dokumen hasil pada Microsoft Word/Excel versi sekolah.


## V0.6.1 — Manajemen Data Rapor Pendidikan
- Menambahkan menu Hapus Data Rapor Pendidikan khusus Administrator.
- Penghapusan membuat backup SQLite otomatis sebelum perubahan.
- Menghapus indikator impor, rekomendasi, metadata, prioritas terpilih, dan refleksi terkait; RKT, RKAS, KSP, profil, akun, dan pengesahan dipertahankan.
- Snapshot antar-tahun dapat dipertahankan atau dihapus secara terpisah dengan konfirmasi eksplisit.
- Menambahkan audit log untuk aktivitas penghapusan.
- Memperbaiki duplikasi key script `dist:win:clean` pada package.json dan memastikan `--publish never` tetap digunakan.


## V0.6.1.1 – Fix penghapusan Rapor
- Perbaikan untuk instalasi yang belum memiliki baris app_state di SQLite dan masih memuat state aktif dari localStorage.
- Renderer mengirim snapshot state aktif ke proses utama saat meminta penghapusan.
- Sistem hanya memakai snapshot fallback bila SQLite belum memiliki state; state SQLite yang sudah ada tetap menjadi sumber utama.
- Membuat backup SQLite dan backup JSON state sebelum penghapusan.


## V0.6.2.1 – Perbaikan Hapus Data Rapor
- Fungsi deleteRaporData menerima snapshot state renderer sebagai fallback bila app_state SQLite belum ada.
- SQLite tetap diprioritaskan jika app_state tersedia.
- Membuat backup SQLite dan JSON state sebelum penghapusan.
- Menolak penghapusan bila tidak ada data Rapor agar state kosong tidak tersimpan sebagai data sekolah.
