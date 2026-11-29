# TUGAS 4 — LEMBAR PEER REVIEW UTS

**Penilai:** Vanessa Marie Tandiarru (NIM: 10251118) | K=18  
**Mata Kuliah:** Kapita Selekta: AI Engineering (Ganjil 2026/2027)  
**Tanggal Pengumpulan:** 26 Oktober 2026  

---

## Ulasan Rekan 1
* **Nama Rekan / Proyek:** Rekan A / Sistem Asisten Regulasi Akademik & KRS Mahasiswa
* **Program Studi:** Sistem Informasi

### 1. Keputusan Desain yang Dinilai Kuat
Rekan A mengambil keputusan yang sangat tepat dengan membatasi cakupan rujukan hanya pada Buku Pedoman Akademik universitas tahun berjalan (2026/2027), serta mengekstrak aturan batas SKS dan prasyarat mata kuliah ke dalam tabel skema terstruktur. Hal ini mencegah model mengutip aturan kurikulum lama yang sudah tidak berlaku.

### 2. Keputusan yang Berisiko dan Perlu Diperbaiki
Pada slide rancangan RAG, Rekan A memilih strategi pemotongan teks berbasis jumlah kata tetap (*fixed chunking* 300 kata) dengan *overlap* 50 kata. Menurut pengamatan saya, pemotongan ini berisiko membelah tabel daftar prasyarat mata kuliah di tengah-tengah. Akibatnya, saat mahasiswa bertanya *"Apa prasyarat mata kuliah Skripsi?"*, potongan teks yang terambil berpotensi kehilangan kolom nilai minimum (misal huruf C). Rekan A sebaiknya beralih ke *structural chunking* per program studi atau per semester paket mata kuliah.

### 3. Batas Pengetahuan yang Perlu Diakui
Saya menyadari sistem akademik universitas seringkali memiliki surat edaran rektorat insidental di luar buku pedoman utama yang belum tentu terunggah ke sistem. Rekan A perlu menambahkan disclaimer bahwa kebijakan dispensasi khusus tetap berada di bawah wewenang wakil dekan akademik.

---

## Ulasan Rekan 2
* **Nama Rekan / Proyek:** Rekan B / Asisten Klasifikasi Pengaduan Layanan Publik Dinas Kependudukan
* **Program Studi:** Ilmu Komputer / Sistem Informasi

### 1. Keputusan Desain yang Dinilai Kuat
Penggunaan JSON Schema kaku dengan status prioritas (`Tinggi`, `Sedang`, `Rendah`) dan penegakan *read-only* pada database kependudukan adalah keputusan arsitektur yang sangat matang untuk mencegah manipulasi data warga.

### 2. Keputusan yang Berisiko dan Perlu Diperbaiki
Rekan B merancang sistem untuk langsung melakukan disposisi otomatis ke staf instansi tanpa verifikasi manusia (*human-in-the-loop*). Mengingat data kependudukan menyangkut hak sipil warga dan aduan warga kerap menggunakan bahasa daerah / dialek campuran, disposisi otomatis tanpa *human review* berisiko salah kamar dan menunda penanganan masalah gawat darurat.

### 3. Batas Pengetahuan yang Perlu Diakui
Saya menyadari adanya kendala beban kerja staf dinas yang sangat tinggi sehingga Rekan B berniat mengotomatiskan seluruh alur. Namun, keterlibatan manusia minimal pada tahap pengesahan akhir tetap krusial untuk menjaga akuntabilitas birokrasi.
