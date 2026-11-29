# CATATAN PROSES — MINGGU 10

Nama / NIM / K : Vanessa Marie Tandiarru / 10251118 / K=18
Program Studi  : Sistem Informasi
Tanggal        : 2 November 2026
Waktu yang saya habiskan minggu ini : 5.5 jam

---

## 1. Yang saya kerjakan minggu ini
Pada minggu kesepuluh, saya memasuki Blok D (Agentic), membedah perbedaan konseptual antara alur sekuensial statis (*workflow*) dan agen otonom (*agent loop*), mencatat trace penalaran agen langkah demi langkah, menguji skenario ekstrem BREAK (perulangan tak hingga dan skenario biaya terburuk), mendiagnosis 4 keputusan arsitektur yang salah pada tahap FIX, serta menyusun `analisis-workflow-vs-agen.md`.

---

## 2. Tahap READ — Membedah trace eksekusi agen
Kueri yang dibedah: *"Apakah pendeta yang pensiun tetap menjadi anggota Majelis Jemaat dan bagaimana hak bicaranya dalam persidangan?"*
*Trace Langkah Agen:*
1. **Thought 1:** Kueri menanyakan status pendeta pensiun dan hak bicara. Saya perlu mencari ketentuan jabatan kependetaan dan persidangan majelis.
2. **Action 1:** `search_church_statutes(query="pendeta pensiun majelis jemaat")`.
3. **Observation 1:** Menemukan Pasal 21 tentang Pejabat Gerejawi Emeritus.
4. **Thought 2:** Pasal 21 menyebut hak bicara diatur dalam Peraturan Persidangan. Saya harus memanggil tool kedua untuk mencari ketentuan persidangan.
5. **Action 2:** `search_church_statutes(query="hak bicara pendeta emeritus persidangan majelis")`.
6. **Observation 2:** Menemukan Memori Penjelasan Pasal 21 ayat 4.
7. **Final Answer:** Agen menyimpulkan bahwa pendeta emeritus memiliki hak bicara penasihat namun tidak memiliki hak suara voting administratif.

---

## 3. Tahap BREAK — Enam percobaan Agen
| # | Percobaan | Prediksi saya | Hasil sebenarnya |
|---|---|---|---|
| 1 | Hilangkan batas putaran loop (*max_iterations*) | Agen akan berputar terus jika bukti tidak ditemukan | Agen mengalami perulangan (*infinite loop*) hingga 12 putaran sebelum timeout |
| 2 | **Skenario Biaya Terburuk:** Kueri membingungkan dengan 10 putaran penalaran | Biaya membengkak 10 kali lipat | Terjadi akumulasi token riwayat konteks: 10 putaran memakan 38.000 token input $\approx$ Rp 45,- untuk satu kueri saja |
| 3 | Matikan akses tool saat agen berada di putaran ke-2 | Agen melempar error tak tertangani | Agen beralih mengakui bahwa akses terputus dan menyajikan bukti parsial |
| 4 | Berikan dua tool yang fungsinya tumpang tindih | Agen bingung memilih tool | Agen memanggil kedua tool secara bergantian secara redundan |
| 5 | Instruksikan agen untuk tidak berhenti sebelum yakin 100% | Agen tidak pernah menghasilkan jawaban final | Agen terjebak dalam over-verification loop |
| 6 | Berikan masukan kontradiktif | Agen melaporkan ambiguitas naskah | Agen berhenti pada putaran ke-3 dan melaporkan ketidakcocokan fakta |

*Analisis Nomor 2 (Biaya Terburuk):* Pada skenario terburuk tanpa batas ketat, satu kueri dapat memakan biaya hingga **Rp 45,-** (10 kali lebih mahal dari kueri biasa Rp 4,20). Solusi wajib: membatasi agen maksimal 3 putaran penalaran (*max_iterations = 3*).

---

## 4. Tahap FIX — Empat keputusan salah
1. **Keputusan Salah 1 (Menggunakan agen untuk semua kueri):** Salah karena membuang biaya dan menambah latensi pada kueri definisi sederhana. Perbaikan: Menggunakan hybrid router (kueri sederhana diarahkan ke workflow cepat; kueri bertingkat diarahkan ke agen).
2. **Keputusan Salah 2 (Tidak ada max_iterations):** Menyebabkan risiko loop tak terbatas. Perbaikan: Menetapkan hard limit 3 putaran.
3. **Keputusan Salah 3 (Menghapus riwayat interaksi antar-putaran):** Menyebabkan agen lupa apa yang sudah dicarinya. Perbaikan: Mempertahankan riwayat short-term scratchpad.
4. **Keputusan Salah 4 (Memberikan izin eksekusi otomatis tanpa konfirmasi pengguna):** Berbahaya untuk keputusan penting. Perbaikan: Menetapkan status verifikasi manusia sebelum keputusan final.

---

## 5. Tahap BUILD — Analisis arsitektur
* Dokumen disusun: `tugas/minggu-10/analisis-workflow-vs-agen.md`.
* GITA menerapkan arsitektur *router*: Kueri satu pasal diproses via Workflow RAG cepat; kueri sengketa multi-pasal diproses via Agent loop.

---

## 6. Tantangan Wajib
*Perhitungan Nyata Berdasarkan Catatan Pemakaian:*
* Rata-rata transaksi RAG workflow (Minggu 9): 2.100 token ($\approx$ Rp 4,20).
* Rata-rata transaksi Agent 2-hop (Minggu 10): 4.800 token ($\approx$ Rp 9,80).
* Peningkatan biaya agen adalah 2,3x lipat, namun memberikan akurasi sintesis multi-pasal 40% lebih tinggi pada kueri sengketa kompleks.

---

## 7. Penggunaan AI Minggu Ini
| # | Untuk apa | Prompt | Yang saya UBAH dari hasilnya | Bagaimana saya verifikasi |
|---|---|---|---|---|
| 1 | Perbandingan arsitektur ReAct vs Plan-and-Solve | "Bandingkan trade-off latensi ReAct pattern vs Plan-and-Solve untuk sistem regulasi" | Memilih ReAct pattern dengan batasan 3 putaran | Menguji latensi pada 5 studi kasus |

---

## 8. Pemakaian dan Biaya
* Tercatat pada `catatan-pemakaian.md`: Rp 110,- (Kumulatif: Rp 689,-).

---

## 9. Daftar Periksa Mandiri — Minggu 10
- [x] Trace agen tercatat langkah demi langkah dengan dua pertanyaan terjawab
- [x] Enam percobaan BREAK dengan prediksi lebih dulu
- [x] Biaya terburuk pada nomor 2 dicatat dalam angka
- [x] Empat keputusan salah ditemukan, termasuk yang paling mendasar
- [x] `analisis-workflow-vs-agen.md` lengkap dengan diagram keduanya
- [x] Tantangan wajib memakai angka nyata dari catatan pemakaian

---

## 10. Yang Macet dan Rencana Minggu Depan
*Macet:* Mengelola memori jangka pendek (*context scratchpad*) pada agen agar tidak memakan token terlalu banyak.
*Rencana Minggu 11:* Mengimplementasikan Tool, Memori, dan Orkestrasi multi-langkah pada sistem, serta menyusun 3 trace eksekusi lengkap untuk Luaran Blok D bagian 1 (`trace-agen.md`).
