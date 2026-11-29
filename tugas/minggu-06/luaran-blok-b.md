# TUGAS 2 — LUARAN BLOK B: KENDALI KELUARAN DAN PEMANGGILAN TOOL

**Mata Kuliah:** Kapita Selekta: AI Engineering (Ganjil 2026/2027)  
**Nama / NIM / K:** Vanessa Marie Tandiarru / 10251118 / K=18  
**Program Studi:** Sistem Informasi  
**Domain Proyek:** GITA (Gerbang Informasi Tata Gereja Toraja)  
**Tanggal Pengumpulan:** 2 Oktober 2026  

---

## 1. Pustaka Instruksi Sistem Terstruktur
Instruksi sistem GITA telah dikonsolidasikan untuk mengendalikan perilaku penalaran model dan memaksanya memanggil tool bila dihadapkan pada kueri yang membutuhkan pencarian dokumen:

```markdown
Peran: Anda adalah asisten tata kelola gerejawi GITA untuk Gereja Toraja.
Tugas: Membantu warga dan pengurus menemukan rujukan regulasi resmi dari naskah Tata Gereja Toraja.
Batasan:
1. Anda TIDAK MEMILIKI pengetahuan internal mengenai pasal-pasal Tata Gereja Toraja.
2. Setiap kali pengguna menanyakan aturan, persyaratan jabatan, atau tata tertib persidangan, Anda WAJIB memanggil `search_church_statutes`.
3. Anda DILARANG MENJAWAB sebelum menerima hasil eksekusi tool.
4. Jawaban akhir wajib mengikuti skema JSON yang ditetapkan, menyertakan nomor pasal dan kutipan langsung.
```

---

## 2. Deskripsi Tool dan Batas Akses Kewenangan
Sistem GITA mendefinisikan tool pencarian statutori yang dapat dipanggil model saat model menerima input multimodal atau memerlukan penelusuran dokumen:

### Spesifikasi Tool: `search_church_statutes`
```json
{
  "name": "search_church_statutes",
  "description": "Mencari pasal, ayat, dan ketentuan resmi dalam naskah Tata Gereja Toraja berdasarkan kata kunci atau deskripsi situasi masalah jemaat.",
  "parameters": {
    "type": "object",
    "properties": {
      "query": {
        "type": "string",
        "description": "Topik regulasi gerejawi yang dicari, misal: 'hakikat gereja toraja pasal 2' atau 'persyaratan calon penatua'."
      },
      "scope": {
        "type": "string",
        "enum": ["all", "batang_tubuh", "memori_penjelasan"],
        "default": "all",
        "description": "Lingkup bagian naskah yang ditargetkan."
      }
    },
    "required": ["query"]
  }
}
```

### Batasan Akses dan Penegakan Keamanan
1. **Otoritas Baca Saja (*Read-Only*):** Tool hanya melakukan pencarian semantik pada basis data vektor dokumen resmi. Tool tidak memiliki akses tulis, hapus, maupun modifikasi file sistem.
2. **Penegakan di Lapis Backend:** Model hanya menghasilkan deklarasi pemanggilan fungsi (*function call request*). Backend Python yang melakukan validasi parameter dan mengeksekusi pencarian secara lokal.
3. **Persetujuan Manusia (*Human-in-the-Loop*):** Pengguna akhir disajikan tombol "Kutipan Pasal" di antarmuka web untuk memeriksa naskah asli sebelum mengambil keputusan gerejawi.

---

## 3. Skema Keluaran Terstruktur
Format respon sistem mengikuti kontrak JSON baku:
```json
{
  "status": "success",
  "query": "Apa hakikat dan wujud Gereja Toraja menurut Pasal 2?",
  "answer": "Berdasarkan Tata Gereja Toraja Batang Tubuh Pasal 2, hakikat Gereja Toraja adalah persekutuan orang-orang yang percaya kepada Tuhan Yesus Kristus...",
  "sources": [
    {
      "chunk_id": "TGT-BT-BAB-I-PASAL-2",
      "document": "Tata Gereja Toraja",
      "section": "Batang Tubuh",
      "chapter": "I",
      "article": "2",
      "page_start": 10,
      "page_end": 10,
      "content": "Pasal 2\nHakikat dan Wujud\n1. Gereja Toraja adalah persekutuan orang-orang yang percaya kepada Tuhan Yesus Kristus..."
    }
  ]
}
```

---

## 4. Bukti Eksekusi: Berhasil dan Gagal

### Kasus Berhasil (Happy Path)
* **Kueri Pengguna:** *"Apa hakikat Gereja Toraja?"*
* **Langkah 1 (Model Reasoning):** Model mengenali kebutuhan regulasi -> Menghasilkan call: `search_church_statutes(query="hakikat gereja toraja", scope="batang_tubuh")`.
* **Langkah 2 (Tool Output):** Backend mengembalikan teks Pasal 2 (Chunk `TGT-BT-BAB-I-PASAL-2`).
* **Langkah 3 (Final Answer):** Model menghasilkan status `success` dengan kutipan Pasal 2 ayat 1, 2, dan 3.

### Kasus Gagal yang Ditemukan dan Ditangani
* **Kueri Pengguna:** *"Berapa denda tilang parkir kendaraan di halaman gedung gereja menurut tata gereja?"*
* **Langkah 1 (Model Reasoning):** Model memanggil `search_church_statutes(query="denda tilang parkir halaman gereja")`.
* **Langkah 2 (Tool Output):** Backend mengembalikan hasil kosong (similarity score tertinggi di bawah threshold 0.75).
* **Langkah 3 (Final Answer):** Model secara jujur menghasilkan status `not_found`: *"Ketentuan mengenai denda tilang kendaraan tidak tercantum dalam Tata Gereja Toraja."* Sistem berhasil menolak tanpa mengarang denda uang palsu.
