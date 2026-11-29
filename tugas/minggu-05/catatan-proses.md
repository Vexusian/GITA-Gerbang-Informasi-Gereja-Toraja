# CATATAN PROSES — MINGGU 5

Nama / NIM / K : Vanessa Marie Tandiarru / 10251118 / K=18
Program Studi  : Sistem Informasi
Tanggal        : 28 September 2026
Waktu yang saya habiskan minggu ini : 5.5 jam

---

## 1. Yang saya kerjakan minggu ini
Pada minggu kelima, saya merancang kontrak data keluaran terstruktur (*structured output*) menggunakan format JSON Schema, menguji kepatuhan model dalam menghasilkan format data yang valid tanpa teks pembuka liar, mengimplementasikan 4 status hasil pembuktian (`success`, `not_found`, `insufficient_evidence`, `error`), menambahkan mode keluaran ringkas (*summary mode*) sesuai syarat wajib K=18, serta menyusun skema `skema-keluaran.json`.

---

## 2. Tahap READ — Membedah kontrak data keluaran
Empat pertanyaan konsep seputar skema JSON:
1. *Mengapa tipe enum tertutup lebih aman daripada string bebas untuk status?* Karena enum mencegah model menghasilkan status arbitrer (seperti "mungkin_benar" atau "ragu_ragu") yang akan merusak logika *if-else* di backend dan frontend.
2. *Apa fungsi field `sources` sebagai array?* Memungkinkan pelacakan multi-rujukan jika satu jawaban didukung oleh lebih dari satu pasal yang tersebar.
3. *Mengapa skema melarang properti tambahan (`additionalProperties: false`)?* Mencegah model menyuntikkan key/field tak dikenal yang memperbesar ukuran payload dan berpotensi mengekspos penalaran internal yang tidak terverifikasi.
4. *Apa peran `mode` keluaran?* Memenuhi mandat K=18 (genap) untuk menyediakan mode ringkas bagi pengguna mobile atau majelis yang terburu-buru saat persidangan.

---

## 3. Tahap BREAK — Eksperimen kepatuhan format
| # | Percobaan | Prediksi saya | Hasil sebenarnya |
|---|---|---|---|
| 1 | Minta JSON tanpa mode JSON diaktifkan | Model membungkus JSON dengan kata pembuka ("Tentu, ini format JSON Anda...") | JSON terbungkus blok markdown \`\`\`json dengan narasi pembuka |
| 2 | Minta JSON dengan format schema kaku via API | Model menghasilkan JSON valid tanpa pembuka | JSON murni yang langsung lolos fungsi `json.loads()` |
| 3 | Paksa model memasukkan field terlarang | Model mematuhi instruksi `additionalProperties: false` | Model tidak menambahkan field liar |
| 4 | Berikan pertanyaan yang tidak ada jawabannya | Model mengisi field `status: "not_found"` dan `sources: []` | Model patuh: status berubah menjadi `not_found` |
| 5 | Ulangi kueri sama 10 kali (uji variabilitas format) | Struktur JSON tetap identik 100% | Struktur kunci JSON 10/10 konsisten, variasi hanya pada panjang kalimat di field `answer` |

*Analisis Nomor 5:* Dengan JSON Schema terikat (*Structured Outputs API*), tingkat variansi struktur adalah 0% (semua 10 percobaan menghasilkan format yang valid).

---

## 4. Tahap FIX — Analisis 4 keluaran tak sah
* **Kasus A (JSON terpotong di tengah):** Terjadi karena `max_tokens` terlalu rendah. Diperbaiki dengan menaikkan batas token menjadi 800.
* **Kasus B (Nilai enum tidak valid):** Model mengembalikan status `"sukses"`. Diperbaiki dengan menambahkan daftar eksplisit `enum: ["success", "not_found", "insufficient_evidence", "error"]`.
* **Kasus C (JSON secara sintaks valid, namun isi field `sources` mengutip nomor pasal fiktif):**
  * *Mengapa Kasus C paling berbahaya?* Kasus C paling berbahaya karena parser JSON di backend menganggapnya **sukses tanpa error** (tidak ada error sintaks), antarmuka web menampilkan tanda hijau, namun pengguna menerima rujukan hukum palsu yang menyesatkan. Solusinya: backend harus melakukan validasi silang (*cross-reference*) terhadap basis data chunk riil.
* **Kasus D (Format salah pada tipe array):** Field `sources` diisi string tunggal. Diperbaiki dengan tipe `array` beranggotakan objek.

---

## 5. Tahap BUILD — Skema keluaran dan mekanisme penanganan kegagalan
* File dibuat: `tugas/minggu-05/skema-keluaran.json`.
* Penanganan kegagalan 3 langkah di backend:
  1. Parsing JSON dengan `json.loads()`.
  2. Pengecekan tipe dan field wajib via Pydantic model.
  3. Verifikasi ketersediaan chunk ID di knowledge base. Jika salah satu gagal, sistem beralih ke status `error`.

---

## 6. Tantangan Wajib
*Pengujian Mode Keluaran Ganda (K=18 Genap):*
1. **Mode Full:** Menghasilkan latar belakang teologis, uraian pasal 3 paragraf, dan kutipan lengkap.
2. **Mode Summary:** Menghasilkan 2 butir poin inti tindakan majelis dan nomor pasal rujukan singkat.

---

## 7. Penggunaan AI Minggu Ini
| # | Untuk apa | Prompt | Yang saya UBAH dari hasilnya | Bagaimana saya verifikasi |
|---|---|---|---|---|
| 1 | Validasi draf JSON schema draft-07 | "Validasi skema JSON berikut untuk respon RAG hukum" | Menambahkan opsi null pada field opsional (chapter, article) | Diuji menggunakan library `jsonschema` Python |

---

## 8. Pemakaian dan Biaya
* Tercatat pada `catatan-pemakaian.md`: Rp 81,- (Kumulatif: Rp 298,-).

---

## 9. Daftar Periksa Mandiri — Minggu 5
- [x] Empat pertanyaan READ terjawab tanpa mencoba lebih dulu
- [x] Nomor 5 BREAK dijalankan 10 kali dan variasi nilainya dihitung
- [x] Empat keluaran tak sah tahap FIX dianalisis, termasuk mengapa C paling berbahaya
- [x] Skema produk memuat medan bukti dan nilai tak-dapat-ditentukan
- [x] Tabel sepuluh masukan uji terisi
- [x] Penanganan kegagalan tiga langkah ada dan terbukti bekerja
- [x] `instruksi/CATATAN.md` bertambah

---

## 10. Yang Macet dan Rencana Minggu Depan
*Macet:* Menentukan kapan model harus memanggil tool pencarian dokumen secara otonom vs kapan pencarian dijalankan langsung oleh backend.
*Rencana Minggu 6:* Memasuki materi *Function Calling* / Tool Calling, merancang `Document Retrieval Tool`, menetapkan batasan akses, dan mengumpulkan Tugas 2 (Luaran Blok B).
