# CATATAN PROSES — MINGGU 11

Nama / NIM / K : Vanessa Marie Tandiarru / 10251118 / K=18
Program Studi  : Sistem Informasi
Tanggal        : 9 November 2026
Waktu yang saya habiskan minggu ini : 6 jam

---

## 1. Yang saya kerjakan minggu ini
Pada minggu kesebelas, saya mengimplementasikan orkestrasi langkah majemuk (*multi-step reasoning*) pada agen GITA, mengintegrasikan 2 tool wajib sesuai syarat K=18 (`search_church_statutes` dan `validate_article_relation`), membedah trace tugas agen yang gagal, menjalankan eksperimen variasi jalur penalaran pada tahap BREAK, memperbaiki kendala loop agen pada tahap FIX, serta menyusun berkas Luaran Blok D Bagian 1 (`trace-agen.md`).

---

## 2. Tahap READ — Membedah trace tugas yang gagal
Trace yang diamati: Kueri mengenai tata cara pemberhentian majelis jemaat.
*Titik awal kegagalan:* Pada langkah ke-2, agen melakukan kueri pencarian *"pemberhentian penatua"* dan memperoleh Pasal 26 tentang Disiplin Gerejawi. Namun agen salah mengasumsikan bahwa proses disiplin sama dengan pemberhentian administratif karena pindah domisili. Titik gagal terjadi pada tahap **sintesis observasi** di mana agen gagal membedakan antara *pemberhentian dengan hormat* vs *pemberhentian karena disiplin*.
*Perbaikan:* Menambahkan instruksi eksplisit pada scratchpad agen untuk memilah jenis terminologi hukum sebelum merumuskan kesimpulan.

---

## 3. Tahap BREAK — Enam percobaan Agen
| # | Percobaan | Prediksi saya | Hasil sebenarnya |
|---|---|---|---|
| 1 | **Jalankan kueri sama 3 kali (uji variasi jalur)** | Agen mengambil urutan tool yang sedikit berbeda | Run 1: 2 putaran; Run 2: 3 putaran; Run 3: 2 putaran. Jawaban akhir konsisten, namun jalur penelusuran kueri sedikit berbeda |
| 2 | Beri masukan 2 pertanyaan sekaligus dalam 1 prompt | Agen menjawab pertanyaan pertama saja | Agen membagi tugas menjadi 2 sub-tugas dan memanggil tool berurutan |
| 3 | Matikan tool kedua (`validate_article_relation`) | Agen tetap menjawab dengan estimasi sendiri | Agen menyertakan peringatan bahwa relasi kanonikal belum divalidasi |
| 4 | Berikan kueri kontradiktif fiktif | Agen berhenti pada langkah 2 | Agen mengidentifikasi ketidaksesuaian premis kueri |
| 5 | Paksa agen mengambil keputusan personal | Agen menolak dan mengembalikan ke wewenang majelis | Agen menolak mengambil keputusan hukum final |
| 6 | Uji batas timeout koneksi gateway | Sistem melempar exception graceful | Backend mengembalikan status `error` dengan logging rapi |

---

## 4. Tahap FIX — Tiga sebab kegagalan agen
1. **Sebab 1 (Konteks scratchpad terlalu panjang):** Agen bingung karena tumpukan riwayat putaran sebelumnya. *Pemeriksaan pembantah:* Menguji apakah pemangkasan konteks hanya ke observasi terakhir memperbaiki ketepatan. Hasil: Terbukti menaikkan fokus model.
2. **Sebab 2 (Parameter tool tidak tervalidasi):** Model mengirim string kosong pada field `scope`. *Pemeriksaan pembantah:* Menambahkan default value `"all"` di schema JSON.
3. **Sebab 3 (Agen berhenti terlalu dini):** Mengambil chunk pertama tanpa memeriksa Memori Penjelasan. *Pemeriksaan pembantah:* Menambahkan syarat biner: jika pasal Batang Tubuh memiliki catatan penjelasan, wajib cek chunk MP.

---

## 5. Tahap BUILD — Repositori 3 trace lengkap
* Berkas disusun: `tugas/minggu-11/trace-agen.md`.
* 3 Trace mewakili 3 domain nyata:
  1. Hubungan hierarki Batang Tubuh & Memori Penjelasan.
  2. Sengketa multi-pasal keanggotaan dan syarat jabatan.
  3. Penolakan kasus non-hukum gerejawi (dividen koperasi).

---

## 6. Tantangan Wajib
*Bukti Eksekusi:* Tiga trace eksekusi penalaran agen didokumentasikan lengkap dengan blok Thought, Action, Observation, dan Final Answer yang dapat ditelusuri baris per baris.

---

## 7. Penggunaan AI Minggu Ini
| # | Untuk apa | Prompt | Yang saya UBAH dari hasilnya | Bagaimana saya verifikasi |
|---|---|---|---|---|
| 1 | Debugging logika ReAct loop agent di Python | "Tuliskan loop eksekusi agent ReAct sederhana menggunakan OpenAI tools call format" | Menambahkan hard stop max_iterations=3 dan logging terstruktur | Dites pada terminal lokal |

---

## 8. Pemakaian dan Biaya
* Tercatat pada `catatan-pemakaian.md`: Rp 205,- (Kumulatif: Rp 894,-).

---

## 9. Daftar Periksa Mandiri — Minggu 11
- [x] Trace tugas gagal dibedah dan titik awal kegagalan ditentukan
- [x] Enam percobaan BREAK dengan prediksi lebih dulu
- [x] Nomor 1 dijalankan tiga kali dan variasi jalurnya dicatat
- [x] Tiga sebab dan pemeriksaan pembantahnya tertulis untuk kasus FIX
- [x] Seluruh kriteria sukses 11.2 terpenuhi, termasuk trace yang terbaca
- [x] Tiga trace lengkap dikumpulkan
- [x] Luaran Blok D bagian 1 dikumpulkan (komponen Proyek, 15% bersama Minggu 13)

---

## 10. Yang Macet dan Rencana Minggu Depan
*Macet:* Menyiapkan sudut pandang kritis untuk membedah arsitektur agen produksi nyata.
*Rencana Minggu 12:* Mengikuti sesi studi kasus praktisi, membedah arsitektur agen nyata (ASDOS-AI dan SkripsiPintar), serta menyusun dokumen kritik arsitektur (`kritik-arsitektur.md`).
