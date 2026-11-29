# ANALISIS KOMPARATIF: WORKFLOW VS AI AGENT

**Mata Kuliah:** Kapita Selekta: AI Engineering  
**Penyusun:** Vanessa Marie Tandiarru (NIM: 10251118) | K=18  
**Domain Proyek:** GITA (Gerbang Informasi Tata Gereja Toraja)  
**Tanggal:** 2 November 2026  

---

## 1. Perbedaan Mendasar Secara Konseptual

| Dimensi | Pendekatan Workflow (Alur Sekuensial Kaku) | Pendekatan AI Agent (Siklus Nalar-Tindak / ReAct) |
|---|---|---|
| **Pola Kontrol** | Alur langkah telah diprogram secara pasti di kode (*hardcoded sequence*). Jika langkah 2 selesai, mutlak ke langkah 3. | Alur ditentukan secara dinamis oleh model berdasarkan evaluasi keadaan (*state*) saat itu. |
| **Fleksibilitas Pencarian** | Hanya melakukan satu kali kueri retrieval awal. Jika kueri gagal menemukan pasal yang tepat, proses langsung berakhir. | Mampu melakukan perbaikan kueri berulang (*iterative multi-hop search*). Jika chunk pertama belum menjawab, agen dapat mencari pasal pendukung lainnya. |
| **Manajemen Kegagalan** | Mengandalkan blok penanganan error statis (*try-except*). | Mampu mendeteksi bahwa bukti belum cukup (*insufficient evidence*), lalu mengarahkan kueri alternatif ke Memori Penjelasan. |
| **Prediktabilitas Biaya** | Biaya sangat terukur dan deterministik (1x retrieval, 1x LLM call). | Biaya bervariasi tergantung jumlah putaran loop penalaran (*reasoning loops*), rawan terjadi pembengkakan biaya bila terjadi loop tak hingga. |

---

## 2. Diagram Alur Kedua Pendekatan pada Sistem GITA

### A. Diagram Pendekatan Workflow (Alur Teks Tunggal)
```
[Pengguna Input Kueri]
         │
         ▼
[Backend: Embedding Kueri]
         │
         ▼
[Vector Retrieval: Ambil Top-5 Chunks]
         │
         ▼
[LLM Call Tunggal + Konteks Chunks]
         │
         ▼
[Validasi JSON Skema di Backend]
         │
         ▼
[Kirim Respon ke Pengguna]
```

### B. Diagram Pendekatan AI Agent (Alur Multi-Hop & Multimodal)
```
[Pengguna Input: Kueri Studi Kasus Kompleks / Gambar Dokumen]
         │
         ▼
   ┌─────────► [Agen: Siklus Thought / Penalaran Keadaan]
   │                      │
   │                      ▼
   │           [Agen: Action Selection (Pilih Tool)]
   │           ├─► Panggil `search_church_statutes`
   │           └─► Panggil `validate_article_relation`
   │                      │
   │                      ▼
   │           [Backend: Eksekusi Tool & Kembalikan Bukti]
   │                      │
   │                      ▼
   │           [Agen: Observation (Evaluasi Kecukupan Bukti)]
   │                      │
   │                      ├─ Belum Cukup ──┐
   └──────────────────────┘                │
                                           ▼ (Sudah Cukup / Batas Maksimum)
                              [Agen: Sintesis Jawaban Akhir]
                                           │
                                           ▼
                              [Human-in-the-Loop Verification]
                                           │
                                           ▼
                              [Kirim Respon Terstruktur ke UI]
```

---

## 3. Analisis Keputusan Desain pada GITA
* **Untuk Kueri Faktual Langsung:** GITA mempertahankan alur **Workflow cepat** demi efisiensi latensi (<0.8 detik) dan pengendalian biaya.
* **Untuk Kueri Sengketa Prosedural / Gambar Regulasi:** GITA mengaktifkan alur **Agentic multi-hop**, di mana agen menelaah pasal Batang Tubuh terlebih dahulu, lalu secara otomatis menelusuri Memori Penjelasan yang relevan sebelum menyusun kesimpulan akhir.
