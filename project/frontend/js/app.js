/**
 * GITA - Main Application Controller
 * Mengelola interaksi multi-turn, penyimpanan riwayat sesi, dan antarmuka chat
 * Universal Vanilla JS Module
 */

(function (window) {
  'use strict';

  document.addEventListener("DOMContentLoaded", () => {
    const GITA = window.GITA || {};
    const ui = GITA.UI || {};
    const storage = GITA.Storage || null;
    const askQuestion = GITA.askQuestion;

    // DOM Elements
    const appShell = document.getElementById("app-shell");
    const conversationContainer = document.getElementById("conversation-container");
    const emptyState = document.getElementById("empty-state");
    const queryForm = document.getElementById("query-form");
    const queryInput = document.getElementById("query-input");
    const btnSend = document.getElementById("btn-send");
    const samplePromptCards = document.querySelectorAll(".sample-prompt-card");

    // Sidebar DOM Elements
    const btnSidebarToggle = document.getElementById("btn-sidebar-toggle");
    const btnSidebarClose = document.getElementById("btn-sidebar-close");
    const sidebarBackdrop = document.getElementById("sidebar-backdrop");
    const btnSidebarNew = document.getElementById("btn-sidebar-new");
    const sidebarHistoryList = document.getElementById("sidebar-history-list");
    const sidebarFooter = document.getElementById("sidebar-footer");
    const btnClearHistory = document.getElementById("btn-clear-history");

    let isProcessing = false;
    let lastQuery = "";
    let activeSessionId = null;

    // 1. Sinkronisasi Dinamis Tinggi Composer ke CSS Variable (--composer-height)
    const inputDock = document.querySelector(".input-dock");
    if (inputDock) {
      const updateComposerHeight = () => {
        const height = Math.ceil(inputDock.getBoundingClientRect().height);
        if (height > 0) {
          document.documentElement.style.setProperty("--composer-height", `${height}px`);
        }
      };

      if (typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(updateComposerHeight);
        ro.observe(inputDock);
      }
      window.addEventListener("resize", updateComposerHeight, { passive: true });
      updateComposerHeight();
    }

    // 2. Pengelolaan Sidebar & Riwayat Sesi
    function closeMobileSidebar() {
      if (appShell) {
        appShell.classList.remove("sidebar-open-mobile");
      }
    }

    function toggleSidebar() {
      if (!appShell) return;
      if (window.innerWidth <= 900) {
        appShell.classList.toggle("sidebar-open-mobile");
      } else {
        appShell.classList.toggle("sidebar-collapsed");
      }
    }

    function refreshSidebar() {
      if (!storage || !ui.renderSidebarHistory || !sidebarHistoryList) return;
      const sessions = storage.getSessions();
      ui.renderSidebarHistory(
        sidebarHistoryList,
        sessions,
        activeSessionId,
        handleSelectSession,
        handleDeleteSession
      );
      if (sidebarFooter) {
        sidebarFooter.style.display = sessions.length > 0 ? "block" : "none";
      }
    }

    function startNewChat() {
      if (isProcessing) return;
      activeSessionId = null;
      if (storage) {
        storage.setActiveSessionId(null);
      }
      if (conversationContainer) {
        conversationContainer.innerHTML = "";
      }
      if (emptyState) {
        emptyState.style.display = "flex";
      }
      if (queryInput) {
        queryInput.value = "";
        queryInput.style.height = "48px";
        queryInput.focus();
      }
      if (btnSend) {
        btnSend.disabled = true;
      }
      refreshSidebar();
      closeMobileSidebar();
      if (ui.scrollToBottom) {
        ui.scrollToBottom(false);
      }
    }

    function loadSession(sessionId) {
      if (!storage || isProcessing) return;
      const session = storage.getSessionById(sessionId);
      if (!session || !Array.isArray(session.messages) || session.messages.length === 0) {
        startNewChat();
        return;
      }

      activeSessionId = session.id;
      storage.setActiveSessionId(session.id);

      if (conversationContainer) {
        conversationContainer.innerHTML = "";
      }
      if (emptyState) {
        emptyState.style.display = "none";
      }

      session.messages.forEach((msg) => {
        if (msg.role === "user") {
          if (ui.appendUserMessage) {
            ui.appendUserMessage(conversationContainer, msg.content, { shouldScroll: false });
          }
        } else {
          if (ui.appendAssistantResponse) {
            ui.appendAssistantResponse(
              conversationContainer,
              {
                status: msg.status || "success",
                intent: msg.intent || "rag_query",
                answer: msg.content,
                sources: msg.sources || []
              },
              { shouldScroll: false }
            );
          }
        }
      });

      refreshSidebar();
      closeMobileSidebar();
      if (ui.scrollToBottom) {
        ui.scrollToBottom(false);
      }
    }

    function handleSelectSession(sessionId) {
      if (sessionId === activeSessionId) {
        closeMobileSidebar();
        return;
      }
      loadSession(sessionId);
    }

    function handleDeleteSession(sessionId) {
      if (!storage || isProcessing) return;
      const remaining = storage.deleteSession(sessionId);
      if (activeSessionId === sessionId) {
        if (remaining.length > 0 && remaining[0].messages.length > 0) {
          loadSession(remaining[0].id);
        } else {
          startNewChat();
        }
      } else {
        refreshSidebar();
      }
    }

    if (btnSidebarToggle) {
      btnSidebarToggle.addEventListener("click", toggleSidebar);
    }
    if (btnSidebarClose) {
      btnSidebarClose.addEventListener("click", closeMobileSidebar);
    }
    if (sidebarBackdrop) {
      sidebarBackdrop.addEventListener("click", closeMobileSidebar);
    }
    if (btnSidebarNew) {
      btnSidebarNew.addEventListener("click", startNewChat);
    }
    if (btnClearHistory) {
      btnClearHistory.addEventListener("click", () => {
        if (!storage || isProcessing) return;
        storage.clearAllSessions();
        startNewChat();
      });
    }

    // 3. Textarea Auto-Resize & Keyboard Shortcuts
    if (queryInput) {
      queryInput.addEventListener("input", () => {
        queryInput.style.height = "auto";
        const newHeight = Math.min(queryInput.scrollHeight, 160);
        queryInput.style.height = `${Math.max(48, newHeight)}px`;

        if (btnSend) {
          btnSend.disabled = !queryInput.value.trim() || isProcessing;
        }
      });

      queryInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          if (btnSend && !btnSend.disabled && !isProcessing) {
            queryForm.requestSubmit();
          }
        }
      });
    }

    // 5. Tangani Pengiriman Form Pertanyaan
    if (queryForm) {
      queryForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const query = queryInput.value.trim();
        if (!query || isProcessing) return;

        await executeQuery(query);
      });
    }

    // 6. Eksekusi Pertanyaan dengan Konteks Multi-Turn & Auto-Save
    async function executeQuery(query, isRetry = false) {
      lastQuery = query;
      isProcessing = true;
      if (btnSend) btnSend.disabled = true;

      if (emptyState && emptyState.style.display !== "none") {
        emptyState.style.display = "none";
      }

      if (storage && !activeSessionId) {
        const created = storage.createSession(query);
        activeSessionId = created.id;
      }

      // Ambil riwayat percakapan SEBELUM pertanyaan saat ini disimpan agar menjadi konteks turn sebelumnya
      const history = storage && activeSessionId
        ? storage.getConversationHistory(activeSessionId, 6)
        : [];

      if (!isRetry) {
        if (ui.appendUserMessage) {
          ui.appendUserMessage(conversationContainer, query);
        }
        if (storage && activeSessionId) {
          storage.addMessage(activeSessionId, { role: "user", content: query });
          refreshSidebar();
        }
      }

      if (queryInput) {
        queryInput.value = "";
        queryInput.style.height = "48px";
      }

      if (ui.showLoadingIndicator) {
        ui.showLoadingIndicator(conversationContainer);
      }

      try {
        if (!askQuestion) {
          throw new Error("Layanan askQuestion tidak ditemukan.");
        }
        const responseData = await askQuestion(query, history);
        if (ui.appendAssistantResponse) {
          ui.appendAssistantResponse(conversationContainer, responseData);
        }
        if (storage && activeSessionId) {
          storage.addMessage(activeSessionId, {
            role: "assistant",
            content: responseData.answer,
            status: responseData.status,
            intent: responseData.intent,
            sources: responseData.sources
          });
          refreshSidebar();
        }
      } catch (error) {
        console.error("GITA Query Error:", error);
        if (ui.appendErrorMessage) {
          ui.appendErrorMessage(
            conversationContainer,
            error.message || "Terjadi kendala saat memproses jawaban.",
            () => executeQuery(lastQuery, true)
          );
        }
      } finally {
        isProcessing = false;
        if (btnSend && queryInput) {
          btnSend.disabled = !queryInput.value.trim();
        }
        if (queryInput) {
          queryInput.focus();
        }
      }
    }

    // 7. Tangani Klik Kartu Contoh Pertanyaan
    samplePromptCards.forEach((card) => {
      card.addEventListener("click", () => {
        const promptText = card.getAttribute("data-prompt") || card.querySelector(".sample-prompt-text")?.textContent;
        if (promptText && !isProcessing) {
          if (queryInput) queryInput.value = promptText;
          executeQuery(promptText);
        }
      });
    });

    // 8. Pulihkan sesi aktif terakhir saat halaman dimuat ulang
    if (storage) {
      const savedActiveId = storage.getActiveSessionId();
      if (savedActiveId && storage.getSessionById(savedActiveId)) {
        loadSession(savedActiveId);
      } else {
        refreshSidebar();
      }
    }

    if (queryInput) {
      queryInput.focus();
    }
  });
})(typeof window !== 'undefined' ? window : this);
