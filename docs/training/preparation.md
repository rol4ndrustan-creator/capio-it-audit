# Persiapan per Jenis Audit

Dibuat otomatis dari pustaka 0.6 oleh `build-data.mjs`. Jangan diubah dengan tangan.

Daftar ini memuat semua kontrol dan dokumen yang **mungkin** berlaku. Jumlah pastinya mengikuti jawaban Profil Audit klien, jadi pakai daftar di aplikasi untuk klien sungguhan.

## Pertanyaan yang Dijawab Sebelum Bertemu Klien

| Bagian | Pertanyaan | Petunjuk | Diisi oleh |
|---|---|---|---|
| A. Klien | Nama badan hukum | Sesuai akta. Contoh: PT Contoh Pay Indonesia | Konsultan |
| A. Klien | Nomor perjanjian | Nomor PKS atau surat penugasan | Konsultan |
| A. Klien | Nomor dan tanggal surat izin | Baca surat dari regulator, jangan mengandalkan situs klien | Konsultan |
| A. Klien | Sistem yang diaudit | Contoh: payment gateway produksi, DC Jakarta, DRC Surabaya | Konsultan |
| A. Klien | Di luar lingkup | Tulis alasannya. Jika tidak ada, tulis Tidak ada | Konsultan |
| B. Jenis audit | Jenis audit | Satu pilihan. Audit umum dipakai jika paket regulatornya belum ada | Konsultan |
| B. Jenis audit | Tambah pemeriksaan SNAP? | Ya jika klien punya Open API Pembayaran yang ikut diaudit | Konsultan |
| C. Kondisi klien | Paket aktivitas di surat BI | Menentukan pasal dan angka minimum. Tidak yakin? Tanya Lead | Konsultan |
| C. Kondisi klien | Klasifikasi PSP | Menentukan jadwal self-assessment TIKMI | Konsultan |
| C. Kondisi klien | Sudah punya rating TIKMI dari BI? | Belum + ada pengembangan = angka minimum Juknis berlaku | Konsultan |
| C. Kondisi klien | Layanan didukung sistem informasi? | Penting untuk paket 3. Paket 1 dan 2 pilih Ya | Konsultan |
| C. Kondisi klien | Ada pengembangan pada periode audit? | Produk, aktivitas, kerja sama, atau infrastruktur baru | Konsultan |
| C. Kondisi klien | Ada akses baru ke Sumber Dana? | Contoh: kanal atau instrumen pembayaran baru | Konsultan |
| C. Kondisi klien | Memfasilitasi dana merchant? | Dana hasil pembayaran lewat rekening klien dulu | Konsultan |
| C. Kondisi klien | Menyediakan sub-account merchant? | Hanya relevan untuk paket 1 | Konsultan |
| C. Kondisi klien | Menerbitkan uang elektronik? | Saldo pengguna disimpan di klien | Konsultan |
| C. Kondisi klien | Punya agen LKD? | Layanan Keuangan Digital lewat agen | Konsultan |
| C. Kondisi klien | Menerbitkan kartu ATM, debit, atau kredit? | Termasuk kartu prabayar berbasis chip? Tanya Lead | Konsultan |
| C. Kondisi klien | Menyimpan data instrumen pembayaran? | Contoh: kartu atau rekening tersimpan di aplikasi | Konsultan |
| C. Kondisi klien | Menyediakan layanan digital? | Contoh: mobile banking atau internet banking | Konsultan |
| C. Kondisi klien | Modal inti Rp50 miliar atau lebih? | Menentukan kewajiban DRC | Konsultan |
| C. Kondisi klien | Penugasan bank umum | Kaji ulang ekstern wajib minimal sekali dalam 3 tahun | Konsultan |
| C. Kondisi klien | Memakai vendor atau mitra? | Cloud, core system, switching, penyelenggara penunjang | Konsultan |
| C. Kondisi klien | Memakai model AI? | Termasuk AI di dalam FDS, eKYC, atau produk vendor | Konsultan |
| C. Kondisi klien | Memakai server atau cloud pihak ketiga? | Menentukan syarat sertifikat dan kantor penyedia | Konsultan |
| C. Kondisi klien | Menjalankan kliring derivatif? | Perlu pemberitahuan ke OJK | Konsultan |
| D. Jika SNAP diperiksa | Peran klien dalam SNAP | Dua peran? Buat dua salinan kertas kerja, satu per peran | Konsultan |
| D. Jika SNAP diperiksa | Tujuan audit SNAP | Persiapan rekomendasi menambah pemeriksaan berkas ASPI | Konsultan |
| D. Jika SNAP diperiksa | Klien menatausahakan sumber dana? | Ya jika saldo atau rekening Konsumen ada di klien | Konsultan |
| D. Jika SNAP diperiksa | Bekerja sama dengan pihak asing? | Lihat pemilik mitra, bukan hanya alamat kantornya | Konsultan |
| E. Waktu dan tingkat pengujian | Tahap operasi | Belum ada transaksi nyata = Pra-operasional | Konsultan |
| E. Waktu dan tingkat pengujian | Tingkat pengujian | Pra-operasional memakai Uji desain saja | Konsultan |
| E. Waktu dan tingkat pengujian | Awal periode audit | Tanggal, contoh 01/01/2026 | Konsultan |
| E. Waktu dan tingkat pengujian | Akhir periode audit | Tanggal, contoh 31/12/2026 | Konsultan |
| E. Waktu dan tingkat pengujian | Batas penerimaan bukti | Bukti setelah tanggal ini dibahas dengan Lead | Konsultan |
| F. Tim | Lead Auditor | Pilih dari tab Referensi | Konsultan |
| F. Tim | Auditor 1 | Pilih dari tab Referensi | Konsultan |
| F. Tim | Auditor 2 (boleh kosong) | Boleh kosong | Konsultan |
| F. Tim | Auditor 3 (boleh kosong) | Boleh kosong | Konsultan |
| F. Tim | QA independen | Tidak boleh ikut mengerjakan audit ini | Konsultan |
| F. Tim | Penandatangan laporan | Project Director atau pejabat berwenang | Konsultan |
| G. Independensi | Capio memberi jasa lain dalam 24 bulan? | ISO, pentest, SOP, konsultasi, pengembangan | Konsultan |
| G. Independensi | Rincian jasa dan pengamanannya | Tulis jasa, tahun, tim, dan pemisahannya. Jika tidak ada, tulis Tidak ada | Konsultan |
| G. Independensi | Capio membangun kontrol yang akan diaudit? | Ya = lingkup harus diubah atau penugasan ditolak | Konsultan |
| H. Persetujuan Lead | Penugasan diterima? | Diputuskan Project Director dan Lead | Lead |
| H. Persetujuan Lead | Lingkup dan kriteria disetujui? | Cek surat izin, paket, peran, dan sistem | Lead |
| H. Persetujuan Lead | Tanggal persetujuan |  | Lead |
| H. Persetujuan Lead | Tanggal cek ulang regulasi di laman resmi | Pastikan tidak ada perubahan sejak kontrol ini divalidasi | Lead |

## BI PJP tahunan

Paling banyak 87 kontrol dan 70 jenis dokumen, belum termasuk tambahan SNAP.

Contoh dari uji pustaka: 65 kontrol dan 62 dokumen (tahunan); 70 kontrol dan 66 dokumen (tahunan_semua_produk); 93 kontrol dan 78 dokumen (tahunan_snap).

Pertanyaan yang mengubah lingkup: Paket aktivitas di surat BI; Klasifikasi PSP; Sudah punya rating TIKMI dari BI?; Layanan didukung sistem informasi?; Ada pengembangan pada periode audit?; Ada akses baru ke Sumber Dana?; Memfasilitasi dana merchant?; Menyediakan sub-account merchant?; Menerbitkan uang elektronik?; Punya agen LKD?; Menerbitkan kartu ATM, debit, atau kredit?; Menyimpan data instrumen pembayaran?; Memakai vendor atau mitra?; Memakai model AI?

| Sesi | Kontrol | Dokumen yang disiapkan |
|---|---|---|
| 1. Direksi dan Kepatuhan | A01, A02, A03, A04, A05, B01, B02, B03, B04, B05, B06, B07, B08, C01, C02, C05, D01, D02, D12, D13, F05, F06, I01, I02, I04, X07 | Surat izin atau penetapan paket aktivitas dari BI (BKT-001); Daftar produk dan aktivitas yang berjalan (BKT-002); Akta terakhir, susunan pengurus, dan struktur kepemilikan (BKT-003); Tanda terima semua laporan ke BI selama periode audit (BKT-004); Struktur organisasi, SK penunjukan, dan uraian tugas (BKT-005); SBP, RBSP, dan surat persetujuan RBSP (BKT-006); Kertas kerja self-assessment TIKMI dan data sumbernya (BKT-007); Risalah rapat Direksi dan Komisaris tentang risiko TI (BKT-008); Kebijakan manajemen risiko, termasuk limit dan toleransi (BKT-015); Daftar kebijakan dan SOP TI, beserta dokumen yang disahkan (BKT-009); Matriks kompetensi dan sertifikat personel (BKT-010); Laporan audit internal atau kaji ulang independen (BKT-011); Laporan audit TI periode lalu dan bukti pendaftaran auditornya (BKT-012); Laporan audit KKS dan bukti pendaftaran auditornya (BKT-013); Register temuan lama dan bukti penutupannya (BKT-014); Risk register siber dan bukti mitigasi (BKT-016); Rencana strategis, kebijakan, standar, dan prosedur KKS (BKT-019); Hasil pengukuran kematangan KKS dan identifikasi IIV (BKT-020); Program budaya KKS, daftar hadir, dan hasil evaluasi (BKT-031); Bukti pemeriksaan latar belakang dan perjanjian kerahasiaan (BKT-032); Persetujuan pengembangan dan surat lain dari BI (BKT-047); Log deployment, tiket perubahan, dan bukti UAT (BKT-045); Laporan realisasi pengembangan (BKT-048); Laporan pentest, bukti retest, dan pendaftaran penguji (BKT-030) |
| 2. Operasional TI | C03, E04, E05, E06, E07, E08, E09, F01, F02, F03, F04, X01, X02, X03, X04 | Analisis dampak bisnis (BIA) yang disetujui (BKT-017); Inventaris sistem dan aset, serta diagram arsitektur (BKT-043); BCP dan DRP yang disahkan (BKT-039); Kontrak, lokasi, dan spesifikasi DC dan DRC (BKT-040); Berita acara uji DRP: waktu, lokasi, RTO, dan RPO aktual (BKT-041); Riwayat backup dan berita acara uji restore (BKT-042); Register insiden siber dan gangguan, atau pernyataan nihil (BKT-036); Bukti notifikasi, laporan, dan progres insiden ke BI (BKT-037); Laporan pemantauan transaksi, kapasitas, dan ketersediaan (BKT-044); Log deployment, tiket perubahan, dan bukti UAT (BKT-045); Standar pengembangan aman dan hasil pemindaian kode (BKT-046) |
| 3. Keamanan | C04, D03, D04, D05, D06, D08, D09, D10, D11, D14, D15, E01, E02, E03, E10, F07, F08, X05, X08, D16, D17, E11 | Indikator ambang batas dan catatan pelampauannya (BKT-018); Konfigurasi log, dashboard pemantauan, dan sampel peringatan (BKT-029); Matriks akses dan ekspor akun aktif dari sistem (BKT-021); Tiket pemberian, perubahan, dan pencabutan akses (BKT-022); Daftar pegawai dan vendor yang keluar atau pindah dari SDM (BKT-023); Konfigurasi otentikasi dan daftar akun istimewa (BKT-024); Klasifikasi data, standar enkripsi, dan bukti pengelolaan kunci (BKT-025); Aturan firewall aktif dan laporan antimalware (BKT-027); Hasil pemindaian kerentanan dan log patch (BKT-028); Laporan pentest, bukti retest, dan pendaftaran penguji (BKT-030); Daftar model AI, dokumentasi, dan hasil pengujiannya (BKT-033); Hasil evaluasi tahunan atas proteksi KKS (BKT-034); Rencana penanganan insiden dan SK tim tanggap insiden (BKT-035); Tanda terima semua laporan ke BI selama periode audit (BKT-004); Register insiden siber dan gangguan, atau pernyataan nihil (BKT-036); Bukti notifikasi, laporan, dan progres insiden ke BI (BKT-037); Laporan simulasi insiden siber (BKT-038); Laporan audit TI periode lalu dan bukti pendaftaran auditornya (BKT-012); Persetujuan pengembangan dan surat lain dari BI (BKT-047); Log deployment, tiket perubahan, dan bukti UAT (BKT-045); Aturan FDS, log peringatan, dan keputusannya (BKT-050); Laporan pemantauan transaksi, kapasitas, dan ketersediaan (BKT-044); Daftar kebijakan dan SOP TI, beserta dokumen yang disahkan (BKT-009); Analisis serangan siber dan kode jahat, serta hasil uji sistem deteksi (BKT-096); Laporan evaluasi dan pelajaran dari insiden, disampaikan ke manajemen (BKT-097); Risalah rapat Direksi dan Komisaris tentang risiko TI (BKT-008) |
| 4. Produk, Vendor, dan Hukum | D07, G01, G02, G03, G04, G05, G06, G07, H01, H02, H03, I03, I05, X06, G08, G09, G10, G11, G12, H04, H05, I06, I07, I08 | Inventaris data pribadi, kebijakan, dan bukti pelaksanaannya (BKT-026); Populasi transaksi dan log dari awal sampai setelmen (BKT-049); Aturan FDS, log peringatan, dan keputusannya (BKT-050); Laporan rekonsiliasi, setelmen, dan mutasi bank (BKT-051); Rekening dana merchant dan bukti pencairannya (BKT-052); Daftar sub-account merchant dan hasil pemantauannya (BKT-053); Register pengaduan dan bukti penyelesaian (BKT-054); Kebijakan dan prosedur pelindungan konsumen (BKT-059); Hasil asesmen atau uji tuntas pihak ketiga (BKT-055); Perjanjian kerja sama dan SLA pihak ketiga (BKT-056); Evaluasi berkala pihak ketiga dan tindak lanjutnya (BKT-057); Kebijakan APU PPT dan sampel pelaksanaannya (BKT-058); Pengelolaan uang elektronik: identitas pengguna, isi ulang, dan basis data transaksi (BKT-098); Uji tuntas, sertifikat, perjanjian, dan evaluasi agen LKD (BKT-099); Prosedur kartu, spesifikasi chip dan PIN, serta log transaction alert (BKT-100); Prosedur dan sampel pengembalian dana (BKT-101); Laporan audit sistem informasi dan BCP Penyelenggara Penunjang (BKT-102); Kontrak atau syarat dan ketentuan dengan Pengguna Jasa (BKT-103); RIPLAY atau syarat dan ketentuan produk (BKT-085); Rencana edukasi, realisasi edukasi, dan laporan pengaduan triwulanan ke BI (BKT-104); Kebijakan fraud dan penilaian dampak data Pengguna Jasa (BKT-105) |

Yang belum tercakup:

- Aturan khusus produk, seperti QRIS dan BI-FAST, belum dipetakan menjadi kontrol. Lead menambahkannya jika klien menjalankan produk itu.
- PBI 10/2025 dan PBI 2/2024 (aturan induk) belum dibaca. Kontrol memakai aturan pelaksananya.
- PBI 10/2024 (APU PPT) dan PBI 10/2026 (data dan fraud) belum dibaca per pasal: kontrol I03 dan I08.
- PADG 32/2026 (pelindungan konsumen) baru dibaca lewat ringkasan. Batas self-assessment pelindungan konsumen belum ditemukan.
- Khusus pemeriksaan SNAP: Pedoman Rekomendasi ASPI v1.1.0 (Agustus 2026) belum dibaca. Kontrol S21 dan S22 memakai v1.0. Aturan SNAP lain dibaca lewat ringkasan atau salinan.

## BI PJP perubahan sistem

Paling banyak 35 kontrol dan 37 jenis dokumen, belum termasuk tambahan SNAP.

Contoh dari uji pustaka: 35 kontrol dan 37 dokumen (perubahan).

Pertanyaan yang mengubah lingkup: Paket aktivitas di surat BI; Sudah punya rating TIKMI dari BI?

| Sesi | Kontrol | Dokumen yang disiapkan |
|---|---|---|
| 1. Direksi dan Kepatuhan | X07, P01, P02, P03, P04, P05, P06, P24, P27 | Struktur organisasi, SK penunjukan, dan uraian tugas (BKT-005); Matriks kompetensi dan sertifikat personel (BKT-010); Dokumen model bisnis, alur transaksi, dan rekomendasi otoritas (BKT-077); Rincian perubahan infrastruktur dan topologi akhir (BKT-084); Analisis klasifikasi pengembangan: kompleks atau standar (BKT-078); SBP, RBSP, dan surat persetujuan RBSP (BKT-006); Persetujuan pengembangan dan surat lain dari BI (BKT-047); Surat rekomendasi ASPI untuk Penyedia dan setiap Pengguna Layanan (BKT-064); Jadwal implementasi, log aktivasi, dan catatan transaksi di target (BKT-081); Asesmen dampak pengembangan terhadap manajemen risiko (BKT-079); Risk register siber dan bukti mitigasi (BKT-016); Register temuan lama dan bukti penutupannya (BKT-014); Laporan realisasi pengembangan (BKT-048) |
| 2. Operasional TI | X01, X02, X03, X04, P15, P17, P19, P20, P25, P26 | Kontrak, lokasi, dan spesifikasi DC dan DRC (BKT-040); Berita acara uji DRP: waktu, lokasi, RTO, dan RPO aktual (BKT-041); BCP dan DRP yang disahkan (BKT-039); Laporan pemantauan transaksi, kapasitas, dan ketersediaan (BKT-044); Riwayat backup dan berita acara uji restore (BKT-042); Konfigurasi sistem target: akses, enkripsi, log, dan jaringan (BKT-080); Daftar kebijakan dan SOP TI, beserta dokumen yang disahkan (BKT-009); Matriks kompetensi dan sertifikat personel (BKT-010); Berita acara uji failover, failback, dan restore di target (BKT-082); Berita acara UAT yang ditandatangani (BKT-083); Rincian perubahan infrastruktur dan topologi akhir (BKT-084); Inventaris sistem dan aset, serta diagram arsitektur (BKT-043) |
| 3. Keamanan | X05, X08, P09, P11, P12, P13, P14, P16, P18, P22, P23 | Aturan FDS, log peringatan, dan keputusannya (BKT-050); Laporan pemantauan transaksi, kapasitas, dan ketersediaan (BKT-044); Daftar kebijakan dan SOP TI, beserta dokumen yang disahkan (BKT-009); Konfigurasi otentikasi dan daftar akun istimewa (BKT-024); Rencana penanganan insiden dan SK tim tanggap insiden (BKT-035); Evaluasi berkala pihak ketiga dan tindak lanjutnya (BKT-057); Konfigurasi sistem target: akses, enkripsi, log, dan jaringan (BKT-080); Klasifikasi data, standar enkripsi, dan bukti pengelolaan kunci (BKT-025); Rincian perubahan infrastruktur dan topologi akhir (BKT-084); Populasi transaksi dan log dari awal sampai setelmen (BKT-049); Konfigurasi log, dashboard pemantauan, dan sampel peringatan (BKT-029); Perjanjian kerja sama dan SLA pihak ketiga (BKT-056); Hasil asesmen atau uji tuntas pihak ketiga (BKT-055); Laporan pentest, bukti retest, dan pendaftaran penguji (BKT-030) |
| 4. Produk, Vendor, dan Hukum | X06, P07, P08, P10, P21 | Laporan rekonsiliasi, setelmen, dan mutasi bank (BKT-051); Rekening dana merchant dan bukti pencairannya (BKT-052); Perjanjian kerja sama dan SLA pihak ketiga (BKT-056); Hasil asesmen atau uji tuntas pihak ketiga (BKT-055); Kebijakan dan prosedur pelindungan konsumen (BKT-059); RIPLAY atau syarat dan ketentuan produk (BKT-085); Berita acara uji failover, failback, dan restore di target (BKT-082); Aturan FDS, log peringatan, dan keputusannya (BKT-050) |

Yang belum tercakup:

- Aturan khusus produk, seperti QRIS dan BI-FAST, belum dipetakan menjadi kontrol. Lead menambahkannya jika klien menjalankan produk itu.
- PBI 10/2025 dan PBI 2/2024 (aturan induk) belum dibaca. Kontrol memakai aturan pelaksananya.
- PADG 32/2026 (pelindungan konsumen) baru dibaca lewat ringkasan. Batas self-assessment pelindungan konsumen belum ditemukan.
- Khusus pemeriksaan SNAP: Pedoman Rekomendasi ASPI v1.1.0 (Agustus 2026) belum dibaca. Kontrol S21 dan S22 memakai v1.0. Aturan SNAP lain dibaca lewat ringkasan atau salinan.

## SNAP saja

Paling banyak 32 kontrol dan 32 jenis dokumen.

Contoh dari uji pustaka: 19 kontrol dan 19 dokumen (snap).

| Sesi | Kontrol | Dokumen yang disiapkan |
|---|---|---|
| 1. Direksi dan Kepatuhan | S05, S06, S07, S10, S17, S21, T09, T10 | SOP pengembangan, perubahan, dan pemeliharaan Open API (BKT-063); Surat rekomendasi ASPI untuk Penyedia dan setiap Pengguna Layanan (BKT-064); Daftar Open API Pembayaran: kategori, versi SNAP, dan mitra (BKT-060); Surat komitmen SNAP dari Direksi dan persetujuan atau laporan ke BI (BKT-065); Persetujuan pengembangan dan surat lain dari BI (BKT-047); Laporan triwulanan penambahan Pengguna Layanan ke BI (BKT-068); Struktur organisasi, SK penunjukan, dan uraian tugas (BKT-005); Inventaris data pribadi, kebijakan, dan bukti pelaksanaannya (BKT-026); Berkas ASPI: surat permohonan, surat pernyataan, matriks SOP, dan surat kuasa (BKT-106); Hasil uji Developer Site SNAP, skenario positif dan negatif (BKT-061); Berita acara uji fungsionalitas internal dan dengan mitra (BKT-062); Daftar kebijakan dan SOP TI, beserta dokumen yang disahkan (BKT-009); Laporan audit berkala implementasi SNAP (BKT-075) |
| 2. Operasional TI | S03, S04, S18, S19, T08 | Hasil uji Developer Site SNAP, skenario positif dan negatif (BKT-061); Daftar Open API Pembayaran: kategori, versi SNAP, dan mitra (BKT-060); Berita acara uji fungsionalitas internal dan dengan mitra (BKT-062); Laporan pemantauan transaksi, kapasitas, dan ketersediaan (BKT-044); Evaluasi berkala pihak ketiga dan tindak lanjutnya (BKT-057); SOP pengembangan, perubahan, dan pemeliharaan Open API (BKT-063); Berita acara uji DRP: waktu, lokasi, RTO, dan RPO aktual (BKT-041); Riwayat backup dan berita acara uji restore (BKT-042); Kontrak, lokasi, dan spesifikasi DC dan DRC (BKT-040) |
| 3. Keamanan | S13, S14, S15, T01, T02, T03, T04, T05, T06, T07 | Alur dan catatan persetujuan serta pencabutan Konsumen (BKT-069); Kontrak Penyedia dan Pengguna Layanan (BKT-067); Register kebocoran data dan transaksi tidak wajar, atau pernyataan nihil (BKT-070); Bukti notifikasi, laporan, dan progres insiden ke BI (BKT-037); Aturan FDS, log peringatan, dan keputusannya (BKT-050); Konfigurasi TLS semua endpoint Open API (BKT-071); Konfigurasi token, signature, header, dan API gateway (BKT-072); Prosedur dan catatan pengelolaan kunci (BKT-073); Konfigurasi WAF, firewall, dan daftar IP (BKT-074) |
| 4. Produk, Vendor, dan Hukum | S01, S02, S08, S09, S11, S12, S16, S20, S22 | Daftar Open API Pembayaran: kategori, versi SNAP, dan mitra (BKT-060); Surat rekomendasi ASPI untuk Penyedia dan setiap Pengguna Layanan (BKT-064); Kontrak Penyedia dan Pengguna Layanan (BKT-067); SOP dan hasil asesmen kelayakan Pengguna Layanan (BKT-066); Konfigurasi token, signature, header, dan API gateway (BKT-072); Populasi transaksi dan log dari awal sampai setelmen (BKT-049); Alur dan catatan persetujuan serta pencabutan Konsumen (BKT-069); Register pengaduan dan bukti penyelesaian (BKT-054); Persetujuan kerja sama dengan pihak asing (BKT-076); Kontrak dengan Pengembang sistem Open API (BKT-107); Berkas ASPI: surat permohonan, surat pernyataan, matriks SOP, dan surat kuasa (BKT-106) |

Yang belum tercakup:

- Khusus pemeriksaan SNAP: Pedoman Rekomendasi ASPI v1.1.0 (Agustus 2026) belum dibaca. Kontrol S21 dan S22 memakai v1.0. Aturan SNAP lain dibaca lewat ringkasan atau salinan.

## OJK kliring kripto

Paling banyak 39 kontrol dan 44 jenis dokumen, belum termasuk tambahan SNAP.

Contoh dari uji pustaka: 38 kontrol dan 44 dokumen (kliring).

Pertanyaan yang mengubah lingkup: Memakai server atau cloud pihak ketiga?; Menjalankan kliring derivatif?

| Sesi | Kontrol | Dokumen yang disiapkan |
|---|---|---|
| 1. Direksi dan Kepatuhan | K01, K02, K03, K16, K17, K22, U12, K23, K24, K27 | Tanda daftar PSE (BKT-086); Bukti kepemilikan dan kendali sistem: akun utama, kode sumber, dan kontrak (BKT-089); Perjanjian integrasi dan log koneksi dengan bursa, kliring, dan pihak lain (BKT-090); Peraturan, tata tertib, atau trading rules, dan persetujuan regulator (BKT-087); Laporan audit TI periode lalu dan bukti pendaftaran auditornya (BKT-012); Register temuan lama dan bukti penutupannya (BKT-014); Persetujuan regulator atas sistem dan perubahannya (BKT-088); Log deployment, tiket perubahan, dan bukti UAT (BKT-045); Risk register siber dan bukti mitigasi (BKT-016); Kebijakan manajemen risiko, termasuk limit dan toleransi (BKT-015); Risalah rapat Direksi dan Komisaris tentang risiko TI (BKT-008); Struktur organisasi, SK penunjukan, dan uraian tugas (BKT-005); Laporan audit internal atau kaji ulang independen (BKT-011); Tanda terima laporan dan notifikasi ke OJK (BKT-108) |
| 2. Operasional TI | K05, K07, K08, K09, K10, K12, U04, U05, U09, U10 | Perjanjian integrasi dan log koneksi dengan bursa, kliring, dan pihak lain (BKT-090); Laporan pemantauan transaksi, kapasitas, dan ketersediaan (BKT-044); BCP dan DRP yang disahkan (BKT-039); Analisis dampak bisnis (BIA) yang disetujui (BKT-017); Kontrak, lokasi, dan spesifikasi DC dan DRC (BKT-040); Sertifikat ISO 27001, 27017, dan 27018 penyedia cloud (BKT-093); Aturan firewall aktif dan laporan antimalware (BKT-027); Laporan pentest, bukti retest, dan pendaftaran penguji (BKT-030); Hasil pemindaian kerentanan dan log patch (BKT-028); Kebijakan retensi, konfigurasi penyimpanan, dan sampel data lama (BKT-091); Inventaris sistem dan aset, serta diagram arsitektur (BKT-043); Log deployment, tiket perubahan, dan bukti UAT (BKT-045); Standar pengembangan aman dan hasil pemindaian kode (BKT-046); Berita acara uji DRP: waktu, lokasi, RTO, dan RPO aktual (BKT-041); Riwayat backup dan berita acara uji restore (BKT-042) |
| 3. Keamanan | K06, K11, K13, K14, U01, U02, U03, U06, U07, U08, K26 | Matriks akses dan ekspor akun aktif dari sistem (BKT-021); Konfigurasi otentikasi dan daftar akun istimewa (BKT-024); Kebijakan retensi, konfigurasi penyimpanan, dan sampel data lama (BKT-091); Konfigurasi log, dashboard pemantauan, dan sampel peringatan (BKT-029); Sertifikat ISO 27001, ruang lingkup, dan SoA (BKT-092); Daftar Open API Pembayaran: kategori, versi SNAP, dan mitra (BKT-060); Prosedur dan catatan pengelolaan kunci (BKT-073); Tiket pemberian, perubahan, dan pencabutan akses (BKT-022); Daftar pegawai dan vendor yang keluar atau pindah dari SDM (BKT-023); Hasil pemindaian kerentanan dan log patch (BKT-028); Laporan pentest, bukti retest, dan pendaftaran penguji (BKT-030); Laporan pemantauan transaksi, kapasitas, dan ketersediaan (BKT-044); Register insiden siber dan gangguan, atau pernyataan nihil (BKT-036); Rencana penanganan insiden dan SK tim tanggap insiden (BKT-035); Inventaris data pribadi, kebijakan, dan bukti pelaksanaannya (BKT-026); Klasifikasi data, standar enkripsi, dan bukti pengelolaan kunci (BKT-025); Perjanjian kerja sama dan SLA pihak ketiga (BKT-056) |
| 4. Produk, Vendor, dan Hukum | K04, K15, K18, K19, K20, K21, U11, K25 | Populasi transaksi dan log dari awal sampai setelmen (BKT-049); Laporan rekonsiliasi, setelmen, dan mutasi bank (BKT-051); Perjanjian kerja sama dan SLA pihak ketiga (BKT-056); Rekening terpisah, mutasi, dan konfirmasi bank (BKT-095); Peraturan, tata tertib, atau trading rules, dan persetujuan regulator (BKT-087); Perjanjian integrasi dan log koneksi dengan bursa, kliring, dan pihak lain (BKT-090); Evaluasi berkala pihak ketiga dan tindak lanjutnya (BKT-057) |

Yang belum tercakup:

- Hanya lembaga kliring. Bursa, kustodian, dan pedagang kripto belum punya kontrol.

## Bappebti emas digital

Paling banyak 29 kontrol dan 35 jenis dokumen, belum termasuk tambahan SNAP.

Contoh dari uji pustaka: 29 kontrol dan 35 dokumen (emas).

Pertanyaan yang mengubah lingkup: Memakai server atau cloud pihak ketiga?

| Sesi | Kontrol | Dokumen yang disiapkan |
|---|---|---|
| 1. Direksi dan Kepatuhan | M01, M02, M13, U12, M17 | Persetujuan regulator atas sistem dan perubahannya (BKT-088); Log deployment, tiket perubahan, dan bukti UAT (BKT-045); Peraturan, tata tertib, atau trading rules, dan persetujuan regulator (BKT-087); Sertifikat ISO 27001, ruang lingkup, dan SoA (BKT-092); Risk register siber dan bukti mitigasi (BKT-016); Kebijakan manajemen risiko, termasuk limit dan toleransi (BKT-015); Akta terakhir, susunan pengurus, dan struktur kepemilikan (BKT-003) |
| 2. Operasional TI | M03, M05, M06, M07, M08, M10, U04, U05, U09, U10 | Perjanjian integrasi dan log koneksi dengan bursa, kliring, dan pihak lain (BKT-090); Laporan pemantauan transaksi, kapasitas, dan ketersediaan (BKT-044); BCP dan DRP yang disahkan (BKT-039); Log deployment, tiket perubahan, dan bukti UAT (BKT-045); Kontrak, lokasi, dan spesifikasi DC dan DRC (BKT-040); Perjanjian kerja sama dan SLA pihak ketiga (BKT-056); Aturan firewall aktif dan laporan antimalware (BKT-027); Laporan pentest, bukti retest, dan pendaftaran penguji (BKT-030); Hasil pemindaian kerentanan dan log patch (BKT-028); Kebijakan retensi, konfigurasi penyimpanan, dan sampel data lama (BKT-091); Inventaris sistem dan aset, serta diagram arsitektur (BKT-043); Standar pengembangan aman dan hasil pemindaian kode (BKT-046); Berita acara uji DRP: waktu, lokasi, RTO, dan RPO aktual (BKT-041); Riwayat backup dan berita acara uji restore (BKT-042) |
| 3. Keamanan | M04, M09, M12, U01, U02, U03, U06, U07, U08 | Matriks akses dan ekspor akun aktif dari sistem (BKT-021); Konfigurasi otentikasi dan daftar akun istimewa (BKT-024); Kebijakan retensi, konfigurasi penyimpanan, dan sampel data lama (BKT-091); Konfigurasi log, dashboard pemantauan, dan sampel peringatan (BKT-029); Daftar Open API Pembayaran: kategori, versi SNAP, dan mitra (BKT-060); Prosedur dan catatan pengelolaan kunci (BKT-073); Konfigurasi WAF, firewall, dan daftar IP (BKT-074); Tiket pemberian, perubahan, dan pencabutan akses (BKT-022); Daftar pegawai dan vendor yang keluar atau pindah dari SDM (BKT-023); Hasil pemindaian kerentanan dan log patch (BKT-028); Laporan pentest, bukti retest, dan pendaftaran penguji (BKT-030); Laporan pemantauan transaksi, kapasitas, dan ketersediaan (BKT-044); Register insiden siber dan gangguan, atau pernyataan nihil (BKT-036); Rencana penanganan insiden dan SK tim tanggap insiden (BKT-035) |
| 4. Produk, Vendor, dan Hukum | M11, M14, M15, U11, M16 | Sertifikat ISO 27001, 27017, dan 27018 penyedia cloud (BKT-093); Buku order dan catatan transaksi pelanggan (BKT-094); Populasi transaksi dan log dari awal sampai setelmen (BKT-049); Perjanjian kerja sama dan SLA pihak ketiga (BKT-056); Evaluasi berkala pihak ketiga dan tindak lanjutnya (BKT-057); Kebijakan APU PPT dan sampel pelaksanaannya (BKT-058) |

Yang belum tercakup:

- Hanya emas digital. SPA dan produk Bappebti lain belum punya kontrol.

## OJK BPR/BPRS

Paling banyak 41 kontrol dan 46 jenis dokumen, belum termasuk tambahan SNAP.

Contoh dari uji pustaka: 41 kontrol dan 46 dokumen (bpr_digital); 34 kontrol dan 42 dokumen (bpr_kecil).

Pertanyaan yang mengubah lingkup: Menyediakan layanan digital?; Modal inti Rp50 miliar atau lebih?; Memakai vendor atau mitra?

| Sesi | Kontrol | Dokumen yang disiapkan |
|---|---|---|
| 1. Direksi dan Kepatuhan | R01, R02, R03, R04, R05, R18, R25, R28, R34, R35, R36, R37, R38, R40 | Struktur organisasi, SK penunjukan, dan uraian tugas (BKT-005); Risalah rapat Direksi dan Komisaris tentang risiko TI (BKT-008); Daftar kebijakan dan SOP TI, beserta dokumen yang disahkan (BKT-009); Dokumen arsitektur TI dan rencana strategis TI (BKT-110); Inventaris sistem dan aset, serta diagram arsitektur (BKT-043); Risk register siber dan bukti mitigasi (BKT-016); Kebijakan manajemen risiko, termasuk limit dan toleransi (BKT-015); Bukti pemeriksaan latar belakang dan perjanjian kerahasiaan (BKT-032); Program budaya KKS, daftar hadir, dan hasil evaluasi (BKT-031); Rencana penanganan insiden dan SK tim tanggap insiden (BKT-035); Kertas kerja penilaian maturitas keamanan siber posisi 31 Desember (BKT-115); Laporan audit internal atau kaji ulang independen (BKT-011); Evaluasi berkala pihak ketiga dan tindak lanjutnya (BKT-057); Pedoman, rencana tahunan, dan program audit intern TI (BKT-116); Perjanjian kerja sama dan SLA pihak ketiga (BKT-056); Tanda terima laporan dan notifikasi ke OJK (BKT-108); Register temuan lama dan bukti penutupannya (BKT-014); Log deployment, tiket perubahan, dan bukti UAT (BKT-045) |
| 2. Operasional TI | R06, R07, R08, R09, R10, R11, R12, R13, R14, R17 | Log deployment, tiket perubahan, dan bukti UAT (BKT-045); Dokumentasi dan konfigurasi Aplikasi Inti Perbankan (BKT-111); Konfigurasi log, dashboard pemantauan, dan sampel peringatan (BKT-029); Log proses akhir hari dan backup harian (BKT-112); Laporan rekonsiliasi, setelmen, dan mutasi bank (BKT-051); Riwayat backup dan berita acara uji restore (BKT-042); Kebijakan retensi, konfigurasi penyimpanan, dan sampel data lama (BKT-091); Kontrak, lokasi, dan spesifikasi DC dan DRC (BKT-040); Perjanjian kerja sama dan SLA pihak ketiga (BKT-056); BCP dan DRP yang disahkan (BKT-039); Analisis dampak bisnis (BIA) yang disetujui (BKT-017); Berita acara uji DRP: waktu, lokasi, RTO, dan RPO aktual (BKT-041); Log akses dan pemeriksaan ruang server (BKT-113) |
| 3. Keamanan | R15, R16, R19, R20, R21, R22, R23, R24, R26, R27, R39 | Matriks akses dan ekspor akun aktif dari sistem (BKT-021); Tiket pemberian, perubahan, dan pencabutan akses (BKT-022); Daftar pegawai dan vendor yang keluar atau pindah dari SDM (BKT-023); Konfigurasi otentikasi dan daftar akun istimewa (BKT-024); Hasil pemindaian kerentanan dan log patch (BKT-028); Aturan firewall aktif dan laporan antimalware (BKT-027); Klasifikasi data, standar enkripsi, dan bukti pengelolaan kunci (BKT-025); Konfigurasi log, dashboard pemantauan, dan sampel peringatan (BKT-029); Kebijakan retensi, konfigurasi penyimpanan, dan sampel data lama (BKT-091); Dokumentasi dan konfigurasi Aplikasi Inti Perbankan (BKT-111); Konfigurasi dan laporan DLP di endpoint dan gateway (BKT-120); Inventaris sistem dan aset, serta diagram arsitektur (BKT-043); Rencana penanganan insiden dan SK tim tanggap insiden (BKT-035); Laporan pentest, bukti retest, dan pendaftaran penguji (BKT-030); Laporan uji keamanan siber berbasis skenario (BKT-114); Laporan simulasi insiden siber (BKT-038); Register insiden siber dan gangguan, atau pernyataan nihil (BKT-036); Tanda terima laporan dan notifikasi ke OJK (BKT-108) |
| 4. Produk, Vendor, dan Hukum | R29, R30, R31, R32, R33, R41 | Hasil asesmen atau uji tuntas pihak ketiga (BKT-055); Perjanjian kerja sama dan SLA pihak ketiga (BKT-056); Evaluasi berkala pihak ketiga dan tindak lanjutnya (BKT-057); Tanda terima laporan dan notifikasi ke OJK (BKT-108); Perjanjian kode sumber dan jaminan keberlangsungan aplikasi (BKT-117); Berita acara uji DRP: waktu, lokasi, RTO, dan RPO aktual (BKT-041); Kebijakan pengelolaan data, kualitas data, dan pangkalan data (BKT-118); Inventaris data pribadi, kebijakan, dan bukti pelaksanaannya (BKT-026); Daftar produk dan aktivitas yang berjalan (BKT-002) |

Yang belum tercakup:

- POJK 34/2025 baru dibaca lewat ringkasan. Titik awal laporan insiden 7 hari kerja perlu dicek di Pasal 46.

## OJK bank umum

Paling banyak 43 kontrol dan 41 jenis dokumen, belum termasuk tambahan SNAP.

Contoh dari uji pustaka: 37 kontrol dan 40 dokumen (bank_audit); 8 kontrol dan 9 dokumen (bank_kaji).

Pertanyaan yang mengubah lingkup: Penugasan bank umum; Memakai vendor atau mitra?

| Sesi | Kontrol | Dokumen yang disiapkan |
|---|---|---|
| 1. Direksi dan Kepatuhan | U12, V01, V02, V03, V04, V05, V10, V11, V20, V21, V22, V24, V25, V31, V32, V33, V34, V35, V36 | Risk register siber dan bukti mitigasi (BKT-016); Kebijakan manajemen risiko, termasuk limit dan toleransi (BKT-015); Struktur organisasi, SK penunjukan, dan uraian tugas (BKT-005); Risalah rapat Direksi dan Komisaris tentang risiko TI (BKT-008); SK dan risalah komite pengarah TI (BKT-109); Matriks kompetensi dan sertifikat personel (BKT-010); Dokumen arsitektur TI dan rencana strategis TI (BKT-110); Tanda terima laporan dan notifikasi ke OJK (BKT-108); Kertas kerja penilaian maturitas keamanan siber posisi 31 Desember (BKT-115); Laporan audit internal atau kaji ulang independen (BKT-011); Pedoman, rencana tahunan, dan program audit intern TI (BKT-116); Laporan kaji ulang ekstern atas fungsi audit intern TI (BKT-119); Perjanjian kerja sama dan SLA pihak ketiga (BKT-056); Register temuan lama dan bukti penutupannya (BKT-014) |
| 2. Operasional TI | U04, U05, U09, U10, V07, V08, V17, V18 | Log deployment, tiket perubahan, dan bukti UAT (BKT-045); Standar pengembangan aman dan hasil pemindaian kode (BKT-046); Berita acara uji DRP: waktu, lokasi, RTO, dan RPO aktual (BKT-041); Riwayat backup dan berita acara uji restore (BKT-042); Inventaris sistem dan aset, serta diagram arsitektur (BKT-043); Analisis dampak bisnis (BIA) yang disetujui (BKT-017); BCP dan DRP yang disahkan (BKT-039); Kontrak, lokasi, dan spesifikasi DC dan DRC (BKT-040); Tanda terima laporan dan notifikasi ke OJK (BKT-108); Populasi transaksi dan log dari awal sampai setelmen (BKT-049) |
| 3. Keamanan | U01, U02, U03, U06, U07, U08, V06, V09, V12, V13, V23 | Matriks akses dan ekspor akun aktif dari sistem (BKT-021); Tiket pemberian, perubahan, dan pencabutan akses (BKT-022); Daftar pegawai dan vendor yang keluar atau pindah dari SDM (BKT-023); Konfigurasi otentikasi dan daftar akun istimewa (BKT-024); Hasil pemindaian kerentanan dan log patch (BKT-028); Laporan pentest, bukti retest, dan pendaftaran penguji (BKT-030); Konfigurasi log, dashboard pemantauan, dan sampel peringatan (BKT-029); Laporan pemantauan transaksi, kapasitas, dan ketersediaan (BKT-044); Register insiden siber dan gangguan, atau pernyataan nihil (BKT-036); Rencana penanganan insiden dan SK tim tanggap insiden (BKT-035); Daftar kebijakan dan SOP TI, beserta dokumen yang disahkan (BKT-009); Aturan firewall aktif dan laporan antimalware (BKT-027); Klasifikasi data, standar enkripsi, dan bukti pengelolaan kunci (BKT-025); Inventaris sistem dan aset, serta diagram arsitektur (BKT-043); Laporan uji keamanan siber berbasis skenario (BKT-114); Tanda terima laporan dan notifikasi ke OJK (BKT-108) |
| 4. Produk, Vendor, dan Hukum | U11, V14, V15, V16, V19 | Perjanjian kerja sama dan SLA pihak ketiga (BKT-056); Evaluasi berkala pihak ketiga dan tindak lanjutnya (BKT-057); Hasil asesmen atau uji tuntas pihak ketiga (BKT-055); Tanda terima laporan dan notifikasi ke OJK (BKT-108); Kebijakan pengelolaan data, kualitas data, dan pangkalan data (BKT-118); Inventaris data pribadi, kebijakan, dan bukti pelaksanaannya (BKT-026) |

Yang belum tercakup:

- Lampiran PADK 1/2026 dan SEOJK 29/2022 belum dibaca. Baca keduanya sebelum modul ini dipakai.

## Audit umum

Paling banyak 12 kontrol dan 19 jenis dokumen, belum termasuk tambahan SNAP.

Contoh dari uji pustaka: 12 kontrol dan 19 dokumen (umum).

| Sesi | Kontrol | Dokumen yang disiapkan |
|---|---|---|
| 1. Direksi dan Kepatuhan | U12 | Risk register siber dan bukti mitigasi (BKT-016); Kebijakan manajemen risiko, termasuk limit dan toleransi (BKT-015) |
| 2. Operasional TI | U04, U05, U09, U10 | Log deployment, tiket perubahan, dan bukti UAT (BKT-045); Standar pengembangan aman dan hasil pemindaian kode (BKT-046); Berita acara uji DRP: waktu, lokasi, RTO, dan RPO aktual (BKT-041); Riwayat backup dan berita acara uji restore (BKT-042); Inventaris sistem dan aset, serta diagram arsitektur (BKT-043) |
| 3. Keamanan | U01, U02, U03, U06, U07, U08 | Matriks akses dan ekspor akun aktif dari sistem (BKT-021); Tiket pemberian, perubahan, dan pencabutan akses (BKT-022); Daftar pegawai dan vendor yang keluar atau pindah dari SDM (BKT-023); Konfigurasi otentikasi dan daftar akun istimewa (BKT-024); Hasil pemindaian kerentanan dan log patch (BKT-028); Laporan pentest, bukti retest, dan pendaftaran penguji (BKT-030); Konfigurasi log, dashboard pemantauan, dan sampel peringatan (BKT-029); Laporan pemantauan transaksi, kapasitas, dan ketersediaan (BKT-044); Register insiden siber dan gangguan, atau pernyataan nihil (BKT-036); Rencana penanganan insiden dan SK tim tanggap insiden (BKT-035) |
| 4. Produk, Vendor, dan Hukum | U11 | Perjanjian kerja sama dan SLA pihak ketiga (BKT-056); Evaluasi berkala pihak ketiga dan tindak lanjutnya (BKT-057) |

Yang belum tercakup:

- Kontrol umum tidak memuat pasal regulator. Jangan dipakai sebagai pengganti audit menurut aturan tertentu.
