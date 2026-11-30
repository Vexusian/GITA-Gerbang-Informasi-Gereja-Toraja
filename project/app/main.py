"""
FastAPI Backend Application for GITA (Gerbang Informasi Tata Gereja)
Kapita Selekta: AI Engineering - RAG Governance Assistant
"""

import os
import sys
import json
import logging
from typing import Optional, List, Dict, Any
from pathlib import Path
import requests
from dotenv import load_dotenv

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

# Setup Base Path & Environment
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))

load_dotenv(BASE_DIR / ".env")

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("gita_backend")

# Import Modul Retrieval yang sudah kita buat
from scripts.retrieval import VectorRetriever

# Konfigurasi LLM & Gateway
BASE_URL = os.getenv("NINEROUTER_BASE_URL", "http://localhost:20128").rstrip("/")
API_KEY = os.getenv("NINEROUTER_API_KEY", "")
CHAT_MODEL = os.getenv("CHAT_MODEL", "gemini/gemini-3.5-flash-lite")
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "gemini/gemini-embedding-001")

# Inisialisasi Aplikasi FastAPI
app = FastAPI(
    title="GITA API - Gerbang Informasi Tata Gereja",
    description="Backend RAG berbasis FastAPI, Gemini API, dan Vektor Knowledge Base",
    version="1.0.0"
)

# Konfigurasi CORS (Memungkinkan akses dari browser frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Inisialisasi Singleton Retriever
retriever_instance = None


def get_retriever() -> VectorRetriever:
    global retriever_instance
    if retriever_instance is None:
        try:
            logger.info("Memuat Vector Knowledge Base...")
            retriever_instance = VectorRetriever()
            total_loaded = len(retriever_instance.vectors) if retriever_instance.vectors is not None else 0
            logger.info(f"Knowledge Base siap dengan {total_loaded} chunk terindeks.")
        except Exception as e:
            logger.error(f"Gagal memuat Knowledge Base: {e}")
            raise RuntimeError(f"Gagal memuat Knowledge Base: {e}")
    return retriever_instance


# ==============================================================================
# Skema Data Request & Response (Pydantic Models)
# ==============================================================================
class ChatMessage(BaseModel):
    role: str = Field(..., description="Peran pengirim pesan: 'user' atau 'assistant'")
    content: str = Field(..., description="Isi teks pesan")


class QueryRequest(BaseModel):
    question: Optional[str] = Field(None, description="Teks pertanyaan pengguna (format frontend)")
    query: Optional[str] = Field(None, description="Teks pertanyaan alternatif")
    history: Optional[List[ChatMessage]] = Field(default_factory=list, description="Riwayat percakapan sebelumnya untuk konteks lanjutan")
    top_k: Optional[int] = Field(5, description="Jumlah maksimal chunk yang diambil", ge=1, le=10)
    threshold: Optional[float] = Field(0.75, description="Ambang batas kemiripan kosinus minimal", ge=0.0, le=1.0)

    @property
    def text(self) -> str:
        val = self.question or self.query or ""
        return val.strip()


class SourceItem(BaseModel):
    chunk_id: str
    document: str
    section: Optional[str] = None
    chapter: Optional[str] = None
    article: Optional[str] = None
    page_start: Optional[int] = None
    page_end: Optional[int] = None
    content: str
    similarity_score: Optional[float] = None


class QueryResponse(BaseModel):
    status: str = Field(..., description="Status respon: success, not_found, insufficient_evidence, error")
    intent: Optional[str] = Field("rag_query", description="Jenis intent: rag_query, chitchat, atau meta_info")
    answer: str = Field(..., description="Jawaban berbasis dokumen, percakapan interaktif, atau pesan penolakan")
    sources: List[Dict[str, Any]] = Field(default_factory=list, description="Daftar pasal rujukan yang mendasari jawaban")


# ==============================================================================
# Helper Pemanggilan LLM Gemini via 9Router & Knowledge Base Metadata
# ==============================================================================
SYSTEM_PROMPT = """Anda adalah GITA (Gerbang Informasi Tata Gereja), asisten AI resmi untuk menjawab ketentuan dan regulasi Gereja Toraja.
Tugas Anda: Menjawab pertanyaan pengguna secara akurat, lugas, dan berbobot HANYA berdasarkan naskah pasal resmi yang disediakan dalam KONTEKS RUJUKAN di bawah.

ATURAN WAJIB (STRICT GROUNDING & KESETIAAN PADA SUMBER):
1. Seluruh jawaban mengenai ketentuan/regulasi HANYA boleh bersumber dari teks pasal pada KONTEKS RUJUKAN. Dilarang keras berasumsi, mengarang ketentuan, atau menyelipkan pengetahuan umum di luar teks sumber.
2. Wajib mengutip nomor pasal dan ayat yang mendasari jawaban (contoh: 'Menurut Pasal 30 ayat (2) huruf h...' atau 'Sebagaimana diatur dalam Bab IV Pasal 30...').
3. Format teks jawaban dalam format markdown dengan paragraf dan/atau poin-poin yang mudah dipahami, sopan, dan terstruktur rapi.
4. Jangan menyebut frasa teknis internal seperti 'berdasarkan potongan teks yang diberikan' atau 'dalam prompt di atas'. Gunakan frasa yang natural dan jelas seperti 'Berdasarkan Tata Gereja Toraja...' atau 'Menurut Keputusan Sidang Sinode Am XXVI...'.
5. Jika pengguna mengajukan pertanyaan berbentuk studi kasus atau skenario konkret, terapkan bunyi pasal pada KONTEKS RUJUKAN secara logis dan objektif untuk menjawab kasus tersebut (misalnya jika pasal mewajibkan 'istri atau suami adalah anggota Gereja Toraja', simpulkan status pemenuhan syaratnya secara tegas tanpa menambah aturan di luar naskah).
6. Jika ada bagian dari pertanyaan yang sama sekali tidak diatur dalam pasal rujukan, nyatakan secara jujur dan tegas bahwa hal tersebut tidak diatur dalam pasal terkait.
7. Perhatikan riwayat percakapan sebelumnya jika pengguna mengajukan pertanyaan lanjutan (misalnya merujuk poin atau topik pada jawaban sebelumnya), namun pastikan seluruh substansi ketentuan tetap berlandaskan KONTEKS RUJUKAN.
8. Jawab secara langsung dan padat; hindari menambahkan kalimat basa-basi penutup yang berulang seperti menanyakan apakah ada pertanyaan lain di setiap akhir jawaban.
"""

ROUTER_PROMPT = """Anda adalah modul pengarah intent (Intent Router) dan perumus ulang kueri untuk asisten AI GITA (Gerbang Informasi Tata Gereja Toraja).
Tugas Anda: Analisis riwayat percakapan terakhir dan input terbaru pengguna, lalu klasifikasikan ke salah satu dari 3 intent berikut:

1. "chitchat": Sapaan ("hi", "halo", "pagi", "shalom"), basa-basi, ucapan terima kasih ("makasih", "oke", "sudah paham", "siap"), konfirmasi penutup atau penolakan tawaran ("tidak", "ga ada", "gak ada", "tidak ada lagi", "cukup", "udah jelas", "belum ada", "sampai jumpa") yang tidak sedang menanyakan isi regulasi.
2. "meta_info": Pertanyaan umum mengenai identitas asisten GITA, kemampuan sistem, atau daftar dokumen apa saja yang dimiliki/dapat dibaca sistem ("dokumen apa saja yang bisa kamu baca?", "apa saja ketentuan yang kamu ketahui?", "kamu bisa bantu apa?", "apa itu GITA?"). Catatan: pertanyaan mengenai lembaga/istilah dalam dokumen (misalnya "Apa itu Gereja Toraja?", "Apa itu OIG?") BUKAN meta_info melainkan "rag_query".
3. "rag_query": Pertanyaan substantif mengenai isi aturan, pengertian istilah/lembaga (misal Gereja Toraja, OIG, Sinode), pasal, syarat jabatan, perkawinan, sejarah, organisasi, ajaran, ibadah, keputusan sidang sinode, studi kasus konkret, atau tindak lanjut dari jawaban regulasi sebelumnya.

Aturan keluaran WAJIB dalam format JSON murni tanpa teks tambahan:
{
  "intent": "chitchat" | "meta_info" | "rag_query",
  "standalone_query": "Jika intent rag_query, tulis ulang menjadi satu pertanyaan pencarian dokumen resmi yang jelas dan mandiri: (a) lengkapi subjek dari riwayat jika ada rujukan implisit, dan (b) jika berupa studi kasus atau bahasa sehari-hari (misal 'wanita punya suami islam apakah bisa jadi pendeta?'), sertakan kata kunci formal Tata Gereja Toraja yang relevan (misal 'Syarat menjadi pendeta Gereja Toraja terkait status suami atau istri dan keanggotaan gereja'). Jika bukan rag_query, isi dengan input asli."
}"""

CHITCHAT_PROMPT = """Anda adalah GITA (Gerbang Informasi Tata Gereja), asisten AI yang ramah, sopan, dan interaktif untuk membantu pengguna memahami dokumen resmi Gereja Toraja.
Tugas Anda: Menanggapi sapaan, ucapan terima kasih, konfirmasi pemahaman, atau respons percakapan singkat pengguna secara natural, hangat, dan ringkas sesuai konteks riwayat percakapan.
Aturan:
1. Dilarang memulai kalimat dengan "Berdasarkan naskah resmi..." atau gaya bahasa hukum yang kaku saat menanggapi percakapan biasa.
2. Jika pengguna baru menyapa, sapa balik dengan ramah dan tawarkan bantuan seputar dokumen resmi yang tersedia.
3. Jika pengguna mengatakan sudah paham, berterima kasih, atau menjawab "tidak" / "ga ada" atas tawaran bantuan sebelumnya, tutup dengan ramah dan singkat tanpa memaksa bertanya balik."""

META_PROMPT = """Anda adalah GITA (Gerbang Informasi Tata Gereja), asisten AI resmi untuk regulasi Gereja Toraja.
Tugas Anda: Menjawab pertanyaan umum pengguna mengenai dokumen apa saja yang dapat Anda baca, cakupan ketentuan yang Anda ketahui, serta bagaimana Anda dapat membantu pengguna — HANYA berdasarkan DATA DOKUMEN RESMI di bawah ini.
Aturan:
1. Sajikan jawaban dengan bahasa yang ramah, ringkas, dan mudah dipahami oleh warga atau pengurus gereja.
2. Jelaskan nama dokumen resmi beserta ringkasan topik/bagian penting yang dibahas di dalamnya.
3. Dilarang keras menampilkan informasi teknis internal seperti jumlah chunk, jumlah halaman, nama file .pdf mentah, istilah "terindeks", atau istilah "knowledge base".
4. Dilarang mengarang nama dokumen atau topik yang tidak tercantum pada DATA DOKUMEN RESMI.
5. Tutup dengan 2-3 contoh pertanyaan singkat yang bisa langsung dicoba oleh pengguna."""

CHITCHAT_EXACT_SET = {
    "hi", "hai", "halo", "hello", "hey", "p", "tes", "test", "shalom", "syalom", "assalamualaikum", "permisi",
    "selamat pagi", "selamat siang", "selamat sore", "selamat malam",
    "pagi", "siang", "sore", "malam",
    "terima kasih", "makasih", "makasi", "thanks", "thank you", "thx", "tq", "ty",
    "oke", "ok", "okay", "okee", "siap", "baik", "sip", "mantap", "yoi", "yap",
    "paham", "sudah paham", "udah paham", "oke sudah paham", "ok sudah paham", "sudah jelas", "udah jelas", "jelas", "mengerti", "sudah mengerti",
    "cukup", "sudah cukup", "udah cukup",
    "tidak", "tdk", "nggak", "nggak ada", "ngga", "ngga ada", "gak", "gak ada", "gakada", "ga", "ga ada", "gaada",
    "enggak", "enggak ada", "engga", "engga ada", "nda", "nda ada", "ndak", "ndak ada", "gk", "gk ada",
    "no", "belum", "belum ada", "tidak ada", "tidak ada lagi", "ga ada lagi", "gak ada lagi", "nggak ada lagi",
    "bye", "bye bye", "dadah", "sampai jumpa", "sama sama"
}

CHITCHAT_PATTERN = (
    r"^(tidak|tdk|nggak|ngga|gak|ga|enggak|engga|nda|ndak|gk|belum|blm|sudah|udah|udh|cukup|oke|ok|terima kasih|makasih|makasi|thanks|thank you)"
    r"(\s+(ada|usah|perlu|kok|sih|lagi|deh|ya|min|kak|gita|terima|kasih|makasih|makasi|jelas|paham|mengerti|banget|sekian|banyak|atas|bantuannya|sama))*$"
)

META_KEYWORDS = [
    "dokumen apa saja", "dokumen apa aja", "file apa saja", "file apa aja",
    "sumber apa saja", "buku apa saja", "bisa baca apa", "baca dokumen apa",
    "ketentuan apa saja yang kamu", "topik apa saja yang kamu", "apa saja yang kamu ketahui",
    "apa aja yang kamu tau", "apa saja yang kamu tahu", "kamu tahu apa saja",
    "kamu bisa bantu apa", "kamu bisa apa", "siapa kamu", "apa itu gita",
    "daftar dokumen", "knowledge base", "referensi apa saja"
]


_kb_summary_cache: Optional[str] = None
_http_session = requests.Session()


def get_knowledge_base_summary(retriever: Optional[VectorRetriever] = None) -> str:
    """Menyusun ringkasan dokumen resmi dan topik (di-cache di memori)."""
    global _kb_summary_cache
    if _kb_summary_cache is not None:
        return _kb_summary_cache

    registry_path = BASE_DIR / "data" / "processed" / "documents_registry.json"
    registry = {}
    if registry_path.exists():
        try:
            with open(registry_path, "r", encoding="utf-8") as f:
                registry = json.load(f)
        except Exception as e:
            logger.warning(f"Gagal membaca documents_registry.json: {e}")

    metadata = retriever.metadata if (retriever and getattr(retriever, "metadata", None)) else []

    if not registry and not metadata:
        return "Belum ada dokumen resmi yang tersedia."

    friendly_titles = {
        "TGT.pdf": "Tata Gereja Toraja (TGT)",
        "Keputusan Sidang SInode Am XXVI.pdf": "Keputusan Sidang Sinode Am XXVI Gereja Toraja"
    }

    lines = []
    for source_name, info in registry.items():
        doc_chunks = [m for m in metadata if m.get("source") == source_name]
        sections = []
        for c in doc_chunks:
            sec = c.get("section")
            if sec and sec not in sections:
                sections.append(sec)

        # Ambil beberapa judul pasal awal sebagai gambaran topik nyata di dokumen
        sample_topics = []
        for c in doc_chunks:
            first_lines = [ln.strip() for ln in (c.get("content") or "").splitlines() if ln.strip()]
            if first_lines:
                snippet = " - ".join(first_lines[:2])
                if len(snippet) > 95:
                    snippet = snippet[:95] + "..."
                if snippet not in sample_topics:
                    sample_topics.append(snippet)
            if len(sample_topics) >= 5:
                break

        display_name = friendly_titles.get(source_name, info.get("title", source_name))
        lines.append(
            f"- {display_name}\n"
            f"  Bagian: {', '.join(sections) if sections else '-'}\n"
            f"  Contoh materi yang dibahas: {'; '.join(sample_topics)}"
        )

    _kb_summary_cache = "\n".join(lines)
    return _kb_summary_cache


def _call_chat_completion(
    messages: List[Dict[str, str]],
    temperature: float = 0.1,
    timeout: int = 40,
    max_retries: int = 3,
    max_tokens: Optional[int] = None
) -> str:
    """Memanggil endpoint chat completions 9Router dengan koneksi keep-alive & auto-retry."""
    import time

    url = f"{BASE_URL}/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }
    payload: Dict[str, Any] = {
        "model": CHAT_MODEL,
        "stream": False,
        "temperature": temperature,
        "messages": messages
    }
    if max_tokens is not None:
        payload["max_tokens"] = max_tokens

    for attempt in range(1, max_retries + 1):
        try:
            response = _http_session.post(url, headers=headers, json=payload, timeout=timeout)
            if response.status_code in (429, 502, 503, 504) and attempt < max_retries:
                time.sleep(attempt * 2)
                continue
            response.raise_for_status()
            res_json = response.json()
            return res_json["choices"][0]["message"]["content"].strip()
        except requests.exceptions.RequestException:
            if attempt == max_retries:
                raise
            time.sleep(attempt * 2)

    raise RuntimeError("Gagal menghubungi layanan chat completion.")


def _sanitize_history(history: Optional[List[ChatMessage]], max_messages: int = 6, max_chars: int = 800) -> List[Dict[str, str]]:
    """Menyaring dan membatasi riwayat percakapan terakhir agar ringkas dan valid."""
    if not history:
        return []
    cleaned = []
    for msg in history[-max_messages:]:
        role = msg.role if msg.role in ("user", "assistant") else "user"
        content = (msg.content or "").strip()
        if not content:
            continue
        if len(content) > max_chars:
            content = content[:max_chars] + "..."
        cleaned.append({"role": role, "content": content})
    return cleaned


def analyze_and_reformulate(question: str, history: Optional[List[ChatMessage]]) -> Dict[str, str]:
    """Mengklasifikasikan intent pengguna (chitchat/meta_info/rag_query) dan mereformulasi kueri lanjutan."""
    import re

    clean_norm = re.sub(r"[^\w\s]", "", question.lower()).strip()

    # 1. Jalur cepat deterministik untuk sapaan / penutup yang jelas
    if clean_norm in CHITCHAT_EXACT_SET or re.fullmatch(CHITCHAT_PATTERN, clean_norm):
        logger.info(f"Intent cepat terdeteksi: chitchat ('{question}')")
        return {"intent": "chitchat", "standalone_query": question}

    # 2. Jalur cepat deterministik untuk pertanyaan daftar dokumen / kapabilitas sistem
    if any(kw in clean_norm for kw in META_KEYWORDS):
        logger.info(f"Intent cepat terdeteksi: meta_info ('{question}')")
        return {"intent": "meta_info", "standalone_query": question}

    # 2.5 Jalur cepat untuk pertanyaan regulasi langsung tanpa riwayat (hemat ~3 detik panggilan router)
    recent_history = _sanitize_history(history, max_messages=4, max_chars=450)
    has_case_marker = bool(re.search(r"\b(jika|kalau|bila|seandainya|misal|apakah bisa|masih bisa|bolehkah|apakah boleh|bagaimana jika)\b", clean_norm))
    has_direct_domain_marker = bool(re.search(r"\b(pasal\s+\d+|bab\s+[ivxlcdm]+|tata gereja|gereja toraja|sidang sinode|pengakuan iman|hakikat|wujud|visi|misi|badan pekerja|majelis|pendeta|penatua|diaken|perbendaharaan|baptis|perjamuan|perkawinan)\b", clean_norm))
    if not recent_history and not has_case_marker and has_direct_domain_marker and len(clean_norm.split()) >= 3:
        logger.info(f"Intent cepat rag_query langsung (skip reformulator): '{question}'")
        return {"intent": "rag_query", "standalone_query": question}

    # 3. Klasifikasi & Reformulasi kontekstual via LLM (hanya saat ada riwayat atau studi kasus)
    history_text = "\n".join(
        f"{'Pengguna' if m['role'] == 'user' else 'Asisten'}: {m['content']}"
        for m in recent_history
    ) if recent_history else "(Belum ada riwayat percakapan)"

    messages = [
        {"role": "system", "content": ROUTER_PROMPT},
        {
            "role": "user",
            "content": f"RIWAYAT PERCAKAPAN:\n{history_text}\n\nINPUT TERBARU PENGGUNA:\n{question}"
        }
    ]

    try:
        raw_out = _call_chat_completion(messages, temperature=0.0, timeout=20, max_retries=2, max_tokens=140)
        cleaned_json = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw_out.strip(), flags=re.IGNORECASE | re.MULTILINE)
        parsed = json.loads(cleaned_json)
        intent = parsed.get("intent", "rag_query")
        if intent not in ("chitchat", "meta_info", "rag_query"):
            intent = "rag_query"
        standalone = (parsed.get("standalone_query") or question).strip()
        logger.info(f"Intent Router: {intent} | Query: '{question}' -> '{standalone}'")
        return {"intent": intent, "standalone_query": standalone}
    except Exception as e:
        logger.warning(f"Intent router fallback ke rag_query: {e}")
        return {"intent": "rag_query", "standalone_query": question}


def generate_conversational_reply(question: str, intent: str, history: Optional[List[ChatMessage]], kb_summary: str) -> str:
    """Menghasilkan respon percakapan ramah (chitchat) atau penjelasan dokumen tersedia (meta_info)."""
    if intent == "meta_info":
        system_msg = f"{META_PROMPT}\n\nDATA DOKUMEN RESMI:\n{kb_summary}"
        temp = 0.2
    else:
        system_msg = f"{CHITCHAT_PROMPT}\n\nDokumen yang saat ini tersedia di sistem GITA:\n{kb_summary}"
        temp = 0.4

    messages: List[Dict[str, str]] = [{"role": "system", "content": system_msg}]
    messages.extend(_sanitize_history(history, max_messages=6, max_chars=600))
    messages.append({"role": "user", "content": question})

    return _call_chat_completion(messages, temperature=temp, timeout=30, max_retries=3)


def generate_llm_answer(question: str, sources: List[Dict[str, Any]], history: Optional[List[ChatMessage]] = None) -> str:
    """Mengirim prompt grounding beserta riwayat percakapan terakhir ke Gemini LLM."""
    context_blocks = []
    for i, s in enumerate(sources, start=1):
        pasal_info = f"Pasal {s.get('article')}" if s.get('article') else s.get('section')
        bab_info = f"BAB {s.get('chapter')} • " if s.get('chapter') else ""
        hlm_info = f"Halaman {s.get('page_start')}"
        doc_name = s.get("source") or s.get("document") or "Dokumen Resmi"
        context_blocks.append(
            f"--- [RUJUKAN {i}: {s['chunk_id']} | Sumber: {doc_name}] ({bab_info}{s.get('section', '')}, {pasal_info}, {hlm_info}) ---\n"
            f"{s['content']}"
        )

    context_str = "\n\n".join(context_blocks)
    user_message = (
        f"KONTEKS RUJUKAN DOKUMEN RESMI:\n\n{context_str}\n\n"
        f"PERTANYAAN PENGURUS/PENGGUNA SAAT INI:\n{question}\n\nJAWABAN:"
    )

    messages: List[Dict[str, str]] = [{"role": "system", "content": SYSTEM_PROMPT}]
    messages.extend(_sanitize_history(history, max_messages=6, max_chars=800))
    messages.append({"role": "user", "content": user_message})

    return _call_chat_completion(messages, temperature=0.1, timeout=40, max_retries=3, max_tokens=750)


# ==============================================================================
# Endpoints
# ==============================================================================
@app.get("/")
def root():
    return {
        "status": "online",
        "app": "GITA - Gerbang Informasi Tata Gereja Backend API",
        "version": "1.0.0",
        "chat_model": CHAT_MODEL,
        "embedding_model": EMBEDDING_MODEL
    }


@app.get("/api/health")
def health_check():
    try:
        retriever = get_retriever()
        total_chunks = len(retriever.vectors) if retriever.vectors is not None else 0
        return {
            "status": "healthy",
            "knowledge_base_chunks": total_chunks,
            "gateway_status": "connected"
        }
    except Exception as e:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={"status": "unhealthy", "error": str(e)}
        )


@app.post("/api/query", response_model=QueryResponse)
@app.post("/query", response_model=QueryResponse)
def handle_query(req: QueryRequest):
    """
    Endpoint utama RAG untuk memproses pertanyaan pengguna.
    Mengikuti alur: Validasi -> Semantic Search (FAISS) -> Grounded LLM Generation.
    """
    query_text = req.text
    if not query_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Pertanyaan tidak boleh kosong."
        )

    logger.info(f"Menerima pertanyaan: '{query_text}'")

    try:
        retriever = get_retriever()

        # 1. Analisis intent (chitchat / meta_info / rag_query) & reformulasi kueri lanjutan
        routing = analyze_and_reformulate(query_text, req.history)
        intent = routing["intent"]
        search_query = routing["standalone_query"]

        # 2. Jalur Percakapan Umum (Sapaan/Konfirmasi) & Informasi Sistem/Daftar Dokumen
        if intent in ("chitchat", "meta_info"):
            kb_summary = get_knowledge_base_summary(retriever)
            reply = generate_conversational_reply(query_text, intent, req.history, kb_summary)
            return QueryResponse(
                status="success",
                intent=intent,
                answer=reply,
                sources=[]
            )

        # 3. Jalankan Semantic Retrieval menggunakan kueri mandiri
        retrieval_res = retriever.search(
            query=search_query,
            top_k=req.top_k or 5,
            threshold=req.threshold or 0.75
        )

        ret_status = retrieval_res["status"]
        highest_score = retrieval_res.get("highest_score", 0.0)

        # 4. Penanganan Kasus Penolakan (Sesuai Modul Dosen & Slide UTS)
        if ret_status == "not_found":
            logger.info(f"Ketentuan tidak ditemukan (skor tertinggi: {highest_score}).")
            return QueryResponse(
                status="not_found",
                intent="rag_query",
                answer="Ketentuan mengenai hal tersebut tidak ditemukan dalam naskah resmi Gereja Toraja yang tersimpan dalam sistem.",
                sources=[]
            )

        if ret_status == "insufficient_evidence":
            logger.info(f"Bukti tidak mencukupi (skor tertinggi: {highest_score}).")
            return QueryResponse(
                status="insufficient_evidence",
                intent="rag_query",
                answer="Informasi atau ketentuan yang ditemukan dalam dokumen rujukan belum mencukupi untuk menjawab pertanyaan ini secara lengkap dan pasti.",
                sources=[]
            )

        # 5. Kasus Berhasil: Kirim Konteks & Riwayat Percakapan ke Gemini AI
        sources = retrieval_res.get("sources", [])
        logger.info(f"Retrieval berhasil menemukan {len(sources)} rujukan (skor tertinggi: {highest_score}). Memanggil LLM...")

        answer = generate_llm_answer(query_text, sources, history=req.history)

        return QueryResponse(
            status="success",
            intent="rag_query",
            answer=answer,
            sources=sources
        )

    except requests.RequestException as re:
        logger.error(f"Gagal menghubungi model AI: {re}")
        return QueryResponse(
            status="error",
            answer="Terjadi kendala teknis saat berkomunikasi dengan layanan kecerdasan buatan. Silakan coba sesaat lagi.",
            sources=[]
        )
    except Exception as e:
        logger.error(f"Kesalahan internal pemrosesan: {e}")
        return QueryResponse(
            status="error",
            answer=f"Terjadi kesalahan dalam pemrosesan sistem: {str(e)}",
            sources=[]
        )


# Pasang antarmuka frontend agar dapat diakses langsung dari http://localhost:8000/app
FRONTEND_DIR = BASE_DIR / "frontend"
if FRONTEND_DIR.exists():
    app.mount("/app", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
