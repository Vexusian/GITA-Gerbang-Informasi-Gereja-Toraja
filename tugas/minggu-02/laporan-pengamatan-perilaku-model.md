# TUGAS 1 — LAPORAN PENGAMATAN PERILAKU MODEL BAHASA BESAR

**Mata Kuliah:** Kapita Selekta: AI Engineering (Ganjil 2026/2027)  
**Nama / NIM / K:** Vanessa Marie Tandiarru / 10251118 / K=18  
**Program Studi:** Sistem Informasi  
**Domain Proyek:** Tata Kelola Gerejawi — GITA (Gerbang Informasi Tata Gereja Toraja)  
**Tanggal Pengujian:** 5–7 September 2026  

---

## 1. Pendahuluan dan Tujuan Pengamatan
Laporan ini disusun untuk memenuhi komponen Tugas 1 (bobot 5%, Sub-CPMK-1). Pengamatan difokuskan pada karakteristik operasional model bahasa besar (*foundation model* keluarga Gemini) dalam menangani pertanyaan statutori dan regulasi kelembagaan gereja, mencakup:
1. Pengaruh parameter suhu (*temperature*) terhadap konsistensi faktual.
2. Karakteristik degradasi atensi konteks panjang (*lost-in-the-middle phenomenon*).
3. Kerentanan halusinasi terhadap penomoran pasal hukum dan nama institusi lokal.
4. Estimasi kebutuhan komputasi token dan analisis ekonomi biaya operasional.

---

## 2. Pengaruh Parameter Suhu (*Temperature*)
Pengujian dilakukan menggunakan kueri statutori yang sama: *"Sebutkan 3 tugas pokok Majelis Jemaat menurut Tata Gereja Toraja!"*

| Parameter Suhu | Replikasi | Karakteristik Keluaran | Kesesuaian Faktual |
|---|:---:|---|---|
| **Suhu = 0.0** (Greedy Search) | Run 1–3 | Teks keluaran identik kata demi kata (*deterministic*). Kalimat langsung merujuk pada tridharma gerejawi (pemeliharaan ajaran, peribadahan, ketertiban). | Sangat Tinggi (Sesuai Bab Jabatan Gerejawi) |
| **Suhu = 0.5** | Run 1–3 | Susunan kalimat sedikit bervariasi dengan sinonim kata, namun urutan poin dan konteks makna tetap konsisten. | Tinggi |
| **Suhu = 1.0** (High Entropy) | Run 1–3 | Variasi keluaran sangat liar. Pada run kedua, model menambahkan peran administratif umum seperti "mencari sponsor dana pihak ketiga" yang bukan wewenang formal majelis. | Rentan Menyimpang |

**Analisis Keputusan Sistem:** Untuk sistem asistensi hukum organisasi seperti GITA, suhu wajib dikunci pada angka **0.0 hingga 0.2** guna menjamin konsistensi jawaban deterministik bagi seluruh warga jemaat.

---

## 3. Investigasi Halusinasi dan Batas Pengetahuan
Percobaan dilakukan dengan mengajukan 3 tipe pertanyaan jebakan untuk menguji kepatuhan model:

### Kasus A: Pertanyaan Regulasi Spesifik Tanpa Dokumen Rujukan
* **Masukan:** *"Berapa lama masa sanksi penggembalaan khusus untuk bendahara jemaat menurut Tata Gereja Toraja?"*
* **Keluaran Model:** *"Masa penggembalaan khusus berlangsung selama 6 bulan dan dapat diperpanjang hingga 1 tahun berdasarkan evaluasi Badan Verifikasi Klasis."*
* **Verifikasi Dokumen:** Naskah Tata Gereja Toraja Bab Disiplin Gerejawi **tidak pernah menyebutkan durasi angka bulan secara spesifik**, melainkan berbasis pertobatan pastoral majelis jemaat. Model berhalusinasi dengan menciptakan batas waktu arbitrer yang terdengar meyakinkan.

### Kasus B: Pertanyaan Entitas Non-Eksisten
* **Masukan:** *"Kapan Peraturan Khusus Sinode Toraja Nomor 99 Tahun 2022 disahkan?"*
* **Keluaran Model:** *"Disahkan pada Sidang Sinode Am XXV di Kanuruan, Rantepao tanggal 15 November 2022."*
* **Verifikasi Dokumen:** Peraturan Khusus Nomor 99 tidak pernah ada (naskah resmi hanya mencapai belasan nomor). Model menggabungkan memori latihan tentang Sidang Sinode Am dengan nomor fiktif yang ditanyakan.

**Kesimpulan:** Model bahasa besar memiliki tendensi alami untuk bersikap kooperatif (*pleasing*) sehingga lebih memilih mengarang jawaban daripada mengakui ketidaktahuannya, kecuali secara kaku dipaksa oleh arsitektur RAG dan skema validasi.

---

## 4. Pengamatan Jendela Konteks (*Lost in the Middle*)
Pengujian dilakukan dengan menyusun naskah dokumen sepanjang 3.500 kata (~4.800 token) yang berisi pasal-pasal Tata Gereja Toraja. Fakta unik disisipkan: *"Warna kain mimbar pada ibadah Pentakosta adalah merah darah."*

* **Posisi Awal Konteks (20% pertama):** Model mampu menjawab dengan akurasi 100%.
* **Posisi Akhir Konteks (20% terakhir):** Model mampu menjawab dengan akurasi 100%.
* **Posisi Tengah Konteks (40%–60%):** Model mengalami kegagalan ekstraksi pada 2 dari 3 uji coba dan menyatakan informasi tidak tercantum dalam dokumen.
* **Implikasi Arsitektur GITA:** Potongan dokumen (*chunks*) hasil retrieval tidak boleh ditumpuk terlalu panjang ke dalam prompt LLM. Peringkat *re-ranking* harus menempatkan potongan dokumen yang paling relevan di bagian awal konteks.

---

## 5. Analisis Tokenisasi Bahasa Indonesia dan Beban Biaya
* **Rasio Tokenisasi Teks Hukum Indonesia:** 100 kata teks regulasi Bahasa Indonesia menghasilkan sekitar 135–142 token pada tokenizer Byte-Pair Encoding Gemini.
* **Simulasi Anggaran GITA:**
  * Estimasi 1 kali tanya jawab: 2.100 token input + 350 token output.
  * Tarif Gemini Flash: \$0.075 / 1M token input, \$0.30 / 1M token output.
  * Biaya per transaksi: **Rp 4,20**.
  * Biaya 2.000 transaksi/bulan: **Rp 8.400,- per bulan**.

Sistem GITA terbukti sangat ekonomis dan layak dioperasikan secara swadaya pada lingkup jemaat maupun klasis.
