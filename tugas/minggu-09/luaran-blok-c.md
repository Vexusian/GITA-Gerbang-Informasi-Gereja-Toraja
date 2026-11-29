# TUGAS 3 — LUARAN BLOK C: SISTEM RAG BERBASIS DOKUMEN DAN PENOLAKAN KELUARAN

**Mata Kuliah:** Kapita Selekta: AI Engineering (Ganjil 2026/2027)  
**Nama / NIM / K:** Vanessa Marie Tandiarru / 10251118 / K=18  
**Program Studi:** Sistem Informasi  
**Domain Proyek:** GITA (Gerbang Informasi Tata Gereja Toraja)  
**Tanggal Pengumpulan:** 26 Oktober 2026  

---

## 1. Arsitektur Pipeline RAG yang Dirakit
Sistem RAG GITA telah selesai dirakit penuh menggunakan 3 skrip utama Python:
1. **`project/scripts/ingest_document.py`**: Ekstraksi hierarki PDF naskah `TGT.pdf` (58 halaman) menjadi 158 chunk utuh berstruktur Bab, Pasal, dan Ayat.
2. **`project/scripts/build_vector_index.py`**: Menghasilkan 158 vektor representasi makna 3072-dimensi via model `gemini-embedding-001` dan disimpan dalam file biner `data/processed/vectors.npy` serta metadata `faiss_metadata.json`.
3. **`project/scripts/retrieval.py`**: Modul pencarian semantik menggunakan normalisasi L2 dan Cosine Similarity dot product, dengan Top-K=5 dan similarity threshold 0.75.

---

## 2. Penegakan Kesetiaan pada Sumber (*Faithful Grounding*)
GITA menerapkan 3 mekanisme penegakan kesetiaan:
1. **Kutipan Pasal Eksplisit:** Setiap jawaban diwajibkan mencantumkan nomor pasal, judul pasal, dan nomor halaman naskah fisik.
2. **Verifikasi Silang Metadata:** Backend mencocokkan kembali apakah chunk ID yang dikutip model benar-benar merupakan bagian dari 5 chunk teratas hasil retrieval.
3. **Pemisahan Teks Dokumen vs Pengetahuan Umum:** Model diinstruksikan dalam system prompt untuk menolak memberikan kesimpulan pribadi yang tidak tertulis secara harfiah di teks acuan.

---

## 3. Garis Dasar (*Baseline*) Evaluasi Minggu 9
Pengujian dilakukan terhadap 10 pertanyaan uji berstandar:

| # | Pertanyaan Uji | Jenis Kasus | Chunk Benar Terambil? | Status Respon | Skor Kemiripan |
|---|---|:---:|:---:|:---:|:---:|
| 1 | Apa hakikat dan wujud Gereja Toraja menurut Pasal 2? | Berjawaban | Ya (Pasal 2) | `success` | 0.8995 |
| 2 | Kapan Gereja Toraja dibentuk dan status badan hukumnya? | Berjawaban | Ya (Pasal 3) | `success` | 0.8712 |
| 3 | Apa dokumen Pengakuan Iman Gereja Toraja menurut Pasal 4? | Berjawaban | Ya (Pasal 4) | `success` | 0.8640 |
| 4 | Apa visi dan misi Gereja Toraja? | Berjawaban | Ya (Pasal 5 & 6) | `success` | 0.8521 |
| 5 | Apa bentuk organisasi Gereja Toraja menurut Pasal 8? | Berjawaban | Ya (Pasal 8) | `success` | 0.8192 |
| 6 | Apa saja jenis sakramen dalam Tata Gereja Toraja? | Berjawaban | Ya (Pasal 18 & 19) | `success` | 0.8410 |
| 7 | Bagaimana penjelasan jemaat pada Memori Penjelasan Pasal 2? | Tersebar | Ya (MP Pasal 2) | `success` | 0.8468 |
| 8 | Bagaimana hubungan disiplin gerejawi dan penggembalaan? | Tersebar | Ya (Pasal 25 & 26) | `success` | 0.7930 |
| 9 | Apakah majelis jemaat dapat menunda perjamuan kudus di luar jadwal? | Kasus Batas | Sebagian (Pasal 19) | `insufficient_evidence` | 0.6850 |
| 10 | Berapa besaran uang denda tilang kendaraan di halaman gedung gereja? | Tak Berjawaban | Tidak Ada | `not_found` | 0.4120 |

### Dua Angka Garis Dasar Minggu 9:
* **Tingkat Akurasi Pertanyaan Berjawaban:** $8 / 8 = \mathbf{100\%}$
* **Tingkat Penolakan Benar Pertanyaan Tak Berjawaban:** $2 / 2 = \mathbf{100\%}$
*(Sistem berhasil menolak pertanyaan non-hukum dan menyatakan bukti tidak cukup pada pertanyaan ambigu).*
