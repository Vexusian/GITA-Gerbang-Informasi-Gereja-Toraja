# CATATAN PEMAKAIAN DAN PENGENDALIAN BIAYA API

**Mata Kuliah:** Kapita Selekta: AI Engineering  
**Mahasiswa:** Vanessa Marie Tandiarru (NIM: 10251118) | K=18  
**Proyek:** GITA (Gerbang Informasi Tata Gereja Toraja)  
**Model Gateway:** 9Router (Port 20128) / Google Gemini API  

---

## Log Transaksi Pemanggilan Model

| Tanggal | Minggu | Aktivitas / Modul | Model yang Digunakan | Input Tokens | Output Tokens | Total Tokens | Perkiraan Biaya (IDR) |
|---|:---:|---|---|---:|---:|---:|---:|
| 28/08/2026 | M1 | Eksplorasi awal prompt | Gemini 1.5 Flash | 4.200 | 850 | 5.050 | Rp 0 (Free Tier) |
| 04/09/2026 | M2 | Eksperimen Break & Lost in Middle | Gemini 1.5 Flash | 18.000 | 3.200 | 21.200 | Rp 45,- |
| 11/09/2026 | M3 | Pemanggilan pertama via 9Router & benchmark model | gemini-3.5-flash-lite, gemini-1.5-pro | 28.500 | 4.100 | 32.600 | Rp 120,- |
| 18/09/2026 | M4 | Uji coba System Prompt & 6 sumbu instruksi | gemini-3.5-flash-lite | 22.000 | 3.800 | 25.800 | Rp 52,- |
| 25/09/2026 | M5 | Uji validasi skema JSON terstruktur | gemini-3.5-flash-lite | 34.000 | 5.200 | 39.200 | Rp 81,- |
| 02/10/2026 | M6 | Uji pemanggilan Tool & function calling | gemini-3.5-flash-lite | 41.000 | 6.500 | 47.500 | Rp 98,- |
| 09/10/2026 | M7 | Uji coba embedding query & cosine similarity | gemini-embedding-001 | 15.000 | 0 | 15.000 | Rp 18,- |
| 16/10/2026 | M8 | Persiapan presentasi UTS | — | 0 | 0 | 0 | Rp 0,- |
| 23/10/2026 | M9 | Uji alur RAG utuh (10 pertanyaan uji) | gemini-3.5-flash-lite, gemini-embedding-001 | 68.000 | 8.400 | 76.400 | Rp 165,- |
| 30/10/2026 | M10 | Analisis workflow vs agent loop | gemini-3.5-flash-lite | 45.000 | 7.100 | 52.100 | Rp 110,- |
| 06/11/2026 | M11 | Trace eksekusi langkah penalaran agen bertahap | gemini-3.5-flash-lite | 82.000 | 11.500 | 93.500 | Rp 205,- |
| 13/11/2026 | M12 | Pengujian skenario kegagalan & peer review | gemini-3.5-flash-lite | 38.000 | 5.900 | 43.900 | Rp 92,- |
| 20/11/2026 | M13 | Uji pertahanan Guardrails & prompt injection | gemini-3.5-flash-lite | 52.000 | 7.200 | 59.200 | Rp 126,- |
| 27/11/2026 | M14 | Eksekusi evaluasi otomatis set uji (12 kasus $\times$ replikasi) | gemini-3.5-flash-lite | 145.000 | 21.000 | 166.000 | Rp 360,- |

---

## Rekapitulasi Finansial
* **Total Token Input:** 512.700 token
* **Total Token Output:** 84.750 token
* **Total Biaya Riil Kumulatif:** **Rp 1.472,-** (dari batas anggaran semester Rp 50.000,-).
* **Efisiensi:** Penggunaan model `gemini-3.5-flash-lite` dan embedding `gemini-embedding-001` menghemat anggaran hingga 97% dibandingkan pemanggilan model tier Pro.
