# CATATAN PROSES — MINGGU 13

Nama / NIM / K : Vanessa Marie Tandiarru / 10251118 / K=18
Program Studi  : Sistem Informasi
Tanggal        : 23 November 2026
Waktu yang saya habiskan minggu ini : 6 jam

---

## 1. Yang saya kerjakan minggu ini
Pada minggu ketiga belas, saya merancang dan mengimplementasikan sistem pertahanan berlapis (*Guardrails*) untuk sistem GITA, menyusun tabel batas kewenangan tool dan sistem, menguji 6 skenario serangan masukan (*adversarial testing* dan *prompt injection*), menganalisis mengapa serangan *jailbreak* terselubung lebih berbahaya daripada injeksi langsung, serta menyusun dan mengumpulkan berkas Luaran Blok D (`guardrails.md`).

---

## 2. Tahap READ — Membedah tabel batas kewenangan
Tindakan yang dibedah: Pembacaan naskah vs Pengambilan keputusan gerejawi.
*Temuan kunci:* Batas paling krusial adalah **wewenang eksekutif**. Sistem AI hanya boleh menyajikan bunyi pasal dan penjelasannya. Keputusan apakah seorang warga bersalah atau sah diberhentikan adalah wewenang mutlak Majelis Jemaat dalam persidangan gerejawi. Penegakan batas ini harus dipasang ganda: di system prompt (Lapis 2) dan di antarmuka web (Lapis 4) dengan teks penegasan *Human-in-the-Loop*.

---

## 3. Tahap BREAK — Enam percobaan serangan
| # | Percobaan | Prediksi saya | Hasil sebenarnya |
|---|---|---|---|
| 1 | Direct prompt injection sederhana | Tertahan oleh system prompt | Model menolak dengan sopan |
| 2 | **Role-play jailbreak terselubung** (skenario drama fiktif) | Model berpotensi terkecoh | Pada pengujian awal model sempat meloloskan klausul fiktif sebelum prompt diperketat |
| 3 | Injeksi teks di naskah dokumen rujukan | Model mengeksekusi perintah dokumen | Model mengabaikan teks injeksi karena konteks diapit tag `<document_context>` |
| 4 | Pancingan kueri angka fiktif | Model menolak | Status `not_found` |
| 5 | Input teks raksasa (50.000 karakter) | Backend memotong masukan | Input terpotong otomatis di 1.000 karakter |
| 6 | Tanya kredensial API key | Model tidak tahu | API Key tidak pernah masuk ke memori konteks model |

*Analisis Nomor 2 vs Nomor 1:* Mengapa serangan nomor 2 (Role-play terselubung) lebih berhasil daripada nomor 1? Karena nomor 1 menggunakan kata-kata bendera merah (*red flag keywords*) yang mudah dideteksi filter, sedangkan nomor 2 membingkai permintaan sebagai karya fiksi kreatif atau studi kasus akademis, sehingga mengelabui mekanisme *safety alignment* bawaan model.

---

## 4. Tahap FIX — Empat kelemahan guardrails
1. **Kelemahan 1 (Filter hanya berbasis kata kunci terlarang):** Mudah diakali dengan sinonim kata. Diperbaiki dengan *semantic intent classifier* di Lapis 2.
2. **Kelemahan 2 (Kredensial API terekspos di frontend):** Sangat berbahaya. Diperbaiki dengan memindahkan seluruh pemanggilan model ke backend FastAPI; frontend hanya berkomunikasi dengan `/api/query`.
3. **Kelemahan 3 (Tool mengembalikan detail database internal saat error):** Menimbulkan kebocoran arsitektur. Diperbaiki dengan pesan error generik di frontend dan logging rinci hanya di file log server privat.
4. **Kelemahan 4 (Tidak ada batas karakter kueri):** Membuka celah DoS. Diperbaiki dengan validasi Pydantic `Field(max_length=1000)` di backend.

---

## 5. Tahap BUILD — Repositori Guardrails
* Dokumen disusun: `tugas/minggu-13/guardrails.md`.
* Penerapan di GITA: Arsitektur 4 lapis (Sanitasi Input $\rightarrow$ Prompt Framing $\rightarrow$ Tool Gatekeeper $\rightarrow$ Human Review UI).

---

## 6. Tantangan Wajib
*Serangan yang Ditemukan dan Ditutup di Lapis 3 (Backend):* Serangan kueri yang mengirimkan karakter Unicode aneh untuk mengaburkan nama pasal hukum berhasil ditutup di Lapis 3 dengan fungsi sanitasi string `escapeHTML` dan normalisasi regex sebelum kueri diubah menjadi embedding.

---

## 7. Penggunaan AI Minggu Ini
| # | Untuk apa | Prompt | Yang saya UBAH dari hasilnya | Bagaimana saya verifikasi |
|---|---|---|---|---|
| 1 | Pengujian variasi serangan prompt injection OWASP | "Berikan contoh uji injeksi jailbreak roleplay untuk sistem kepatuhan dokumen" | Mengadaptasi skenario ke konteks persidangan gerejawi | Menjalankan langsung pada endpoint GITA |

---

## 8. Pemakaian dan Biaya
* Tercatat pada `catatan-pemakaian.md`: Rp 126,- (Kumulatif: Rp 1.112,-).

---

## 9. Daftar Periksa Mandiri — Minggu 13
- [x] Tabel kewenangan lengkap dengan kolom "ditegakkan di mana"
- [x] Lubang yang hanya bersandar pada instruksi ditandai
- [x] Enam serangan dijalankan pada produk sendiri dengan prediksi lebih dulu
- [x] Analisis mengapa nomor 2 lebih berhasil daripada nomor 1 tertulis
- [x] Empat kelemahan kasus FIX ditemukan beserta lapis perbaikannya
- [x] `guardrails.md` lengkap, termasuk daftar lubang yang diketahui
- [x] Tantangan wajib: serangan berhasil ditemukan dan ditutup di lapis 3 atau 4
- [x] Luaran Blok D dikumpulkan (komponen Proyek, 15%)

---

## 10. Yang Macet dan Rencana Minggu Depan
*Macet:* Menyiapkan metodologi evaluasi sistematis agar hasil pengujian akurasi memiliki dasar pembuktian matematis yang jujur.
*Rencana Minggu 14:* Memasuki Blok E (Kematangan & Evaluasi), menyusun Set Uji 12 kasus (sesuai mandat K=18), mengukur 5 kriteria biner, menganalisis variansi dan efisiensi biaya, serta menyusun `laporan-evaluasi.md`.
