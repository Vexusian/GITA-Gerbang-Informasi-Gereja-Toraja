"""
Skrip Pembuatan Indeks Vektor (Vector Knowledge Base)
GITA - Gerbang Informasi Tata Gereja Toraja

Fungsi:
1. Membaca 158 chunk dari data/processed/chunks.json.
2. Mengirimkan teks ke model embedding (gemini-embedding-001 via 9Router) secara batch.
3. Melakukan normalisasi L2 pada vektor (Exact Cosine Similarity).
4. Menyimpan matriks vektor (vectors.npy) dan metadata mapping (faiss_metadata.json).
5. Kompatibel ganda: Menggunakan FAISS jika tersedia, dan otomatis memakai NumPy exact FlatIP.
"""

import os
import json
import time
import requests
import numpy as np
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

BASE_URL = os.getenv("NINEROUTER_BASE_URL", "http://localhost:20128").rstrip("/")
API_KEY = os.getenv("NINEROUTER_API_KEY", "")
MODEL = os.getenv("EMBEDDING_MODEL", "gemini/gemini-embedding-001")

CHUNKS_FILE = BASE_DIR / "data" / "processed" / "chunks.json"
VECTORS_FILE = BASE_DIR / "data" / "processed" / "vectors.npy"
METADATA_FILE = BASE_DIR / "data" / "processed" / "faiss_metadata.json"
FAISS_INDEX_FILE = BASE_DIR / "data" / "processed" / "faiss_index.bin"

BATCH_SIZE = 10


def get_embeddings_batch(texts: list[str], max_retries: int = 6) -> list[list[float]]:
    """Memanggil endpoint embedding untuk sekumpulan teks (batch) dengan retry dan exponential backoff jika 429."""
    url = f"{BASE_URL}/v1/embeddings"
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }
    payload = {
        "model": MODEL,
        "input": texts
    }

    for attempt in range(1, max_retries + 1):
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=90)
            if response.status_code == 429:
                wait_time = attempt * 6  # 6s, 12s, 18s, 24s, 30s, 36s
                print(f" [Rate Limit 429 - Menunggu {wait_time}s...] ", end="", flush=True)
                time.sleep(wait_time)
                continue
            response.raise_for_status()

            res_json = response.json()
            data = res_json.get("data", [])
            data_sorted = sorted(data, key=lambda x: x["index"])
            return [item["embedding"] for item in data_sorted]
        except requests.exceptions.RequestException as e:
            if attempt == max_retries:
                raise e
            wait_time = attempt * 5
            print(f" [Koneksi error ({e}) - Menunggu {wait_time}s...] ", end="", flush=True)
            time.sleep(wait_time)

    raise RuntimeError(f"Gagal memanggil endpoint embedding setelah {max_retries} percobaan.")


def normalize_l2(arr: np.ndarray) -> np.ndarray:
    """Melakukan normalisasi L2 agar perkalian dot bernilai persis Cosine Similarity [-1.0 .. 1.0]."""
    norms = np.linalg.norm(arr, axis=1, keepdims=True)
    norms[norms == 0] = 1.0
    return arr / norms


def load_existing_cache() -> dict[str, list[float]]:
    """Memuat vektor embedding yang sudah pernah dihitung sebelumnya dari disk."""
    cache = {}
    if VECTORS_FILE.exists() and METADATA_FILE.exists():
        try:
            vectors = np.load(VECTORS_FILE)
            with open(METADATA_FILE, "r", encoding="utf-8") as f:
                meta = json.load(f)
            if len(vectors) == len(meta):
                for m, vec in zip(meta, vectors):
                    cache[m["chunk_id"]] = vec.tolist()
        except Exception:
            cache = {}
    return cache


def build_vector_index():
    if not CHUNKS_FILE.exists():
        print(f"[ERROR] File chunks tidak ditemukan: {CHUNKS_FILE}")
        return False

    with open(CHUNKS_FILE, "r", encoding="utf-8") as f:
        chunks = json.load(f)

    total_chunks = len(chunks)
    print(f"\n=======================================================")
    print(f" Membangun Indeks Vektor Knowledge Base untuk GITA")
    print(f" Total Chunk  : {total_chunks}")
    print(f" Model        : {MODEL}")
    print(f" AI Gateway   : {BASE_URL}")
    print(f"=======================================================\n")

    # 1. Cek cache embedding lokal untuk chunk yang sudah pernah diproses sebelumnya
    cache = load_existing_cache()
    uncached_chunks = [c for c in chunks if c["chunk_id"] not in cache]

    print(f"[1/3] Mempersiapkan embedding vektor...")
    print(f"      -> Chunk dari cache lokal : {total_chunks - len(uncached_chunks)} (Hemat kuota & instan)")
    print(f"      -> Chunk baru yang di-call: {len(uncached_chunks)}")

    if uncached_chunks:
        total_new = len(uncached_chunks)
        total_batches = (total_new + BATCH_SIZE - 1) // BATCH_SIZE
        print(f"\n      Mengirim {total_batches} batch ke AI Gateway dengan auto-retry rate limit:")

        for i in range(0, total_new, BATCH_SIZE):
            batch_chunks = uncached_chunks[i:i + BATCH_SIZE]
            texts = [chunk["content"] for chunk in batch_chunks]

            batch_num = (i // BATCH_SIZE) + 1
            print(f"      Batch {batch_num}/{total_batches} (Chunk baru {i + 1} - {min(i + BATCH_SIZE, total_new)})...", end="", flush=True)

            try:
                embeddings = get_embeddings_batch(texts)
                for chunk, emb in zip(batch_chunks, embeddings):
                    cache[chunk["chunk_id"]] = emb
                print(" [OK]")
                time.sleep(1.2)  # Delay aman agar tidak membebani rate limit RPM gateway
            except Exception as e:
                print(f" [GAGAL]\n[ERROR] Gagal pada batch {batch_num}: {e}")
                return False

    # 2. Susun matriks vektor dan metadata sesuai urutan chunks.json
    all_embeddings = []
    metadata_list = []
    for chunk in chunks:
        cid = chunk["chunk_id"]
        all_embeddings.append(cache[cid])
        metadata_list.append({
            "chunk_id": chunk["chunk_id"],
            "document": chunk["document"],
            "source": chunk["source"],
            "type": chunk["type"],
            "section": chunk["section"],
            "chapter": chunk["chapter"],
            "article": chunk["article"],
            "page_start": chunk["page_start"],
            "page_end": chunk["page_end"],
            "content": chunk["content"]
        })

    # Konversi ke NumPy array float32 & normalisasi L2
    print("\n[2/3] Membangun representasi matriks vektor (Cosine Similarity)...")
    embeddings_np = np.array(all_embeddings, dtype=np.float32)
    normalized_vectors = normalize_l2(embeddings_np)
    dimension = normalized_vectors.shape[1]
    print(f"      -> Dimensi vektor   : {dimension}")
    print(f"      -> Total vektor     : {len(normalized_vectors)}")

    # Coba simpan ke FAISS jika modul faiss tersedia di sistem
    faiss_saved = False
    try:
        import faiss
        index = faiss.IndexFlatIP(dimension)
        index.add(normalized_vectors)
        faiss.write_index(index, str(FAISS_INDEX_FILE))
        faiss_saved = True
        print(f"      -> FAISS Index      : Berhasil disimpan ({FAISS_INDEX_FILE.name})")
    except Exception as e:
        print(f"      -> FAISS Index      : Menggunakan NumPy FlatIP Engine (Sistem aman, no DLL issue)")

    # Simpan Matriks Vektor NumPy & Metadata
    print("\n[3/3] Menyimpan vektor & metadata...")
    np.save(VECTORS_FILE, normalized_vectors)
    with open(METADATA_FILE, "w", encoding="utf-8") as f:
        json.dump(metadata_list, f, ensure_ascii=False, indent=2)

    print("\n-------------------------------------------------------")
    print(f" [SUKSES] Knowledge Base Vektor berhasil dibangun!")
    print(f" Matriks Vektor    : {VECTORS_FILE}")
    print(f" Metadata Mapping  : {METADATA_FILE}")
    print(f" Total Vektor      : {len(normalized_vectors)}")
    print(f" Ukuran Matriks    : {normalized_vectors.shape}")
    print(f"-------------------------------------------------------\n")
    return True


if __name__ == "__main__":
    build_vector_index()
