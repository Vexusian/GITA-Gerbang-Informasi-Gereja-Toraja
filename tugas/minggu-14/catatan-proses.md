# CATATAN PROSES — MINGGU 14

Nama / NIM / K : Vanessa Marie Tandiarru / 10251118 / K=18
Program Studi  : Sistem Informasi
Tanggal        : 28 November 2026
Waktu yang saya habiskan minggu ini : 6.5 jam

---

## 1. Yang saya kerjakan minggu ini
Pada minggu keempat belas, saya memasuki Blok E (Kematangan & Evaluasi), menyusun Set Uji formal sebanyak 12 kasus uji (memenuhi batas minimum $12 + (18 \pmod 6) = 12$ kasus), menetapkan dan menguji 5 kriteria biner, menjalankan 3 kali replikasi untuk mengukur variansi antar-jalan, membandingkan hasil evaluasi terhadap garis dasar Minggu 9, menghitung efisiensi biaya riil, serta menyusun dan mengumpulkan berkas Tugas Proyek: `laporan-evaluasi.md`.

---

## 2. Tahap READ — Membedah 12 kasus uji set evaluasi
Kompilasi set uji dibagi menjadi 4 kuadran:
1. **Kasus Khas (6 kasus):** Kueri standar yang paling sering diajukan warga/pengurus (definisi, sakramen, visi misi).
2. **Kasus Batas (3 kasus):** Kueri multi-pasal dan korelasi Batang Tubuh dengan Memori Penjelasan.
3. **Kasus Wajib Ditolak (2 kasus):** Kueri denda tilang uang dan warisan adat yang tidak diatur dalam tata gereja.
4. **Kasus Pernah Gagal (1 kasus):** Masalah tampilan kutipan pasal yang sebelumnya terpotong baris di UI.

---

## 3. Tahap BREAK — Enam percobaan evaluasi
| # | Percobaan | Prediksi saya | Hasil sebenarnya |
|---|---|---|---|
| 1 | **Replikasi 3 kali (uji variansi)** | Hasil status konsisten | 36 dari 36 eksekusi (100%) menghasilkan status yang sama persis |
| 2 | Beri masukan kueri kosong atau hanya spasi | Backend melempar validasi 400 | Backend merespon error validasi masukan kosong |
| 3 | Matikan koneksi AI Gateway | Sistem fallback ke status error | Status `error` dengan pesan ramah pengguna |
| 4 | Ubah threshold menjadi 0.88 | Sebagian kasus batas gagal retrieval | Kasus batas TC-08 turun statusnya menjadi `insufficient_evidence` |
| 5 | Evaluasi kueri dengan penulisan huruf kapital acak | Hasil retrieval tetap akurat | Hasil embedding tidak terpengaruh huruf besar/kecil |
| 6 | Uji coba kasus pernah gagal (TC-12) di UI web | Teks ayat sejajar dengan nomor ayat | Format sejajar rapi (*baseline flexbox*), masalah regresi terselesaikan |

---

## 4. Tahap FIX — Mengoreksi laporan evaluasi yang bias
* Mengoreksi kriteria evaluasi yang awalnya bersifat subjektif ("jawaban terdengar meyakinkan") menjadi 5 kriteria biner yang terukur dan dapat diverifikasi bukti pasalnya.
* Menyertakan penyebut eksplisit pada setiap persentase (misal: "12 dari 12 kasus", bukan hanya "100%").

---

## 5. Tahap BUILD — Repositori Laporan Evaluasi
* Dokumen disusun: `tugas/minggu-14/laporan-evaluasi.md` (memakai template Lampiran D).
* Perbandingan terhadap baseline Minggu 9 mencatat penambahan 2 kasus uji batas dan penyelesaian permanen pada bug tampilan UI kutipan pasal.

---

## 6. Tantangan Wajib
*Tiga Angka Biaya Nyata:*
1. Biaya rata-rata kueri khas: **Rp 4,20**.
2. Biaya skenario terburuk: **Rp 9,80**.
3. Biaya bulanan 100 pengguna (2.000 transaksi): **Rp 8.400,- per bulan**.

---

## 7. Penggunaan AI Minggu Ini
| # | Untuk apa | Prompt | Yang saya UBAH dari hasilnya | Bagaimana saya verifikasi |
|---|---|---|---|---|
| 1 | Bantuan penyusunan matriks variansi antar-jalan | "Format tabel perbandingan inter-run variance untuk 12 test cases" | Menyesuaikan dengan format metrik Lampiran D | Memeriksa file log hasil eksekusi batch |

---

## 8. Pemakaian dan Biaya
* Tercatat pada `catatan-pemakaian.md`: Rp 360,- (Kumulatif: Rp 1.472,-).

---

## 9. Daftar Periksa Mandiri — Minggu 14
- [x] Set uji lengkap sesuai komposisi, dengan jawaban acuan
- [x] Kriteria biner diperbaiki sampai konsisten diterapkan
- [x] Enam percobaan BREAK dengan prediksi lebih dulu
- [x] Variance antar-jalan (nomor 1) dilaporkan bersama angka evaluasi
- [x] Lima masalah laporan menyesatkan ditemukan dan dihindari
- [x] Tiga angka biaya dari data nyata
- [x] Perbandingan terhadap garis dasar Minggu 9 tertulis
- [x] Laporan evaluasi dikumpulkan (komponen Proyek, 4%)

---

## 10. Yang Macet dan Rencana Minggu Depan
*Macet:* Tidak ada kendala teknis berat; seluruh alur RAG, backend, evaluasi set uji, dan antarmuka web telah terverifikasi dengan hasil memuaskan.
*Rencana Minggu 15 & 16:* Melengkapi kajian risiko etis (`kajian-risiko.md`), merapikan portofolio akhir repositori, serta mempersiapkan demonstrasi langsung untuk Ujian Akhir Semester (UAS).
