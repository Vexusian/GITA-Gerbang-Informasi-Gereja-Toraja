/**
 * GITA - Frontend Configuration
 * Universal Vanilla JS Module (Mendukung file:// dan http://)
 */

(function(window) {
  'use strict';

  window.GITA = window.GITA || {};

  window.GITA.CONFIG = {
    // Endpoint FastAPI Backend
    API_BASE_URL: "http://127.0.0.1:8000/api",
    ENDPOINTS: {
      QUERY: "/query",
      HEALTH: "/health"
    },

    // Batas waktu permintaan (ms)
    TIMEOUT_MS: 45000,

    // Metadata Dokumen
    DOCUMENT_INFO: {
      NAME: "Tata Gereja Toraja & Keputusan Sidang Sinode Am XXVI",
      CODE: "GITA",
      YEAR: "2026",
      TOTAL_CHUNKS: 372
    }
  };
})(typeof window !== 'undefined' ? window : this);
