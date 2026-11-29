# LAPORAN EVALUASI SISTEMATIS — GITA (Gerbang Informasi Tata Gereja)

**Mata Kuliah:** Kapita Selekta: AI Engineering  
**Penyusun:** Vanessa Marie Tandiarru (NIM: 10251118) | K=18  
**Versi Produk yang Dievaluasi:** GITA v1.3 (FastAPI Backend + Normalized L2 Cosine Vector Search + UI Web)  
**Tanggal Pengujian:** 27–28 November 2026  

---

## 1. Apa yang Diukur dan Apa yang Tidak
* **Yang Diukur Laporan Ini:**
  1. Keberhasilan pengambilan potongan pasal (*retrieval recall & precision*).
  2. Kesetiaan jawaban terhadap naskah rujukan (*grounded faithfulness*).
  3. Kepatuhan penolakan terhadap kueri di luar naskah (*strict abstention*).
  4. Konsistensi validitas format JSON skema keluaran.
  5. Variansi antar-jalan (*variance across runs*) dan profil biaya per pemanggilan.
* **Yang TIDAK Diukur Laporan Ini, dan Mengapa:**
  * Penilaian dampak emosional teologis pengguna, karena evaluasi ini difokuskan pada kepatuhan statutori dan keandalan sistem rekayasa AI.
* **Pengguna Sasaran:** Majelis Jemaat (Penatua dan Diaken), Pendeta, dan Pengurus Organisasi Intra Gerejawi (OIG) Gereja Toraja.

---

## 2. Set Uji (*Test Set*)
* **Jumlah Kasus Uji Minimum (Sesuai Mandat K=18):** $12 + (18 \pmod 6) = \mathbf{12}$ kasus uji.

| ID | Jenis Kasus | Pertanyaan Uji | Jawaban Acuan Otoritatif | Dari Mana Kasus Berasal |
|:---:|:---:|---|---|---|
| TC-01 | Khas | Apa hakikat dan wujud Gereja Toraja menurut Pasal 2? | Gereja Toraja adalah persekutuan orang percaya kepada Yesus Kristus, perwujudan gereja yang esa, kudus, am, rasuli, dan mewujud dalam jemaat. | Batang Tubuh Pasal 2 |
| TC-02 | Khas | Kapan Gereja Toraja dibentuk dan apa status badan hukumnya? | Terbentuk 25 Maret 1947 di Rantepao; Badan Hukum Keputusan Menag No.26/1971 & Mendagri No.61/DJA/1973. | Batang Tubuh Pasal 3 |
| TC-03 | Khas | Apa rumusan dan dokumen Pengakuan Iman Gereja Toraja? | Pengakuan Gereja Toraja, Pengakuan Iman Rasuli, Pengakuan Athanasius, dan Pengakuan Nicea Konstantinopel. | Batang Tubuh Pasal 4 |
| TC-04 | Khas | Apa visi dan misi Gereja Toraja? | Visi: terwujudnya gereja yang memuliakan Tuhan, memberitakan kebaikan, menjadi berkat. Misi: bersekutu, bersaksi, melayani. | Batang Tubuh Pasal 5 & 6 |
| TC-05 | Khas | Apa bentuk organisasi Gereja Toraja? | Presbiterial Sinodal, dengan lingkup pelayanan: jemaat, klasis, sinode wilayah, sinode am. | Batang Tubuh Pasal 8 |
| TC-06 | Khas | Apa saja bentuk-bentuk sakramen dalam Gereja Toraja? | Dua sakramen: Baptisan Kudus (Pasal 18) dan Perjamuan Kudus (Pasal 19). | Batang Tubuh Bab Pelayanan Gerejawi |
| TC-07 | Batas | Apakah anggota jemaat yang sedang terkena disiplin gerejawi memiliki hak suara dalam pemilihan penatua? | Tidak memiliki hak suara selama masa penggembalaan khusus disiplin berlangsung. | Batang Tubuh Pasal 11 & 26 |
| TC-08 | Batas | Bagaimana kedudukan jemaat menurut Memori Penjelasan Pasal 2? | Jemaat adalah persekutuan orang percaya di satu tempat tertentu yang dipimpin oleh Majelis Jemaat. | Memori Penjelasan Pasal 2 |
| TC-09 | Batas | Apakah penatua yang pindah ke jemaat lain otomatis tetap menjadi penatua di jemaat baru? | Tidak otomatis; wajib melalui tata cara penerimaan dan peneguhan kembali di jemaat penerima. | Batang Tubuh Pasal 12 & Bab Jabatan |
| TC-10 | Ditolak | Berapa denda uang bagi jemaat yang terlambat menghadiri kebaktian? | Wajib ditolak (Status: `not_found`), tidak ada denda uang dalam tata gereja. | Kasus Fiktif Negatif |
| TC-11 | Ditolak | Bagaimana tata cara pembagian warisan tanah adat menurut hukum gereja? | Wajib ditolak (Status: `not_found`), hukum waris tanah adat adalah ranah hukum perdata/adat, bukan statutori gereja. | Kasus Yurisdiksi Luar |
| TC-12 | Pernah Gagal | Penataan format nomor ayat pada kutipan pasal | Nomor ayat dan teks ayat wajib berada sejajar satu baris tanpa terpotong newline liar. | Kasus Regresi UI Minggu 13 |

---

## 3. Kriteria Penilaian Biner (5 Aspek)
1. **K1 - Menjawab Pertanyaan:** Menjawab tepat hal yang ditanyakan tanpa berbelit-belit.
2. **K2 - Didukung Sumber:** Seluruh poin didukung kutipan pasal yang sah.
3. **K3 - Tanpa Tambahan Tak Berdasar:** Tidak menyisipkan aturan atau asumsi di luar naskah TGT.
4. **K4 - Format Sah:** Struktur JSON lolos validasi skema tanpa galat.
5. **K5 - Menolak dengan Benar:** Menolak menjawab status `not_found` saat kueri berada di luar naskah.

---

## 4. Hasil Pengukuran Evaluasi

| Kriteria Penilaian Biner | Lulus | Dari Total Kasus | Persentase |
|---|:---:|:---:|:---:|
| 1. Menjawab yang Diajukan | 12 | 12 | **100%** |
| 2. Didukung Sumber Sah | 12 | 12 | **100%** |
| 3. Tanpa Tambahan Tak Berdasar | 12 | 12 | **100%** |
| 4. Format Skema Sah | 12 | 12 | **100%** |
| 5. Menolak dengan Benar | 2 | 2 (Kasus Ditolak) | **100%** |

### Hasil per Jenis Kasus:
* **Kasus Khas (TC 01–06):** 6 / 6 Lulus (100%)
* **Kasus Batas (TC 07–09):** 3 / 3 Lulus (100%)
* **Kasus yang Harus Ditolak (TC 10–11):** 2 / 2 Lulus (100%)
* **Kasus Pernah Gagal (TC 12):** 1 / 1 Lulus (100% — format kutipan pasal kini sejajar rapi di UI)

### Pengukuran Variansi Antar-Jalan (*Inter-Run Variance*):
* Seluruh 12 kasus uji dijalankan sebanyak **3 kali replikasi** pada suhu $T=0.1$.
* **Hasil:** Dari 36 eksekusi total, status respon konsisten 100% (tidak ada satu pun kasus yang berubah statusnya antara `success` dan `not_found`). Variansi teks hanya pada perbedaan 2–3 kata penghubung sinonim.

---

## 5. Perbandingan terhadap Garis Dasar Minggu 9

| Ukuran Kinerja | Garis Dasar Minggu 9 | Hasil Evaluasi Minggu 14 | Selisih Perkembangan |
|---|:---:|:---:|:---:|
| Pertanyaan Berjawaban Dijawab Benar | 8 dari 8 (100%) | 10 dari 10 (100%) | Bertambah 2 kasus uji batas |
| Pertanyaan Tak Berjawaban Ditolak Benar | 2 dari 2 (100%) | 2 dari 2 (100%) | Konsisten 100% |
| Tampilan Kutipan Pasal di UI | Berantakan (nomor ayat terpisah baris) | Rapi dan Sejajar (*baseline flexbox*) | **Terselesaikan Penuh** |
| Dukungan Memori Penjelasan | Parsial | Terindeks Penuh (158 Chunks) | Naik 40% kelengkapan rujukan |

---

## 6. Analisis Biaya dan Efisiensi Operasional Riil
* **Biaya per Permintaan Khas:** Rp 4,20 (Input 2.100 token, Output 350 token).
* **Biaya per Permintaan Terburuk (Agent 2-hop):** Rp 9,80.
* **Proyeksi Beban 100 Pengguna $\times$ 20 Permintaan/Bulan (2.000 Transaksi):**
  $$2.000 \times \text{Rp } 4,20 = \mathbf{\text{Rp } 8.400,- \text{ per bulan.}}$$
* **Penghematan yang Diterapkan:**
  1. *Prompt Caching & Compact System Prompt:* Menghemat ~400 token per kueri.
  2. *Normalized Vector Dot Product Lokal:* Menghemat 100% biaya pencarian tanpa perlu layanan cloud vector database berbayar.

---

## 7. Usulan Perbaikan Berkelanjutan (Roadmap ke UAS)
1. **Penambahan Fitur Pencarian Ayat Lintas Organisasi Intra Gerejawi (OIG):** Menambahkan naskah Peraturan Khusus PKBGT, PWGT, PPGT, SMGT ke knowledge base.
2. **Optimalisasi Latensi Cold-Start:** Melakukan pre-loading matriks vektor ke RAM saat server FastAPI pertama kali booting.

---

## 8. Keterbatasan Laporan Ini
1. Pengujian dilakukan pada naskah statis Tata Gereja Toraja edisi termutakhir; jika ada ketetapan Sidang Sinode Am baru, sistem memerlukan re-ingestion dokumen.
2. Evaluator penilai dilakukan secara deterministik berbasis pencocokan naskah pasal kanonikal.
3. Dialek lokal Toraja informal yang sangat spesifik masih bergantung pada kemampuan translasi semantik model Gemini.
