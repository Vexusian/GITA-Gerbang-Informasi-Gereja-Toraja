# CATATAN PROSES — MINGGU 7

Nama / NIM / K : Vanessa Marie Tandiarru / 10251118 / K=18
Program Studi  : Sistem Informasi
Tanggal        : 12 Oktober 2026
Waktu yang saya habiskan minggu ini : 6 jam

---

## 1. Yang saya kerjakan minggu ini
Pada minggu ketujuh, saya mempelajari konsep representasi vektor (*embedding*), membedah mekanisme pencarian semantik (*cosine similarity*), menyusun aturan pemotongan hierarki pasal hukum (*structural chunking*), merumuskan 10 pertanyaan uji berimbang, menemukan dan memperbaiki 4 cacat rancangan RAG pada tahap FIX, serta menyusun dokumen `rancangan-rag.md` sebagai prasyarat presentasi UTS di Minggu 8.

---

## 2. Tahap READ — Membedah chunking manual
Naskah yang dicoba dipotong manual: Pasal 1 sampai Pasal 4 Bab I Tata Gereja Toraja.
*Temuan penting:* Bila dipotong berbasis jumlah karakter (misal tiap 500 karakter), Pasal 2 terbelah tepat antara ayat 1 dan ayat 2. Ketika kueri menanyakan ayat 2, chunk yang terambil kehilangan judul pasal ("Pasal 2 Hakikat dan Wujud"), sehingga model kehilangan konteks payung regulasi. Kesimpulan: Dokumen statutori hukum wajib di-chunk per pasal utuh.

---

## 3. Tahap BREAK — Lima percobaan RAG
| # | Percobaan | Prediksi saya | Hasil sebenarnya |
|---|---|---|---|
| 1 | Uji similarity pada kata sinonim ("gereja lokal" vs "jemaat") | Skor kemiripan tinggi (>0.75) | Skor 0.81 (embedding mengenali kedekatan semantik) |
| 2 | Uji similarity pada antonim ("bersekutu" vs "bermusuhan") | Skor rendah (<0.40) | Skor 0.62 (masih terdeteksi dalam domain interaksi sosial yang sama) |
| 3 | Naikkan threshold ke 0.95 | Tidak ada chunk yang lolos sama sekali | 0 chunk lolos (sistem gagal menemukan pasal yang tepat) |
| 4 | Turunkan threshold ke 0.30 | Semua chunk tidak relevan ikut terambil | 5 chunk terambil acak yang mencemari konteks LLM |
| 5 | Uji kueri typo ("hakkikat greja toraja pasl 2") | Skor tetap di atas 0.75 | Skor 0.79 (embedding tahan terhadap kesalahan ketik ringan) |

---

## 4. Tahap FIX — Empat cacat rancangan RAG
1. **Cacat 1 (Chunking berbasis baris mentah):** Mengakibatkan ayat terpotong baris. Diperbaiki dengan structural parser yang menyatukan seluruh ayat dalam satu pasal.
2. **Cacat 2 (Threshold terlalu rendah):** Diperbaiki dengan mengunci threshold pada angka 0.75.
3. **Cacat 3 (Tidak ada metadata halaman):** Diperbaiki dengan menyertakan `page_start` dan `page_end` pada tiap chunk agar dapat diverifikasi fisik.
4. **Cacat 4 (Pencarian hanya di Batang Tubuh tanpa Memori Penjelasan):** Diperbaiki dengan mengindeks Memori Penjelasan sebagai chunk terpisah yang memiliki relasi ID terhadap pasalnya.

---

## 5. Tahap BUILD — Dokumen rancangan RAG
* Dokumen disusun: `tugas/minggu-07/rancangan-rag.md`.
* 10 pertanyaan uji mencakup: 7 pertanyaan berjawaban, 1 pertanyaan multi-pasal, 1 kasus batas, dan 1 pertanyaan yang wajib ditolak.

---

## 6. Tantangan Wajib
*Dua Cara Mengatasi Dokumen Tersebar Antar-Bab:*
1. **Cara 1 (Metadata Cross-Reference Linking):** Menyertakan ID relasi pasal di metadata chunk (biaya tambahan: 0 token, hanya metadata JSON).
2. **Cara 2 (Query Expansion / Multi-Query Generation):** LLM menghasilkan 2 kueri pencarian sekaligus (biaya tambahan: ~120 token per kueri $\approx$ Rp 0.20 per transaksi).
*Pilihan GITA:* Menggunakan Cara 1 pada fase awal karena bebas biaya komputasi tambahan.

---

## 7. Penggunaan AI Minggu Ini
| # | Untuk apa | Prompt | Yang saya UBAH dari hasilnya | Bagaimana saya verifikasi |
|---|---|---|---|---|
| 1 | Telaah rumus Cosine Similarity dengan normalisasi L2 | "Tuliskan kode python numpy dot product untuk normalized vector similarity" | Menghindari perhitungan norm berulang di dalam loop pencarian | Diuji dengan matriks numpy 158 baris |

---

## 8. Pemakaian dan Biaya
* Tercatat pada `catatan-pemakaian.md`: Rp 18,- (Kumulatif: Rp 414,-).

---

## 9. Daftar Periksa Mandiri — Minggu 7
- [x] Chunking manual dilakukan dan aturannya tertulis
- [x] Sepuluh pertanyaan uji tersusun sesuai komposisi
- [x] Lima percobaan BREAK dengan prediksi lebih dulu, nomor 5 dicatat nilai kemiripannya
- [x] Keempat cacat rancangan ditemukan, termasuk yang paling merugikan pengguna
- [x] `rancangan-rag.md` lengkap enam bagian, setiap keputusan berlasan
- [x] Tantangan wajib terjawab dengan dua cara beserta biayanya

---

## 10. Yang Macet dan Rencana Minggu Depan
*Macet:* Mempersiapkan salindia presentasi UTS agar padat dan mematuhi 8 butir wajib.
*Rencana Minggu 8:* Mengikuti Ujian Tengah Semester (Presentasi Rancangan Sistem GITA) dan mempertahankan keputusan desain di hadapan dosen dan rekan kelas.
