# Proposed simpler wording for the controls

**Status: proposal, not applied.** The library is the source of truth, so nothing changes until the owner approves. 42 texts, titles and test instructions only.

The rule summary, "Memenuhi jika" and "Tidak memenuhi jika" are left out on purpose: CLAUDE.md rule 1 forbids rewording them. The app explains their terms under "Arti Istilah" instead.

If approved, the texts go into a new library version. Audits and article validations belong to one library version, so this should happen before real audits start.

| Kontrol | Bagian | Sekarang | Usulan |
|---|---|---|---|
| B08 | Cara uji pelaksanaan | Uji ulang temuan berstatus Closed. Lihat kondisi hari ini. | Uji ulang temuan yang sudah ditandai selesai. Lihat kondisi hari ini. |
| C02 | Judul | Risk register siber lengkap dan mutakhir | Daftar risiko siber lengkap dan terbaru |
| D08 | Judul | Perimeter jaringan dan perlindungan malware aktif | Batas jaringan dan perlindungan malware aktif |
| D09 | Judul | Kerentanan dipindai dan patch dipasang | Celah keamanan dipindai dan perbaikannya dipasang |
| D11 | Cara uji pelaksanaan | Cocokkan target uji dengan sistem produksi. Cek status dan bukti retest. | Cocokkan target uji dengan sistem produksi. Cek status dan bukti uji ulang. |
| E09 | Judul | Keadaan kahar dilaporkan | Kejadian di luar kendali (keadaan kahar) dilaporkan |
| F03 | Cara uji pelaksanaan | Ambil sampel dari log deployment. Telusuri ke tiket, uji, dan persetujuan. | Ambil sampel dari catatan pemasangan versi baru. Telusuri ke tiket, uji, dan persetujuan. |
| F08 | Judul | Akses baru ke Sumber Dana memakai 2FA dan transaction alert | Akses baru ke Sumber Dana memakai 2FA dan pemberitahuan transaksi |
| G01 | Cara uji pelaksanaan | Telusuri sampel dari permintaan sampai setelmen. | Telusuri sampel dari permintaan sampai dana selesai dipindahkan (setelmen). |
| G10 | Judul | Kartu memakai chip, PIN 6 digit, dan transaction alert | Kartu memakai chip, PIN 6 digit, dan pemberitahuan transaksi |
| X01 | Cara uji pelaksanaan | Verifikasi komponen redundan: daya, pendingin, dan jalur distribusi. | Periksa komponen cadangan: daya, pendingin, dan jalur distribusi. |
| X03 | Judul | Capacity planning berkala | Perencanaan kapasitas dilakukan berkala |
| X06 | Judul | Batas waktu rekonsiliasi, setelmen, dan disbursement | Batas waktu rekonsiliasi, setelmen, dan pencairan dana |
| X06 | Cara uji pelaksanaan | Hitung hari pada sampel rekonsiliasi dan disbursement. | Hitung hari pada sampel rekonsiliasi dan pencairan dana. |
| S08 | Cara uji pelaksanaan | Uji sampel Pengguna Layanan: asesmen selesai sebelum onboarding? | Uji sampel Pengguna Layanan: asesmen selesai sebelum mitra diterima? |
| P06 | Cara uji desain | Cek risiko replikasi, failover, kapasitas, akses vendor, dan data. | Cek risiko penyalinan data, perpindahan ke sistem cadangan, kapasitas, akses vendor, dan data. |
| P12 | Cara uji desain | Cek cara verifikasi data dan standar hardening. | Cek cara verifikasi data dan standar pengamanan sistem (hardening). |
| P15 | Cara uji desain | Cek fasilitas, redundansi, dan target ketersediaan. | Cek fasilitas, cadangan, dan target ketersediaan. |
| P19 | Cara uji desain | Cek langkah failover, failback, dan kembali ke kondisi awal. | Cek langkah pindah ke sistem cadangan, kembali ke sistem utama, dan kembali ke kondisi awal. |
| P20 | Judul | Failover, failback, dan restore berhasil di target | Pindah ke sistem cadangan, kembali, dan pemulihan data berhasil di target |
| P23 | Judul | Semua kelemahan pentest closed dan diverifikasi | Semua kelemahan pentest selesai diperbaiki dan diverifikasi |
| P23 | Cara uji pelaksanaan | Cocokkan setiap kelemahan dengan bukti retest. | Cocokkan setiap kelemahan dengan bukti uji ulang. |
| P24 | Judul | Semua temuan audit TI closed dan diverifikasi | Semua temuan audit TI selesai diperbaiki dan diverifikasi |
| K20 | Judul | Cidera janji ditangani | Kegagalan memenuhi kewajiban (cidera janji) ditangani |
| K20 | Cara uji pelaksanaan | Periksa semua kejadian. Jika nihil, jalankan simulasi. | Periksa semua kejadian. Jika tidak ada, jalankan simulasi. |
| M02 | Judul | Trading rules lengkap dan disetujui | Aturan perdagangan (trading rules) lengkap dan disetujui |
| M10 | Judul | Server dan mirroring di dalam negeri | Server dan salinannya (mirroring) di dalam negeri |
| M10 | Cara uji pelaksanaan | Lihat konfigurasi wilayah dan status mirroring. | Lihat konfigurasi wilayah dan status salinan server. |
| M15 | Cara uji desain | Cek alur order sampai order book. | Cek alur pesanan sampai catatan pesanan (order book). |
| U04 | Cara uji pelaksanaan | Ambil sampel dari log deployment, lalu telusuri tiket dan UAT. | Ambil sampel dari catatan pemasangan versi baru, lalu telusuri tiket dan UAT. |
| U06 | Judul | Kerentanan dan patch ditangani | Celah keamanan dan perbaikannya ditangani |
| D16 | Cara uji desain | Cek prosedur analisis, sumber threat intelligence, dan jalur eskalasi. | Cek prosedur analisis, sumber informasi ancaman, dan jalur eskalasi. |
| R16 | Cara uji pelaksanaan | Lihat konfigurasi sandi, lockout, dan session time-out. | Lihat pengaturan sandi, penguncian akun, dan batas waktu sesi. |
| R19 | Judul | Patch, hardening, dan perlindungan perangkat berjalan | Pemasangan perbaikan, pengamanan sistem, dan perlindungan perangkat berjalan |
| R19 | Cara uji desain | Cek standar hardening dan jadwal patch. | Cek standar pengamanan sistem dan jadwal pemasangan perbaikan. |
| R19 | Cara uji pelaksanaan | Uji sampel server dan komputer: versi, patch, dan EDR. | Uji sampel server dan komputer: versi, perbaikan terpasang, dan EDR. |
| R26 | Cara uji pelaksanaan | Baca laporan, bukti retest, dan kompetensi penguji. | Baca laporan, bukti uji ulang, dan kompetensi penguji. |
| R28 | Judul | Maturitas keamanan siber dinilai setiap tahun | Tingkat kesiapan (maturitas) keamanan siber dinilai setiap tahun |
| V11 | Judul | Maturitas siber dinilai per 31 Desember | Tingkat kesiapan (maturitas) siber dinilai per 31 Desember |
| V12 | Cara uji pelaksanaan | Baca laporan dan bukti retest. | Baca laporan dan bukti uji ulang. |
| V25 | Judul | Maturitas digital dinilai setiap tahun | Tingkat kesiapan (maturitas) digital dinilai setiap tahun |
| V33 | Cara uji desain | Bandingkan audit universe dengan inventaris TI. | Bandingkan daftar hal yang bisa diaudit dengan inventaris TI. |
