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
