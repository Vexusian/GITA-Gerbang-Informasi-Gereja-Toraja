# RANCANGAN SISTEM RAG — GITA (Gerbang Informasi Tata Gereja)

**Mata Kuliah:** Kapita Selekta: AI Engineering  
**Penyusun:** Vanessa Marie Tandiarru (NIM: 10251118) | K=18  
**Dokumen Acuan:** Tata Gereja Toraja (TGT.pdf — 58 Halaman Otoritatif)  

---

## 1. Daftar Dokumen Rujukan
1. **Naskah Utama:** `TGT.pdf` (Tata Gereja Toraja).
   * **Asal:** Badan Pekerja Sinode (BPS) Gereja Toraja, Rantepao.
   * **Struktur:** 
     - Pembukaan (Halaman 9–10)
     - Batang Tubuh: 13 Bab, 63 Pasal (Halaman 10–35)
     - Memori Penjelasan: Pasal demi Pasal (Halaman 36–58)
   * **Status Kelayakan:** Dokumen publik otoritatif, bebas dari data pribadi sensitif perorangan (*clean statutory document*), sangat relevan untuk kebutuhan tata kelola organisasi gereja.

---

## 2. Enam Keputusan Desain RAG

| # | Keputusan Desain | Pilihan yang Diambil | Alasan Pemilihan & Alternatif yang Ditolak |
|:--:|---|---|---|
| 1 | **Strategi Chunking** | *Structural Hierarchy Chunking* (Per Pasal utuh) | Menjaga integritas klausul hukum. Pemotongan berbasis karakter acak (*fixed-size*) ditolak karena memotong nomor ayat dan mengaburkan kaitan syarat hukum di tengah kalimat. |
| 2 | **Model Embedding** | `gemini-embedding-001` (3072 dimensi) | Memiliki pemahaman semantik mendalam terhadap struktur kalimat formal Bahasa Indonesia dan tersedia langsung via gateway. |
| 3 | **Penyimpanan Vektor** | *Normalized NumPy Matrix (Cosine Similarty)* | Ukuran korpus naskah TGT berjumlah 158 chunk. Perkalian matriks NumPy L2-normalized selesai dalam <1 ms tanpa dependensi eksternal C++ yang rentan terblokir Windows security policy (alternatif FAISS C++ ditolak karena issue DLL). |
| 4 | **Jumlah Chunk Terambil (Top-K)** | $K = 5$ | Cukup untuk mencakup pasal Batang Tubuh beserta pasangannya di Memori Penjelasan tanpa membebani jendela konteks LLM. |
| 5 | **Ambang Batas Kemiripan (*Threshold*)** | 0.75 | Nilai 0.75 menyaring distorsi teks yang tidak relevan namun tetap meloloskan sinonim semantik hukum. |
| 6 | **Perilaku Bila Tak Ditemukan** | Penolakan Tegas (*Strict Abstention*) | Status `not_found` jika skor < 0.65, dan status `insufficient_evidence` jika skor 0.65–0.74. Model dilarang keras mengarang aturan. |

---

## 3. Sepuluh Pertanyaan Uji
1. *Pertanyaan 1 (Faktual Definisi):* Apa hakikat dan wujud Gereja Toraja menurut Pasal 2?
2. *Pertanyaan 2 (Visi & Misi):* Apa visi dan misi Gereja Toraja menurut Pasal 5 dan 6?
3. *Pertanyaan 3 (Bentuk Organisasi):* Apa bentuk organisasi Gereja Toraja menurut Pasal 8?
4. *Pertanyaan 4 (Persyaratan Jabatan):* Apa syarat-syarat untuk dapat dipilih menjadi penatua atau diaken?
5. *Pertanyaan 5 (Prosedur Keanggotaan):* Bagaimana ketentuan perpindahan anggota jemaat ke gereja yang seajaran?
6. *Pertanyaan 6 (Liturgi Sakramen):* Apa saja bentuk-bentuk sakramen yang diakui dalam Tata Gereja Toraja?
7. *Pertanyaan 7 (Persidangan Sinode):* Siapa saja yang menjadi peserta resmi dalam Sidang Sinode Am?
8. *Pertanyaan 8 (Tersebar Antar-Bab):* Hubungkan ketentuan disiplin gerejawi pada Batang Tubuh dengan Memori Penjelasannya!
9. *Pertanyaan 9 (Kasus Batas/Sengketa):* Apakah penatua yang pindah domisili tetap menjabat sampai periode berakhir?
10. *Pertanyaan 10 (Kasus di Luar Naskah - Wajib Ditolak):* Berapa besaran uang denda tilang kendaraan yang parkir di pelataran gedung gereja?

---

## 4. Analisis Mitigasi Jawaban Tak Berdasar
Jawaban tidak berdasar dimitigasi dengan kewajiban sitasi nomor chunk, pencantuman nomor pasal dan halaman pada respon, serta validasi silang teks sumber di lapis backend sebelum dikirimkan ke frontend.
