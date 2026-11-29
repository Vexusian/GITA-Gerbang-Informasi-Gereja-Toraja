# CATATAN PROSES — MINGGU 8 (UJIAN TENGAH SEMESTER)

Nama / NIM / K : Vanessa Marie Tandiarru / 10251118 / K=18
Program Studi  : Sistem Informasi
Tanggal        : 19 Oktober 2026
Waktu yang saya habiskan minggu ini : 4.5 jam

---

## 1. Yang saya kerjakan minggu ini
Pada minggu kedelapan, saya menjalani evaluasi Ujian Tengah Semester (UTS), mempresentasikan dokumen rancangan sistem GITA (`rancangan-sistem.md` dan salindia `Kapita_Selekta-UTS.pdf`), mempertahankan keputusan arsitektur di hadapan dosen pengampu (Pak Aidil Saputra Kirsan) dan rekan-rekan mahasiswa lintas program studi, serta mencatat catatan kritis untuk implementasi teknis di Minggu 9.

---

## 2. Pembedahan Salindia Presentasi UTS
Salindia presentasi memuat 8 elemen kunci sesuai rubrik Lampiran H:
1. **Persoalan Nyata:** Kesenjangan literasi teknologi dan kesulitan navigasi dokumen statutori tebal di kalangan majelis jemaat dan pengurus OIG Gereja Toraja.
2. **Mengapa AI Generatif:** Menjelaskan mengapa basis data kata kunci biasa dan formulir tidak cukup, serta mengapa persoalan ini menuntut pemahaman bahasa alami.
3. **Rancangan Sistem:** Diagram arsitektur berlapis (Antarmuka Web $\leftrightarrow$ FastAPI Backend $\leftrightarrow$ AI Gateway $\leftrightarrow$ Gemini LLM $\leftrightarrow$ Knowledge Base Vektor).
4. **Kendali Keluaran:** Kontrak JSON baku dengan 4 status (`success`, `not_found`, `insufficient_evidence`, `error`).
5. **Tool & Batas Akses:** Pembatasan akses *read-only* pada `Document Retrieval Tool` dan penegakan *human-in-the-loop*.
6. **Grounding:** Strategi pemotongan per pasal utuh dan pencarian berbasis cosine similarity threshold 0.75.
7. **Bukti & Pengujian Kejujuran:** Slide bukti menampilkan keberhasilan pencarian Pasal 2 dan secara jujur menampilkan potensi kegagalan bila bukti tidak ditemukan.
8. **Risiko & Rencana:** Mitigasi kegagalan retrieval dan rencana perakitan sistem utuh di Minggu 9–16.

---

## 3. Pertanggungjawaban Tiga Pertanyaan Wajib UTS
Dalam sesi tanya jawab, saya menjawab tiga pertanyaan wajib dari Bank Pertanyaan Lampiran E:
1. *Keputusan apa yang paling mungkin Anda buat berbeda bila memulai dari awal?*
   *Jawaban:* Memisahkan Memori Penjelasan sejak tahap ekstraksi PDF awal dan mengindeksnya dengan metadata relasi pasal, bukan mencampurkannya dalam satu aliran teks panjang dengan Batang Tubuh.
2. *Masukan apa yang paling mungkin membuat sistem Anda gagal total, dan mengapa?*
   *Jawaban:* Kueri sengketa yang melibatkan dua pasal yang saling bersyarat di bab berbeda. Jika sistem hanya mengambil 1 chunk teratas, sistem akan memberikan kesimpulan yang sepihak dan menyesatkan. Solusinya adalah mengambil Top-5 chunk.
3. *Bagian mana dari karya ini yang dibantu AI, dan bagaimana Anda memverifikasinya?*
   *Jawaban:* Penyusunan skema JSON dan draf rumus numpy normalisasi dot product dibantu oleh LLM. Saya memverifikasinya dengan menjalankan unit test pada matriks vektor acak dan memvalidasi output skema terhadap validator JSON resmi.

---

## 4. Masukan dan Catatan untuk Blok C (Minggu 9)
* Dosen menekankan bahwa pada Minggu 9, klaim rancangan harus dibuktikan dengan kode nyata yang berjalan: teks PDF asli diekstrak, vektor dibangun, dan penolakan kueri tak berdasar harus benar-benar berfungsi.
* Menyiapkan lembar peer review untuk menilai rancangan 2 orang rekan sekelas.

---

## 5. Daftar Periksa Mandiri — Minggu 8 (UTS)
- [x] Salindia presentasi mencakup delapan butir wajib
- [x] Slide bukti memuat kegagalan yang ditemukan sendiri
- [x] Tiga pertanyaan wajib terjawab tanpa berkelit
- [x] Dokumen rancangan dikumpulkan tepat waktu H-1
- [x] Catatan proses UTS terisi lengkap
