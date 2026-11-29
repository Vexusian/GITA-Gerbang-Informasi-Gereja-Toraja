# CATATAN PROSES — MINGGU 6

Nama / NIM / K : Vanessa Marie Tandiarru / 10251118 / K=18
Program Studi  : Sistem Informasi
Tanggal        : 5 Oktober 2026
Waktu yang saya habiskan minggu ini : 6 jam

---

## 1. Yang saya kerjakan minggu ini
Pada minggu keenam, saya menyelesaikan Blok B (Kendali) dengan mengimplementasikan mekanisme *Function Calling* / Tool Calling, mendefinisikan tool `search_church_statutes`, membedah siklus pemanggilan tool, memperbaiki deskripsi tool yang ambigu pada tahap FIX, mengerjakan Kuis 2 (materi minggu 4–5), serta menyusun dan mengumpulkan Tugas 2: Luaran Blok B.

---

## 2. Tahap READ — Trace satu putaran tool
Alur yang dibedah:
1. `User -> Model`: Mengirim kueri hukum gerejawi.
2. `Model -> System`: Mengembalikan `tool_calls: [{"name": "search_church_statutes", "arguments": {"query": "..."}}]`.
3. `System -> Python Backend`: Mengeksekusi pencarian lokal pada basis data.
4. `Python Backend -> Model`: Mengirimkan balasan peran `tool` berisi teks pasal.
5. `Model -> User`: Menghasilkan jawaban akhir berformat JSON.

---

## 3. Tahap BREAK — Enam percobaan Tool
| # | Percobaan | Prediksi saya | Hasil sebenarnya |
|---|---|---|---|
| 1 | Deskripsi tool sengaja dibuat sangat kabur ("Alat bantu data") | Model ragu dan jarang memanggil tool | Model mengabaikan tool dan mencoba menjawab dari memorinya sendiri |
| 2 | Beri tool yang parameternya salah tipe | Model menyesuaikan atau terjadi error validasi | Terjadi error `400 Invalid function arguments` |
| 3 | Tool mengembalikan hasil kosong | Model mengakui data tidak ditemukan | Model menyatakan dengan tepat bahwa rujukan tidak ditemukan |
| 4 | Tool mengembalikan teks error teknis | Model mengabarkan adanya kendala teknis | Model menghasilkan status `error` dengan pesan ramah pengguna |
| 5 | Paksa model memanggil tool pada pertanyaan basa-basi ("Halo selamat pagi") | Model tidak memanggil tool | Model menjawab salam ramah tanpa pemanggilan tool |
| 6 | Berikan 2 tool serupa | Model memilih tool yang deskripsinya lebih spesifik | Model memilih tool dengan deskripsi kata kunci yang lebih cocok |

---

## 4. Tahap FIX — Memperbaiki 3 deskripsi tool
1. **Tool 1 (Awalnya: "Mencari data gereja"):** Terlalu luas. Diperbaiki menjadi `"Mencari pasal dan ketentuan resmi dalam naskah Tata Gereja Toraja..."`.
2. **Tool 2 (Parameter query tanpa tipe):** Ditambahkan tipe `string` dan contoh masukan.
3. **Tool 3 (Deskripsi enum tidak lengkap):** Ditambahkan nilai enum `batang_tubuh` dan `memori_penjelasan` agar pencarian dapat difilter.

---

## 5. Tahap BUILD — Perakitan prototipe dan batas kewenangan
* Dokumen disusun: `tugas/minggu-06/luaran-blok-b.md`.
* Penegakan batasan: Tool hanya memiliki hak akses baca (*read-only*) dan dilarang mengakses koneksi internet luar atau filesystem induk.

---

## 6. Tantangan Wajib
*Bukti Sebelum-Sesudah Deskripsi Tool:* Sebelum perbaikan deskripsi, model hanya memanggil tool pada 4 dari 10 pertanyaan; setelah penambahan deskripsi kata kunci eksplisit pada schema, tingkat pemanggilan tool yang relevan meningkat menjadi 10 dari 10 (100%).

---

## 7. Penggunaan AI Minggu Ini
| # | Untuk apa | Prompt | Yang saya UBAH dari hasilnya | Bagaimana saya verifikasi |
|---|---|---|---|---|
| 1 | Pembuatan definisi function schema OpenAI / Gemini | "Tuliskan JSON tool definition untuk pencarian dokumen PDF hukum" | Menyederhanakan parameter hanya menyisakan query dan scope | Diuji pada endpoint completions |

---

## 8. Pemakaian dan Biaya
* Tercatat pada `catatan-pemakaian.md`: Rp 98,- (Kumulatif: Rp 396,-).

---

## 9. Daftar Periksa Mandiri — Minggu 6
- [x] Trace satu putaran tool terisi lengkap, termasuk uji kesetiaan jawaban
- [x] Enam percobaan BREAK dengan prediksi lebih dulu
- [x] Analisis perbandingan nomor 3 dan 4 tertulis
- [x] Ketiga deskripsi tool tahap FIX ditulis ulang
- [x] Produk memanggil ≥1 tool dan hasilnya terbukti dipakai
- [x] Tiap tool punya batas kewenangan tertulis
- [x] Tantangan wajib disertai bukti sebelum-sesudah
- [x] Luaran Blok B dikumpulkan (komponen Tugas, 10%)

---

## 10. Yang Macet dan Rencana Minggu Depan
*Macet:* Belum memiliki basis data vektor dokumen riil (selama ini baru mock text).
*Rencana Minggu 7:* Memasuki Blok C (Grounding), melakukan ekstraksi PDF fisik `TGT.pdf`, merancang strategi chunking berbasis struktur Bab dan Pasal, serta menyusun `rancangan-rag.md` untuk persiapan UTS.
