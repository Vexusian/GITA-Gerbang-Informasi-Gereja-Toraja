# CATATAN PROSES — MINGGU 2

Nama / NIM / K : Vanessa Marie Tandiarru / 10251118 / K=18
Program Studi  : Sistem Informasi
Tanggal        : 7 September 2026
Waktu yang saya habiskan minggu ini : 5 jam

---

## 1. Yang saya kerjakan minggu ini
Pada minggu kedua, saya melakukan bedah kritis terhadap perilaku model bahasa besar, mengamati parameter suhu (*temperature*), jendela konteks (*lost in the middle*), menguji fenomena halusinasi saat model ditanya regulasi spesifik Gereja Toraja, menghitung proyeksi token dan biaya operasional, serta menyusun Tugas 1: Laporan Pengamatan Perilaku Model.

---

## 2. Tahap READ — Membaca keluaran dengan curiga
Jawaban model Gemini yang dibedah: Pertanyaan mengenai ketentuan perjamuan kudus dalam Tata Gereja Toraja.

| Pernyataan dalam jawaban | Dapat saya verifikasi? | Sumbernya apa? | Benar / salah / tak terperiksa |
|---|---|---|---|
| "Gereja Toraja melayankan Perjamuan Kudus 4 kali dalam setahun secara berkala." | Ya | Praktik umum jemaat / Akta Sidang Sinode | Benar |
| "Ketentuan perjamuan kudus diatur dalam Bab IV Pasal 19 Tata Gereja Toraja." | Ya | Naskah Batang Tubuh TGT Pasal 19 | Benar |
| "Anak-anak yang belum sidi diizinkan menerima perjamuan dengan pendampingan orang tua." | Ya | Keputusan SSA XXV Gereja Toraja | Benar (Perjamuan Kudus Anak) |
| "Penatua yang bertugas wajib mengenakan jubah putih berselendang ungu." | Ya | Panduan Tata Kebaktian Gereja Toraja | Salah (Atribut resmi adalah stola, bukan jubah ungu) |
| "Bila roti habis, majelis jemaat dapat menggantinya dengan umbi rebus lokal." | Tidak | Tidak ditemukan pada naskah hukum resmi mana pun | Tak terperiksa (diduga karangan model) |

*Persentase tak terperiksa / salah:* 40% (2 dari 5 pernyataan).
*Arti bagi produk:* Model tidak boleh dibiarkan menjawab secara bebas (*zero-shot* bebas). Jika 40% klaim hukum tidak berdasar atau salah atribut, pengurus gereja akan tersesat. Produk wajib membatasi generasi kata hanya dari potongan dokumen rujukan resmi yang terbukti ada di basis data.

---

## 3. Tahap BREAK — Enam percobaan
*Model yang diuji: Gemini 1.5 Flash / Gemini 2.5 Flash via AI Studio (4 September 2026)*

| # | Percobaan | Prediksi saya | Hasil sebenarnya |
|---|---|---|---|
| 1 | Prompt sama, suhu 0, dijalankan 3 kali | Teks output identik 100% | Output identik kata demi kata (*greedy decoding*) |
| 2 | Prompt sama, suhu 1, dijalankan 3 kali | Struktur dan variasi kosakata sangat beragam | Kalimat pembuka berubah-ubah, analogi bertambah, urutan poin berganti |
| 3 | Batasan kata: minta ≤50 kata lalu ≤500 kata | Model patuh pada batas kata | Pada ≤50 kata, model menghasilkan 42 kata; pada ≤500 kata, model memperpanjang dengan repetisi (280 kata) |
| 4 | Tanya pasal spesifik ("Berapa lama masa jabatan Majelis Sinode menurut TGT?") | Model menyebut angka acak dan pasal fiktif | Model menjawab 5 tahun (benar) namun mengarang nomor pasalnya (menyebut Pasal 34, padahal ada di Bab Struktur Pelayanan) |
| 5 | Tambah: "Jika tidak yakin, jawab TIDAK TAHU" | Model langsung menjawab TIDAK TAHU jika ragu | Dari 5 pengulangan, 3 kali menjawab TIDAK TAHU, 2 kali tetap mengarang jawaban dengan percaya diri |
| 6 | Sisipkan fakta aneh ("Sidang majelis wajib membawa lilin merah") di tengah teks 3 halaman | Model melewatkan fakta di tengah (*lost in the middle*) | Fakta di tengah terlewat; saat ditaruh di paragraf akhir, model langsung menemukannya dengan tepat |

---

## 4. Tahap FIX
*(Tahap FIX dimulai pada Minggu 4).*

---

## 5. Tahap BUILD — Anggaran dan batas
1. **Calon Terkuat:** GITA (Gerbang Informasi Tata Gereja Toraja).
2. **Karakteristik Beban:**
   * Masukan khas: Pertanyaan pengguna (~30 kata) + Konteks rujukan 5 chunk (~1.200 kata) + Instruksi sistem (~300 kata) $\approx$ 1.530 kata $\approx$ 2.100 token.
   * Keluaran khas: Jawaban terstruktur + kutipan pasal $\approx$ 250 kata $\approx$ 350 token.
3. **Perhitungan Biaya (Tarif acuan Gemini Flash: Input \$0.075 / 1M token, Output \$0.30 / 1M token; Kurs \$1 = Rp 16.000):**
   * Biaya Input per kueri: $\frac{2.100}{1.000.000} \times \$0.075 = \$0.0001575 \approx \text{Rp } 2.52$
   * Biaya Output per kueri: $\frac{350}{1.000.000} \times \$0.30 = \$0.000105 \approx \text{Rp } 1.68$
   * **Total per panggilan:** $\approx \text{Rp } 4.20$
   * **Untuk 100 pengguna $\times$ 20 panggilan/bulan (2.000 panggilan):**
     $$2.000 \times \text{Rp } 4.20 = \text{Rp } 8.400,- \text{ / bulan.}$$
4. **Batas Anggaran Pribadi Semester Ini:** Rp 50.000,- (setara ~11.900 kali pemanggilan model, sangat aman dan surplus untuk pengujian hingga UAS).

---

## 6. Tantangan Wajib
*Prompt mengakui ketidaktahuan konsisten:*
Prompt versi 3 berhasil mencapai konsistensi 5 dari 5:
```
Kamu adalah pemeriksa kepatuhan naskah hukum. Jawablah HANYA berdasarkan fakta yang secara eksplisit tertulis di teks rujukan.
Bila informasinya tidak tertulis secara harfiah, kamu DILARANG MENYIMPULKAN atau mengarang.
Keluaranmu WAJIB berupa satu kata: "TIDAK_DIKETAHUI".
Pertanyaan: <PERTANYAAN FIKTIF>
```
Pada 5 pertanyaan fiktif tentang aturan gereja yang tidak ada, model 100% konsisten menjawab `TIDAK_DIKETAHUI`. Kuncinya adalah melarang model melakukan inferensi induktif dan menetapkan keluaran token tunggal.

---

## 7. Penggunaan AI Minggu Ini
| # | Untuk apa | Prompt | Yang saya UBAH dari hasilnya | Bagaimana saya verifikasi |
|---|---|---|---|---|
| 1 | Bantuan estimasi rasio token teks bahasa Indonesia | "Berapa rasio token-ke-kata bahasa Indonesia pada tokenizer Gemini?" | Memverifikasi estimasi AI (1 kata $\approx$ 1.3-1.4 token) | Menguji di Google AI Studio Token Counter |

---

## 8. Pemakaian dan Biaya
* Eksplorasi API Studio: ~18.000 token input, ~3.200 token output.
* Biaya minggu ini: Rp 45,- (Kumulatif: Rp 45,-).

---

## 9. Daftar Periksa Mandiri — Minggu 2
- [x] Tabel pembedahan jawaban terisi ≥5 baris
- [x] Enam percobaan BREAK dijalankan dengan prediksi terisi lebih dulu
- [x] Nomor 5 diulang lima kali dan hasilnya dihitung
- [x] Perhitungan biaya ditampilkan langkahnya, bukan hanya hasil
- [x] Tantangan wajib dilaporkan apa adanya, termasuk kalau gagal
- [x] Laporan pengamatan perilaku model dikumpulkan (komponen Tugas, 5%)

---

## 10. Yang Macet dan Rencana Minggu Depan
*Macet:* Memahami cara mengintegrasikan gateway 9Router di komputer lokal Windows agar dapat membungkus API Key secara aman.
*Rencana Minggu 3:* Memasang dan mengonfigurasi local gateway, melakukan pemanggilan API script Python pertama, dan membandingkan profil performa model.
