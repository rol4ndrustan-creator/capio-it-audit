# Bahan Uji untuk Junior

Semua data di sini fiktif. Klien: PT Contoh Pay Indonesia, Non-PJP Pengguna Layanan.

Tautan di aplikasi tidak bisa dibuka. Isi dokumennya ada di halaman ini. Anggap semua dokumen asli dan sudah Anda baca.

## S01

**Daftar Open API Pembayaran (BKT-060), tertanggal 10 Des 2026**

| API | Kategori | Format |
|---|---|---|
| API-01 | Informasi saldo | SNAP |
| API-02 | Riwayat transaksi | Format lama |
| API-03 | Transfer kredit | SNAP |
| API-04 | Transfer debit | SNAP |

**Catatan pengecekan:** daftar API sama dengan daftar di API gateway. Keempat API dipanggil di lingkungan uji pada 14 Des 2026. API-02 masih menjawab dengan format lama. Peran klien dan kategori setiap API sudah jelas dan benar.

## S05

**SOP Open API versi 1.3 (BKT-063)**

| Aspek | Halaman |
|---|---|
| Analisis kebutuhan dan dampak | 4 |
| Desain | 6 |
| Pengembangan | 8 |
| Uji internal | 11 |
| Uji mitra | 13 |
| Uji keamanan | 15 |
| Implementasi | 18 |
| Pemeliharaan | 20 |

**Catatan pengecekan:** Anda memilih satu perubahan API, yaitu CR-07, untuk ditelusuri. Klien belum menyerahkan catatan pelaksanaannya sampai hari ini, jadi belum ada yang bisa ditelusuri.

## S12

**Alur dan catatan persetujuan (BKT-069):** layar persetujuan menyebut tujuan, masa berlaku, dan cara mencabut. Tidak ada kotak centang yang terisi otomatis.

**Kontrak dengan Penyedia Layanan (BKT-067):** klien wajib meminta persetujuan Konsumen sebelum mengakses data.

**Catatan pengecekan:** ada 240 akses data pada periode audit. Jumlah ini cocok dengan log sistem, jadi populasinya lengkap. Anda memilih 15 akses dengan jarak tetap 16 dari daftar: AK-001, AK-017, AK-033, dan seterusnya sampai AK-225. Semuanya punya persetujuan aktif dengan tujuan yang sesuai kontrak.
