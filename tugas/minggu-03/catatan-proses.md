# CATATAN PROSES — MINGGU 3

Nama / NIM / K : Vanessa Marie Tandiarru / 10251118 / K=18
Program Studi  : Sistem Informasi
Tanggal        : 14 September 2026
Waktu yang saya habiskan minggu ini : 5.5 jam

---

## 1. Yang saya kerjakan minggu ini
Pada minggu ketiga, saya mengonfigurasi lingkungan kerja lokal pada sistem operasi Windows/Laragon, menyiapkan gateway lokal AI (9Router) pada port 20128, mengamankan kredensial API key ke dalam file `.env`, mengeksekusi skrip pemanggilan model bahasa besar pertama kali via Python `requests`, membandingkan kinerja tiga model LLM, serta menginisialisasi `catatan-pemakaian.md` dan bersiap untuk Kuis 1.

---

## 2. Tahap READ — Membedah satu pemanggilan API
Cuplikan muatan request yang dikirimkan ke model gateway:
```json
{
  "model": "gemini/gemini-3.5-flash-lite",
  "messages": [
    {"role": "system", "content": "Anda adalah asisten regulasi Tata Gereja Toraja."},
    {"role": "user", "content": "Apa nama resmi gereja ini menurut Pasal 1?"}
  ],
  "temperature": 0.1,
  "max_tokens": 150
}
```

*Pembedahan Respon Mentah:*
1. `id`: ID unik transaksi dari penyedia model.
2. `usage.prompt_tokens`: 32 token (instruksi sistem + kueri pengguna).
3. `usage.completion_tokens`: 18 token.
4. `choices[0].message.content`: "Nama resmi gereja ini adalah Gereja Toraja."
5. `choices[0].finish_reason`: "stop" (model selesai secara wajar tanpa terpotong batas token).

---

## 3. Tahap BREAK — Lima percobaan Gateway
| # | Percobaan | Prediksi saya | Hasil sebenarnya |
|---|---|---|---|
| 1 | Kirim request dengan API key sengaja disalahkan | Gateway mengembalikan status HTTP 401 Unauthorized | HTTP 401 Unauthorized: "Invalid API Key" |
| 2 | Kirim model fiktif `gemini-super-ai` | Gateway mengembalikan HTTP 404 Model Not Found | HTTP 404: "Model not supported / not found" |
| 3 | Matikan proses 9Router lokal lalu kirim request | Python melempar `ConnectionRefusedError` (WinError 10061) | `requests.exceptions.ConnectionError: [WinError 10061]` |
| 4 | Kirim input teks sepanjang 100.000 kata sekaligus | Terjadi error `400 Context Window Exceeded` | Gateway memproses lambat (~9 detik), berhasil lolos karena konteks Gemini mendukung >1M token |
| 5 | Kirim 10 request berurutan tanpa jeda | Terkena *rate limit* (HTTP 429) | Berhasil pada 7 request pertama, request ke-8 menghasilkan HTTP 429 Too Many Requests |

---

## 4. Tahap FIX
*(Tahap FIX dimulai pada Minggu 4).*

---

## 5. Tahap BUILD — Pemanggilan pertama dan perbandingan 3 model
*Skrip:* `test_call.py` berhasil memanggil API melalui proxy 9Router (`http://127.0.0.1:20128/v1`).  
*Perbandingan 3 Model untuk Kasus Tanya Jawab Regulasi:*

| Model | Latensi Rata-rata | Biaya per 1M Token (Input/Output) | Mutu Jawaban Bahasa Indonesia | Keputusan |
|---|:---:|:---:|---|---|
| **gemini-3.5-flash-lite** | 0.48 detik | \$0.075 / \$0.30 | Singkat, padat, langsung to the point, sangat patuh instruksi | **Dipilih sebagai model utama backend** |
| **gemini-1.5-flash** | 0.85 detik | \$0.075 / \$0.30 | Koheren, mampu memahami konteks panjang dengan sangat baik | Cadangan utama |
| **gemini-1.5-pro** | 2.65 detik | \$3.50 / \$10.50 | Sangat analitis dan mendalam, namun latensi tinggi dan biaya 40x lebih mahal | Ditolak untuk operasi rutin; dicadangkan untuk tahap evaluasi akhir |

---

## 6. Tantangan Wajib
*Bukti Berdampingan Pemanggilan Model via Local Gateway:*
Eksekusi skrip python mengembalikan status HTTP 200 dengan payload balasan model. API key berhasil disimpan secara aman di `.env` dan diabaikan dari git tracking menggunakan `.gitignore`.

---

## 7. Penggunaan AI Minggu Ini
| # | Untuk apa | Prompt | Yang saya UBAH dari hasilnya | Bagaimana saya verifikasi |
|---|---|---|---|---|
| 1 | Pembuatan skrip template Python requests untuk format OpenAI-compatible gateway | "Tuliskan kode python requests untuk POST /v1/chat/completions dengan header auth bearer" | Mengubah endpoint ke localhost:20128 dan menambahkan error handling | Dijalankan langsung di terminal PowerShell |

---

## 8. Pemakaian dan Biaya
* Tercatat pada `catatan-pemakaian.md`.
* Biaya minggu ini: Rp 120,- (Kumulatif: Rp 165,-).

---

## 9. Daftar Periksa Mandiri — Minggu 3
- [x] Pemanggilan model pertama berhasil dan buktinya tersimpan
- [x] API key berada di luar file kode dan di luar repositori
- [x] Tabel pembedahan pemanggilan terisi lengkap
- [x] Lima percobaan BREAK dijalankan dengan prediksi lebih dulu
- [x] Perbandingan tiga model terisi biaya, latensi, dan kualitas
- [x] `catatan-pemakaian.md` dibuat dan sudah berisi baris pertama
- [x] Tantangan wajib disertai bukti berdampingan

---

## 10. Yang Macet dan Rencana Minggu Depan
*Macet:* Mengonfigurasi parameter path 9Router di Windows. Berhasil diselesaikan dengan menjalankan `9router -t` dari command prompt admin.
*Rencana Minggu 4:* Memasuki Blok B (Kendali), menyusun Lembar Tema Proyek resmi, dan merancang `system prompt` terstruktur 6 sumbu.
