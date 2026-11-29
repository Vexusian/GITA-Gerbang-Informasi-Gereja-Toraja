# CATATAN PERKEMBANGAN INSTRUKSI SISTEM (System Prompt Log)

Dokumen ini mencatat riwayat versi instruksi sistem (system prompt), alasan perubahan, dan hasil pengujian antar-versi.

---

## Versi 1.0 (Minggu 4 — 18 September 2026)
* **Status:** Inisialisasi awal.
* **Perubahan:**
  * Merumuskan identitas asisten GITA.
  * Menetapkan 6 sumbu instruksi: Peran (Asisten regulasi Gereja Toraja), Konteks (Naskah TGT), Batasan (Dilarang mengarang, wajib tolak bila tak ada), Masukan (Pertanyaan pengguna + konteks dokumen), Format (Markdown terstruktur dengan sitasi pasal).
* **Temuan Evaluasi:**
  * Model terkadang masih menyisipkan opini umum di luar naskah jika dokumen rujukan terlalu pendek.
  * Format teks Markdown bebas rentan menyulitkan parsing data di level antarmuka pengguna frontend. Diperlukan skema JSON terstruktur pada Versi 2.0 (Minggu 5).
