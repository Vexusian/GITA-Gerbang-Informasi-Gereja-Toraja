/**
 * GITA - Chat Session & History Storage Manager
 * Menyimpan riwayat percakapan multi-sesi secara persisten di localStorage
 * Universal Vanilla JS Module
 */

(function (window) {
  'use strict';

  window.GITA = window.GITA || {};

  const SESSIONS_KEY = "gita_chat_sessions_v1";
  const ACTIVE_SESSION_KEY = "gita_active_session_id_v1";
  const MAX_SESSIONS = 40;
  const DEFAULT_TITLE = "Percakapan Baru";

  function safeGetItem(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (e) {
      return null;
    }
  }

  function safeSetItem(key, value) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch (e) {
      // Abaikan jika private mode / kuota penuh
    }
  }

  function safeRemoveItem(key) {
    try {
      if (window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch (e) {
      // Abaikan
    }
  }

  function generateSessionId() {
    return "sess_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
  }

  function buildTitleFromText(text) {
    const clean = (text || "").replace(/\s+/g, " ").trim();
    if (!clean) return DEFAULT_TITLE;
    return clean.length > 54 ? clean.slice(0, 54).trim() + "..." : clean;
  }

  function getSessions() {
    const raw = safeGetItem(SESSIONS_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    } catch (e) {
      return [];
    }
  }

  function saveSessions(sessions) {
    const trimmed = sessions
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      .slice(0, MAX_SESSIONS);
    safeSetItem(SESSIONS_KEY, JSON.stringify(trimmed));
  }

  function getActiveSessionId() {
    return safeGetItem(ACTIVE_SESSION_KEY);
  }

  function setActiveSessionId(sessionId) {
    if (sessionId) {
      safeSetItem(ACTIVE_SESSION_KEY, sessionId);
    } else {
      safeRemoveItem(ACTIVE_SESSION_KEY);
    }
  }

  function getSessionById(sessionId) {
    if (!sessionId) return null;
    return getSessions().find((s) => s.id === sessionId) || null;
  }

  function createSession(initialTitle) {
    const now = Date.now();
    const session = {
      id: generateSessionId(),
      title: initialTitle ? buildTitleFromText(initialTitle) : DEFAULT_TITLE,
      createdAt: now,
      updatedAt: now,
      messages: []
    };
    const sessions = getSessions();
    sessions.unshift(session);
    saveSessions(sessions);
    setActiveSessionId(session.id);
    return session;
  }

  function addMessage(sessionId, message) {
    const sessions = getSessions();
    let idx = sessions.findIndex((s) => s.id === sessionId);
    let session;

    if (idx === -1) {
      session = createSession(message.role === "user" ? message.content : DEFAULT_TITLE);
      const updated = getSessions();
      idx = updated.findIndex((s) => s.id === session.id);
      if (idx === -1) return null;
      return addMessage(session.id, message);
    }

    session = sessions[idx];
    const entry = {
      role: message.role === "assistant" ? "assistant" : "user",
      content: message.content || "",
      status: message.status || (message.role === "assistant" ? "success" : undefined),
      intent: message.intent || (message.role === "assistant" ? "rag_query" : undefined),
      sources: Array.isArray(message.sources) ? message.sources : undefined,
      timestamp: message.timestamp || Date.now()
    };

    session.messages.push(entry);
    session.updatedAt = entry.timestamp;

    if (entry.role === "user" && (!session.title || session.title === DEFAULT_TITLE)) {
      session.title = buildTitleFromText(entry.content);
    }

    sessions[idx] = session;
    saveSessions(sessions);
    return session;
  }

  function deleteSession(sessionId) {
    const sessions = getSessions().filter((s) => s.id !== sessionId);
    saveSessions(sessions);
    if (getActiveSessionId() === sessionId) {
      setActiveSessionId(sessions.length > 0 ? sessions[0].id : null);
    }
    return sessions;
  }

  function clearAllSessions() {
    safeRemoveItem(SESSIONS_KEY);
    safeRemoveItem(ACTIVE_SESSION_KEY);
  }

  function getConversationHistory(sessionId, maxMessages = 6) {
    const session = getSessionById(sessionId);
    if (!session || !Array.isArray(session.messages)) return [];

    // Ambil pasangan pesan user & assistant yang valid (abaikan error teknis)
    const validMessages = session.messages
      .filter((m) => m.content && m.status !== "error")
      .map((m) => ({
        role: m.role,
        content: m.content
      }));

    return validMessages.slice(-maxMessages);
  }

  window.GITA.Storage = {
    getSessions,
    getSessionById,
    getActiveSessionId,
    setActiveSessionId,
    createSession,
    addMessage,
    deleteSession,
    clearAllSessions,
    getConversationHistory
  };
})(typeof window !== 'undefined' ? window : this);
