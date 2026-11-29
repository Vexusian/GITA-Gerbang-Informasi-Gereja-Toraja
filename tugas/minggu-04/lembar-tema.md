# LEMBAR TEMA PROYEK

**Nama:** Vanessa Marie Tandiarru  
**NIM:** 10251118  
**Program Studi:** Sistem Informasi  
**Kode Peserta K:** 18  

---

## Angka Lingkup Saya
* Dokumen rujukan minimum : $5 + (18 \pmod 4) = 5 + 2 = \mathbf{7}$ dokumen/bagian.
* Kasus uji minimum       : $12 + (18 \pmod 6) = 12 + 0 = \mathbf{12}$ kasus uji.
* Tool minimum            : $2 + (18 \pmod 2) = 2 + 0 = \mathbf{2}$ tool.
* Mode keluaran tambahan  : **Wajib** (K=18 adalah genap, wajib menyediakan mode keluaran ringkas selain mode penuh).

---

## 1. Persoalan
* **Judul Kerja Produk:** GITA — Gerbang Informasi Tata Gereja (Asisten Regulasi dan Tata Kelola Gereja Toraja Berbasis RAG).
* **Siapa yang mengalami persoalan ini:** Majelis Jemaat (Penatua dan Diaken), Pendeta, Pengurus Organisasi Intra Gerejawi (PKBGT, PWGT, PPGT, SMGT), panitia pemilihan pengurus, dan warga jemaat Gereja Toraja yang tersebar di lebih dari 1.000 jemaat lokal dan 100 klasis.
* **Bagaimana persoalan ini diselesaikan sekarang:** Pengurus mencari pasal secara manual dengan membalik-balik buku fisik Tata Gereja Toraja (TGT) tebal atau file PDF ratusan halaman tanpa indeks pencarian cerdas.
* **Mengapa cara sekarang tidak memadai:** 
  1. Naskah TGT memiliki hierarki kompleks (Pembukaan, Batang Tubuh, Memori Penjelasan, dan Peraturan Khusus) yang saling mengikat.
  2. Literasi hukum gerejawi dan keahlian teknologi pengurus tidak merata.
  3. Kerap terjadi salah tafsir antar-pasal atau perselisihan rapat majelis karena rujukan yang dibaca tidak lengkap atau kadaluarsa.

---

## 2. Mengapa AI Generatif
* **Mengapa persoalan ini TIDAK cukup diselesaikan dengan basis data, formulir, atau aturan biasa:**
  * Pengguna tidak menanyakan kata kunci eksak hukum (misal: "Pasal 2 ayat 3"), melainkan menyampaikan situasi nyata dalam bahasa sehari-hari (misal: *"Apakah anggota jemaat yang pindah ke gereja lain otomatis gugur hak pilihnya sebagai penatua?"*).
  * Pertanyaan seperti ini memerlukan pemahaman konteks semantik bahasa alami, pemetaan terhadap klausul hukum yang relevan, sintesis dari beberapa pasal yang terpisah, dan perumusan penjelasan yang koheren.
* **Apa yang membuat persoalan ini menuntut penafsiran bahasa:**
  * Hubungan antara pasal prinsipil di Batang Tubuh dan penjelasan teknis di Memori Penjelasan memerlukan penalaran keterkaitan logis bahasa, bukan sekadar pencocokan string teks (*exact string match*).

---

## 3. Ukuran Keberhasilan
* **Apa yang menjadi bukti bahwa produk ini berhasil:**
  1. Sistem memberikan jawaban yang 100% konsisten dengan naskah Tata Gereja Toraja.
  2. Setiap klaim substantif selalu menyertakan nomor pasal dan kutipan bunyi pasal aslinya (*grounded citation*).
  3. Sistem secara tegas menolak menjawab (*abstain*) ketika ketentuan yang ditanyakan memang tidak diatur dalam dokumen resmi, tanpa mengarang regulasi fiktif.
* **Siapa yang dapat memeriksa keluarannya benar atau salah:**
  * Pendeta jemaat, majelis sinode, anggota Badan Pekerja Sinode (BPS) Gereja Toraja, serta pengurus yang memegang buku resmi Tata Gereja Toraja.
