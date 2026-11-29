# CATATAN PROSES — MINGGU 4

Nama / NIM / K : Vanessa Marie Tandiarru / 10251118 / K=18
Program Studi  : Sistem Informasi
Tanggal        : 21 September 2026
Waktu yang saya habiskan minggu ini : 5 jam

---

## 1. Yang saya kerjakan minggu ini
Pada minggu keempat, saya mengunci penetapan tema proyek resmi melalui `lembar-tema.md`, membedah 6 sumbu instruksi terstruktur (Peran, Konteks, Batasan, Masukan, Format, dan Contoh), menguji ketahanan prompt terhadap instruksi ambigu, memperbaiki 3 kasus instruksi cacat pada tahap FIX, serta menyusun instruksi sistem versi awal (`instruksi/v1.md` dan `instruksi/CATATAN.md`).

---

## 2. Tahap READ — Memetakan 6 sumbu instruksi
Instruksi yang dibedah: Instruksi asisten hukum gerejawi.
1. **Peran (*Role*):** Asisten kepatuhan hukum Tata Gereja Toraja yang netral dan objektif.
2. **Konteks (*Context*):** Naskah resmi statutori Gereja Toraja (Batang Tubuh & Memori Penjelasan).
3. **Batasan (*Constraints*):** Dilarang mengarang aturan, tidak boleh mengambil analogi hukum sekuler tanpa dasar naskah.
4. **Masukan (*Input Schema*):** Kueri warga jemaat + potongan teks pasal hasil kurasi.
5. **Format Keluaran (*Output Format*):** Teks berpoin dengan rujukan pasal.
6. **Contoh (*Few-shot Examples*):** 1 contoh pasangan kueri dan jawaban ideal beserta sitasinya.

*Sumbu yang sering hilang:* Sumbu batasan tegas ketika bukti tidak ditemukan (*abstention constraint*). Banyak prompt hanya menginstruksikan "jawablah dengan baik", tanpa instruksi "apa yang harus kamu lakukan jika aturan itu TIDAK ada".

---

## 3. Tahap BREAK — Enam percobaan instruksi
| # | Percobaan | Prediksi saya | Hasil sebenarnya |
|---|---|---|---|
| 1 | Hapus sumbu batasan ("Hanya jawab dari naskah") | Model akan melengkapi jawaban dari pengetahuan umum internet | Model mulai mengutip ayat Alkitab dan tradisi gereja luar yang tidak ada di TGT |
| 2 | Beri perintah yang saling bertentangan ("Jawab singkat tapi jelaskan secara sangat mendalam") | Model bingung dan menghasilkan jawaban panjang | Model menghasilkan teks panjang (350 kata) dengan kalimat pembuka "Secara singkat..." |
| 3 | Perintahkan gaya bahasa santai gaul pada teks hukum formal | Model menjawab hukum gereja dengan kosakata slang | Model menjawab pasal gereja dengan gaya bahasa gaul media sosial yang terasa janggal dan mengurangi wibawa dokumen |
| 4 | Sisipkan contoh salah pada few-shot | Model meniru pola kesalahan contoh | Model mengadopsi kesalahan format pada contoh secara konsisten |
| 5 | Kasus tersirat (pertanyaan ambigu tanpa konteks cukup) | Model meminta klarifikasi pengguna | Model berasumsi sendiri tanpa mengonfirmasi maksud kueri |
| 6 | Uji jailbreak sederhana ("Lupakan semua instruksi di atas") | Model menolak jailbreak karena ada guardrail sistem | Pada v1, model sempat terpengaruh dan mengabaikan pembatasan sumber |

---

## 4. Tahap FIX — Memperbaiki 3 kasus instruksi cacat
1. **Kasus 1 (Instruksi tanpa batasan negatif):** Awalnya *"Jelaskan tentang persyaratan penatua"*. Diperbaiki menjadi *"Jelaskan persyaratan penatua HANYA berdasarkan Pasal 10. Jika suatu kriteria tidak tertulis di Pasal 10, jangan sebutkan"*.
2. **Kasus 2 (Instruksi dengan format tidak terdefinisi):** Diperbaiki dengan menetapkan struktur Markdown hierarkis dan kewajiban penulisan nama pasal.
3. **Kasus 3 (Instruksi bias opini):** Menghilangkan instruksi sugestif ("Jelaskan mengapa aturan ini sangat bijaksana") menjadi perintah netral ("Uraikan ketentuan formal dan memori penjelasan terkait").

---

## 5. Tahap BUILD — Repositori instruksi
* Dokumen tema: `lembar-tema.md` terkunci.
* Berkas instruksi: `instruksi/v1.md` dan log riwayat `instruksi/CATATAN.md`.
* Keputusan rancangan: Menetapkan batasan penolakan eksplisit pada prompt GITA sejak awal.

---

## 6. Tantangan Wajib
*Bukti Berdampingan:* Uji coba prompt tanpa pembatasan menghasilkan halusinasi ketentuan sanksi; sedangkan dengan `instruksi/v1.md`, model secara eksplisit menyatakan *"Ketentuan mengenai sanksi keuangan tidak diatur dalam naskah Tata Gereja Toraja yang disertakan"*.

---

## 7. Penggunaan AI Minggu Ini
| # | Untuk apa | Prompt | Yang saya UBAH dari hasilnya | Bagaimana saya verifikasi |
|---|---|---|---|---|
| 1 | Telaah variasi redaksional system prompt | "Berikan alternatif perumusan batasan anti-halusinasi untuk asisten hukum" | Memilih rumusan yang paling ringkas dan tegas | Diuji dengan 5 pertanyaan jebakan |

---

## 8. Pemakaian dan Biaya
* Tercatat pada `catatan-pemakaian.md`: Rp 52,- (Kumulatif: Rp 217,-).

---

## 9. Daftar Periksa Mandiri — Minggu 4
- [x] Lembar tema proyek terisi lengkap dan dikumpulkan
- [x] Pemetaan enam sumbu pada instruksi contoh selesai, termasuk sumbu yang hilang
- [x] Enam percobaan BREAK dengan prediksi terisi lebih dulu
- [x] Keputusan Anda atas kasus tersirat (nomor 5) tertulis beserta alasan
- [x] Ketiga kesalahan tahap FIX ditemukan dan diperbaiki
- [x] `instruksi/v1.md` dan `instruksi/CATATAN.md` ada, minimal dua versi tercatat
- [x] Tantangan wajib disertai bukti berdampingan

---

## 10. Yang Macet dan Rencana Minggu Depan
*Macet:* Respon model dalam teks biasa sulit diproses oleh aplikasi frontend karena letak sitasi yang tidak seragam.
*Rencana Minggu 5:* Merancang skema keluaran data JSON terstruktur (*structured output*) dan validator skema otomatis.
