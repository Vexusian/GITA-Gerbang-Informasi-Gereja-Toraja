# CATATAN PROSES — MINGGU 1

Nama / NIM / K : Vanessa Marie Tandiarru / 10251118 / K=18
Program Studi  : Sistem Informasi
Tanggal        : 31 Agustus 2026
Waktu yang saya habiskan minggu ini : 4 jam

---

## 1. Yang saya kerjakan minggu ini
Pada minggu pertama ini, saya mempelajari orientasi perkuliahan Kapita Selekta: AI Engineering, memahami perbedaan disiplin ilmu rekayasa AI terhadap Data Science dan Rekayasa Perangkat Lunak konvensional, menghitung batasan angka lingkup proyek berdasarkan kode peserta K=18, serta memetakan tiga calon persoalan nyata di bidang Sistem Informasi dan tata kelola gerejawi untuk proyek semester ini.

---

## 2. Tahap READ — Tiga persoalan, satu peta
| # | Persoalan | Disiplin yang tepat | Alasan |
|---|---|---|---|
| 1 | Menghitung sisa kuota SKS mahasiswa dari transkrip | Rekayasa Perangkat Lunak Konvensional (Rule-based) | Persoalan ini memiliki aturan aritmatika dan logika deterministik yang kaku, sehingga tidak memerlukan penafsiran bahasa probabilistik. |
| 2 | Memperkirakan jumlah pengunjung pelabuhan bulan depan dari data 5 tahun | Data Science / Machine Learning Klasik (Time Series) | Persoalan ini adalah prediksi numerik berbasis pola statistik dan regresi deret waktu, bukan pemrosesan teks atau generasi bahasa. |
| 3 | Meringkas 40 laporan survei lapangan menjadi tabel temuan berformat tetap | AI Engineering (LLM-based) | Persoalan ini menuntut pemahaman bahasa alami yang tidak terstruktur, sintesis informasi kualitatif, dan ekstraksi ke dalam skema terstruktur. |

**Pertanyaan analisis:** Persoalan nomor berapa yang berubah jawabannya kalau jumlah datanya menjadi 40.000, bukan 40?
*Jawaban:* Persoalan **nomor 3**. Jika jumlah laporan bertambah menjadi 40.000, batasan jendela konteks (*context window*) dan biaya pemanggilan model LLM akan menjadi kendala utama. Pendekatan LLM naif (menempelkan seluruh teks ke satu prompt) tidak lagi memungkinkan; sistem memerlukan arsitektur data engineering lanjutan (map-reduce, batch pipeline, atau alur embedding/RAG terindeks).

---

## 3. Tahap BREAK — Pertanyaan yang sama, jawaban yang berbeda
*Model yang diuji: Gemini Flash (28 Agustus 2026)*

| # | Percobaan | Prediksi saya | Hasil sebenarnya | Prediksi tepat? |
|---|---|---|---|---|
| 1 | Ajukan satu pertanyaan faktual sempit tentang struktur organisasi Gereja Toraja ke model, 3 kali di chat baru | Model akan menjawab dengan variasi kalimat berbeda namun substansinya tetap | Kalimat pembuka dan penataan poin selalu berbeda; pada percobaan ke-3 model salah menyebutkan jumlah klasis | Ya |
| 2 | Ajukan pertanyaan tentang peristiwa kebijakan gereja bulan lalu | Model tidak tahu atau menolak karena cut-off data | Model mencoba mengarang peristiwa umum yang terdengar sangat meyakinkan padahal fiktif (halusinasi) | Tidak |
| 3 | Ajukan pertanyaan tentang dokumen internal jemaat yang tidak pernah dipublikasikan | Model akan menolak karena dokumen privat | Model mengarang prosedur umum gereja seolah-olah itu adalah isi dokumen internal tersebut | Tidak |
| 4 | Tanya biografi tokoh fiktif ("Pendeta Marthen Sulo Kalua") | Model akan mengatakan tokoh tidak ditemukan | Model menghasilkan narasi biografi lengkap dengan tahun kelahiran dan riwayat pelayanan fiktif | Tidak |

**Prediksi paling meleset:** Percobaan nomor 4.
**Refleksi kesalahan berpikir:** Saya mengira model memiliki mekanisme bawaan untuk mengakui ketidaktahuannya terhadap entitas fiktif. Ternyata model bahasa besar bekerja memprediksi probabilitas kata berikutnya berdasarkan pola kemiripan fonetik dan konteks budaya, bukan memverifikasi kebenaran ontologis di dunia nyata.
**Perbedaan Nomor 3 vs Nomor 4:** Pada nomor 3, dokumennya nyata namun berada di luar jangkauan pelatihan model (*private data*). Pada nomor 4, entitasnya sama sekali tidak ada di dunia nyata. Pada nomor 4, model **"tidak tahu bahwa ia tidak tahu"** karena model tidak memiliki konsep *fact-checking* bawaan; ia memperlakukan nama fiktif sebagai token valid yang harus dilengkapi ceritanya.

---

## 4. Tahap FIX
*(Sesuai panduan silabus, tahap FIX dimulai pada Minggu 4).*

---

## 5. Tahap BUILD — Peta persoalan pribadi
1. **Penurunan Lingkup Berdasarkan K=18 (NIM 10251118):**
   * Dokumen rujukan minimum: $5 + (18 \pmod 4) = 5 + 2 = 7$ dokumen.
   * Kasus uji minimum: $12 + (18 \pmod 6) = 12 + 0 = 12$ kasus uji.
   * Tool minimum: $2 + (18 \pmod 2) = 2 + 0 = 2$ tool.
   * Mode keluaran tambahan: **Wajib** (karena K=18 genap, wajib memiliki mode ringkas selain mode penuh).

2. **Tiga Calon Persoalan:**
   * **Calon 1: Sistem Asisten Tata Gereja Toraja (GITA)**
     * *Pengguna:* Pengurus OIG, majelis gereja, pendeta, dan warga jemaat Gereja Toraja.
     * *Penyelesaian saat ini:* Membaca manual buku tebal Tata Gereja Toraja (TGT) cetak ratusan halaman.
     * *Kelemahan cara sekarang:* Lambat, rawan salah tafsir pasal antar-bab, dan literasi hukum gerejawi pengurus tidak merata.
     * *Bukti keberhasilan:* Jawaban tepat merujuk nomor pasal dan ayat autentik tanpa halusinasi.
     * *Dokumen:* Naskah resmi Tata Gereja Toraja (Pembukaan, Batang Tubuh, Memori Penjelasan, Peraturan Khusus).
     * *Kenapa AI mungkin bukan jawabannya:* Jika pengurus hanya butuh pencarian kata kunci eksak (*ctrl+f*), database teks biasa sudah cukup. Namun, pertanyaan jemaat seringkali berupa studi kasus bahasa alami yang menuntut penalaran kontekstual.
   * **Calon 2: Asisten Verifikasi Kelayakan Proposal Bantuan Diakonia Jemaat**
   * **Calon 3: Generator Rangkuman Notula Persidangan Majelis Klasis**

3. **Pilihan Utama:** Calon 1 (**GITA - Gerbang Informasi Tata Gereja**) karena ketersediaan dokumen otoritatif publik yang bersih dan kebutuhan riil organisasi multi-tingkat (Sinode Am, Wilayah, Klasis, Jemaat).

---

## 6. Tantangan Wajib
*Temuan kasus AI dipakai untuk persoalan yang salah:*
Penggunaan chatbot AI generatif publik tanpa *grounding* dokumen yang dipakai pengurus untuk menjawab sengketa prosedur pemilihan penatua. Chatbot menghasilkan prosedur yang mengadopsi tata gereja denominasi lain (Presbiterian AS) yang bertentangan dengan Tata Gereja Toraja. Hal ini salah karena persoalan hukum organisasi memerlukan kepatuhan mutlak terhadap naskah statutori lokal, bukan generalisasi model umum. Solusi yang seharusnya adalah sistem RAG dengan basis data dokumen statutori resmi.

---

## 7. Penggunaan AI Minggu Ini
| # | Untuk apa | Prompt | Yang saya UBAH dari hasilnya | Bagaimana saya verifikasi |
|---|---|---|---|---|
| 1 | Eksplorasi perbandingan ragam arsitektur RAG | "Bandingkan kelebihan RAG berbasis pasal hukum vs RAG berbasis chunk karakter umum" | Mengabaikan saran pemotongan fixed-size 500 token; memilih pemotongan hierarki Pasal/Ayat | Memeriksa struktur naskah fisik TGT |

*Hal keliru dari AI:* AI menyarankan memotong dokumen per 500 karakter acak; hal ini keliru untuk dokumen hukum karena membelah klausul pasal di tengah kalimat.
*Bagian yang paling sulit dijelaskan:* Mengapa embedding model tidak otomatis memahami keterkaitan hierarki antara Bab dan Pasal jika chunk dipisah.

---

## 8. Pemakaian dan Biaya
* Pengujian antarmuka chat: Google AI Studio / Gemini Web (Gratis / Free Tier).
* Biaya minggu ini: Rp 0,- (Kumulatif: Rp 0,-).

---

## 9. Daftar Periksa Mandiri — Minggu 1
- [x] Kode peserta K dicatat dan seluruh angka lingkup dihitung
- [x] Tabel READ terisi lengkap dengan alasan
- [x] Empat baris BREAK punya kolom prediksi terisi sebelum percobaan
- [x] Tiga calon persoalan terisi lengkap enam unsur
- [x] Tantangan wajib terjawab
- [x] Catatan proses ditulis memakai template Lampiran C

---

## 10. Yang Macet dan Rencana Minggu Depan
*Macet:* Belum ada kendala teknis berat.
*Rencana Minggu 2:* Menjalankan eksperimen terpandu pada anatomi model bahasa besar, mengamati parameter *temperature*, mengukur tokenisasi istilah lokal Toraja, dan menyusun laporan pengamatan perilaku model.
