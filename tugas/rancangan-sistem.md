# Rancangan Sistem GITA

## 1. Gambaran Proyek

**GITA (Gerbang Informasi Tata Gereja)** adalah asisten AI untuk menjawab pertanyaan tentang tata gereja berdasarkan dokumen resmi Gereja Toraja. Pengguna dapat mengirim pertanyaan teks atau gambar beserta pertanyaan. Jawaban disertai referensi dokumen agar dapat diperiksa kembali oleh pengguna.

## 2. Komponen Sistem

| Komponen | Fungsi |
|---|---|
| Antarmuka pengguna | Menerima pertanyaan teks atau gambar beserta pertanyaan, lalu menampilkan jawaban dan referensi. |
| Backend | Mengatur alur pemrosesan, menjalankan retrieval, mengelola pemanggilan tool, serta memvalidasi output. |
| AI Gateway | Menjadi lapisan perantara antara backend dan penyedia/model AI untuk mengelola permintaan model secara terpusat. |
| Model AI | Memahami input gambar jika ada dan menyusun jawaban berdasarkan pertanyaan serta potongan dokumen hasil retrieval. |
| Document Retrieval Tool | Menyediakan fungsi pencarian dokumen yang dapat dipanggil model pada alur gambar. Backend memvalidasi dan menjalankan tool ini. |
| Embedding | Mengubah pertanyaan dan potongan dokumen menjadi vektor agar dapat dicari berdasarkan kemiripan makna. |
| Semantic search | Mencari potongan dokumen dengan embedding yang paling relevan terhadap kueri. |
| Knowledge base | Menyimpan teks dokumen resmi yang sudah diproses, embedding, dan metadata sumber. |
| Validator output | Memeriksa format JSON, field wajib, dan tipe data. |

## 3. Alur Pemrosesan Input

### A. Input Text-Only

1. Pengguna mengirim pertanyaan teks melalui antarmuka.
2. Backend menerima pertanyaan dan meminta layanan embedding menghasilkan embedding kueri.
3. Backend menjalankan semantic search terhadap indeks embedding dalam knowledge base.
4. Knowledge base mengembalikan chunk paling relevan beserta metadata sumber kepada backend.
5. Backend meneruskan permintaan ke model AI melalui AI Gateway, dengan menyertakan pertanyaan dan chunk hasil retrieval.
6. Model menyusun jawaban berdasarkan bukti yang diberikan dan menghasilkan output terstruktur. Respons model kembali melalui AI Gateway ke backend.
7. Backend memvalidasi skema output dan referensi sumber.
8. Jika valid, backend mengirim jawaban dan referensi kepada pengguna. Jika tidak valid, sistem menampilkan pesan kegagalan yang jelas.

### B. Input Gambar + Teks Pertanyaan

1. Pengguna mengirim gambar beserta pertanyaan.
2. Backend meneruskan gambar dan pertanyaan kepada model AI.
3. Model memahami isi gambar dan maksud pertanyaan, lalu meminta pencarian melalui `Document Retrieval Tool`.
4. Backend memvalidasi permintaan tool dan menjalankannya. Kueri pencarian diubah menjadi embedding, lalu digunakan untuk semantic search.
5. Knowledge base mengembalikan chunk relevan beserta metadata sumber kepada backend.
6. Backend meneruskan pertanyaan dan hasil retrieval kepada model AI melalui AI Gateway.
7. Model menyusun jawaban berdasarkan bukti hasil retrieval dan menghasilkan output terstruktur. Respons dikembalikan melalui AI Gateway ke backend.
8. Backend memvalidasi skema output dan referensi sumber sebelum mengirim jawaban kepada pengguna.

> Jika gambar dikirim tanpa pertanyaan, pengguna tidak dapat menekan tombol *submit*.

## 4. Pengolahan Dokumen dan Knowledge Base

Dokumen resmi Gereja Toraja dalam format PDF diproses sebelum digunakan untuk pencarian:

1. **Ekstraksi teks:** mengambil teks dari dokumen PDF menggunakan metode pemrosesan dokumen yang ditetapkan dalam implementasi sistem.
2. **Chunking:** membagi teks dokumen menjadi beberapa potongan (chunk) agar dapat diproses dan dicari secara terpisah.
3. **Metadata:** menyimpan informasi seperti judul dokumen, nama file, nomor halaman, serta BAB/Pasal/Ayat jika tersedia.
4. **Embedding:** mengubah setiap chunk menjadi representasi vektor menggunakan layanan embedding.
5. **Pengindeksan:** menyimpan chunk, embedding, dan metadata dokumen ke dalam basis data vektor agar dapat ditemukan melalui semantic search.

> Ketika ada pertanyaan baru, sistem membuat embedding kueri dan membandingkannya dengan embedding chunk yang tersimpan. Retrieval awal direncanakan mengambil maksimal 5 chunk; nilai ini perlu dievaluasi melalui pengujian. Similarity threshold yang digunakan adalah 0.75.

## 5. Output Control

- Output model menggunakan JSON dengan field `status`, `answer`, dan `sources`.
- Status yang direncanakan: `success`, `not_found`, `insufficient_evidence`, dan `error`.
- Backend memvalidasi struktur JSON, dan tipe data.
- Pengguna dapat memeriksa jawaban pada referensi sumber.
- Jika bukti tidak ditemukan atau tidak cukup, sistem harus menyatakannya dengan jelas dan tidak mengarang ketentuan.

## 6. Tools dan Batas Akses

- Tool yang direncanakan adalah `Document Retrieval Tool`.
- Tool menerima kueri dan mengembalikan chunk relevan beserta metadata sumber.
- Tool calling digunakan pada alur gambar + pertanyaan, ketika model meminta pencarian berdasarkan pemahamannya terhadap gambar dan pertanyaan.
- Untuk input teks, backend langsung menjalankan retrieval tanpa pemanggilan tool oleh model.
- Model tidak mengakses knowledge base atau database secara langsung. Semua pencarian dijalankan melalui backend.
- Komunikasi backend dengan penyedia/model AI melewati AI Gateway agar permintaan model dikelola melalui satu lapisan. Gateway tidak menggantikan backend dan tidak menjalankan retrieval dokumen.

## 7. Grounding dan Evaluasi

Knowledge base hanya menggunakan dokumen kebijakan resmi Gereja Toraja. Jawaban substantif harus didukung oleh chunk hasil retrieval dan menyertakan referensi yang dapat ditelusuri.

**Potensi keberhasilan**
- Semantic search menemukan teks relevan meskipun kata-kata dalam pertanyaan berbeda dari dokumen.
- Metadata sumber membantu pengguna memeriksa dasar jawaban.
- Konteks dokumen membatasi jawaban agar tetap berlandaskan sumber resmi.

**Potensi kegagalan**
- Bukti relevan tidak ditemukan.
- Ekstraksi teks atau OCR tidak akurat.
- Chunking memisahkan bagian yang seharusnya dibaca bersama.
- Model menghasilkan klaim yang tidak didukung bukti.
- Output JSON atau referensi tidak sesuai skema.

> Hal-hal tersebut masih berupa hipotesis rancangan dan perlu diuji. Evaluasi mencakup relevansi retrieval, kualitas jawaban, ketepatan referensi, dan penanganan kondisi ketika bukti tidak cukup.

## 8. Risiko, Mitigasi, dan Rencana Pengembangan

| Risiko | Mitigasi |
|---|---|
| Retrieval gagal menemukan bukti yang relevan. | Evaluasi chunking, embedding, metode retrieval, Top-K, dan threshold similarity. |
| Integrasi model, embedding API, dan backend mengalami kendala. | Uji setiap komponen secara terpisah dan dikembangkan bertahap. |

| Minggu | Target |
|---|---|
| 9–10 | Persiapan PDF, ekstraksi teks, chunking, dan metadata. |
| 11–12 | Pembangunan knowledge base, embedding, dan semantic search. |
| 13–14 | Integrasi model AI, retrieval tool, backend, output JSON, dan validasi referensi. |
| 15 | Pengujian, evaluasi, perbaikan, dan dokumentasi hasil. |
| 16 | Finalisasi sistem, materi presentasi, dan persiapan demonstrasi. |

## Prinsip Utama

Backend mengendalikan akses ke knowledge base, menjalankan pencarian, dan memvalidasi output. Model AI menyusun jawaban berdasarkan bukti yang ditemukan. Pengguna dapat menelusuri referensi untuk memverifikasi informasi.
