/**
 * GITA - API Service Client
 * Menangani komunikasi dengan FastAPI Backend
 * Universal Vanilla JS Module
 */

(function(window) {
  'use strict';

  window.GITA = window.GITA || {};

  async function askQuestion(query, history = []) {
    if (!query || typeof query !== "string" || !query.trim()) {
      throw new Error("Pertanyaan tidak boleh kosong.");
    }

    const config = window.GITA.CONFIG || {};
    const safeHistory = Array.isArray(history)
      ? history
          .filter((item) => item && (item.role === "user" || item.role === "assistant") && typeof item.content === "string" && item.content.trim())
          .map((item) => ({ role: item.role, content: item.content.trim() }))
      : [];

    // Hubungi Backend FastAPI
    const controller = new AbortController();
    const timeoutMs = config.TIMEOUT_MS || 45000;
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const url = `${config.API_BASE_URL}${config.ENDPOINTS.QUERY}`;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          question: query.trim(),
          history: safeHistory
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server mengembalikan status ${response.status}: ${errorText || response.statusText}`);
      }

      const data = await response.json();
      return validateResponseSchema(data);
    } catch (error) {
      clearTimeout(timeoutId);

      if (error.name === "AbortError") {
        throw new Error("Waktu permintaan habis (timeout). Backend tidak merespon dalam batas waktu.");
      }

      throw error;
    }
  }

  function validateResponseSchema(data) {
    if (!data || typeof data !== "object") {
      throw new Error("Format respon server tidak valid.");
    }

    const validStatuses = ["success", "not_found", "insufficient_evidence", "error"];
    const status = validStatuses.includes(data.status) ? data.status : "error";
    const intent = typeof data.intent === "string" ? data.intent : "rag_query";
    const answer = typeof data.answer === "string" ? data.answer : "Tidak ada jawaban yang dihasilkan.";
    const sources = Array.isArray(data.sources) ? data.sources : [];

    return {
      status,
      intent,
      answer,
      sources
    };
  }

  window.GITA.askQuestion = askQuestion;
})(typeof window !== 'undefined' ? window : this);
