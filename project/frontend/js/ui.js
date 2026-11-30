/**
* GITA - UI Renderer & DOM Controller
* Universal Vanilla JS Module
*/

(function (window) {
  'use strict';

  window.GITA = window.GITA || {};

  function escapeHTML(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatInlineMarkdown(escapedLine) {
    return escapedLine
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>");
  }

  function formatDocumentMarkdown(text) {
    if (!text) return "";

    const escaped = escapeHTML(text);
    const lines = escaped.replace(/\r\n/g, "\n").split("\n");
    const output = [];
    let inUl = false;
    let inOl = false;

    const closeLists = () => {
      if (inUl) { output.push("</ul>"); inUl = false; }
      if (inOl) { output.push("</ol>"); inOl = false; }
    };

    for (let line of lines) {
      line = line.trim();

      if (!line) {
        closeLists();
        continue;
      }

      // Horizontal rule: --- or ***
      if (/^[-*_]{3,}$/.test(line)) {
        closeLists();
        output.push('<hr class="md-divider">');
        continue;
      }

      // Blockquote: "> text" (di-escape menjadi "&gt; ")
      const bqMatch = line.match(/^&gt;\s+(.*)/);
      if (bqMatch) {
        closeLists();
        output.push(`<blockquote>${formatInlineMarkdown(bqMatch[1])}</blockquote>`);
        continue;
      }

      // Headings: #, ##, ###, ####
      const headingMatch = line.match(/^(#{1,4})\s+(.*)/);
      if (headingMatch) {
        closeLists();
        const level = headingMatch[1].length;
        const tag = level <= 3 ? "h3" : "h4";
        output.push(`<${tag}>${formatInlineMarkdown(headingMatch[2])}</${tag}>`);
        continue;
      }

      // Numbered list item: "1. text"
      const olMatch = line.match(/^(\d+)\.\s+(.*)/);
      if (olMatch) {
        if (inUl) { output.push("</ul>"); inUl = false; }
        if (!inOl) {
          const startNum = parseInt(olMatch[1], 10);
          output.push(startNum > 1 ? `<ol start="${startNum}">` : "<ol>");
          inOl = true;
        }
        output.push(`<li>${formatInlineMarkdown(olMatch[2])}</li>`);
        continue;
      }

      // Unordered list item: "* text" or "- text"
      const ulMatch = line.match(/^[\*\-]\s+(.*)/);
      if (ulMatch) {
        if (inOl) { output.push("</ol>"); inOl = false; }
        if (!inUl) { output.push("<ul>"); inUl = true; }
        output.push(`<li>${formatInlineMarkdown(ulMatch[1])}</li>`);
        continue;
      }

      // Regular paragraph line
      closeLists();
      output.push(`<p>${formatInlineMarkdown(line)}</p>`);
    }

    closeLists();
    return output.join("");
  }

  function formatDocumentTitle(docName) {
    if (!docName) return "Dokumen Resmi Gereja Toraja";
    const lower = String(docName).toLowerCase().trim();
    if (lower === "tgt" || lower === "tgt.pdf") return "Tata Gereja Toraja";
    if (lower.includes("sidang sinode am xxvi")) return "Keputusan Sidang Sinode Am XXVI";
    return String(docName);
  }

  function classifyExcerptMarker(marker) {
    if (/^(\d+\.|\(\d+\)|Ayat\s+\d+\.?)$/i.test(marker)) {
      return "level-ayat";
    }
    if (/^\d+\)$/.test(marker)) {
      return "level-sub2";
    }
    return "level-sub";
  }

  function formatLegalExcerpt(rawContent, sourceMeta = null) {
    if (!rawContent || typeof rawContent !== "string") {
      return "<p class='citation-excerpt-p'>Teks rujukan tercatat dalam dokumen.</p>";
    }

    // 1. Normalisasi newline dan bersihkan whitespace
    const rawLines = rawContent.replace(/\r\n/g, "\n").split("\n");
    const lines = rawLines.map((l) => l.trim()).filter(Boolean);

    // 2. Gabungkan nomor ayat/item yang terputus di baris sendiri dengan baris teks berikutnya
    const merged = [];
    for (let i = 0; i < lines.length; i++) {
      const current = lines[i];
      const isIsolatedNumber = /^(\d+\.|\(\d+\)|\d+\)|[a-zA-Z]\.|\([a-zA-Z]\)|Ayat\s+\d+\.?)$/i.test(current);
      if (isIsolatedNumber && i + 1 < lines.length) {
        merged.push(current + " " + lines[i + 1]);
        i++;
      } else {
        merged.push(current);
      }
    }

    // 3. Kelompokkan menjadi blok terstruktur (Judul Pasal, Ayat per nomor, Sub-butir, atau Paragraf)
    const blocks = [];
    let currentBlock = "";

    for (let i = 0; i < merged.length; i++) {
      const line = merged[i];

      const isArticleHeader = /^(Pasal\s+\d+|BAB\s+[IVXLCDM]+|PEMBUKAAN|MEMORI\s+PENJELASAN|LAMPIRAN)/i.test(line);
      const isAyatOrItem = /^(\d+\.|\(\d+\)|\d+\)|[a-zA-Z]\.|\([a-zA-Z]\)|Ayat\s+\d+)/i.test(line);

      if (isArticleHeader) {
        if (currentBlock) {
          blocks.push(currentBlock);
          currentBlock = "";
        }
        if (
          i + 1 < merged.length &&
          !/^(\d+\.|\(\d+\)|\d+\)|[a-zA-Z]\.|Pasal|BAB|Ayat)/i.test(merged[i + 1]) &&
          merged[i + 1].length < 60 &&
          !/[.:;]$/.test(merged[i + 1])
        ) {
          blocks.push(`<strong>${escapeHTML(line)} — ${escapeHTML(merged[i + 1])}</strong>`);
          i++;
        } else {
          blocks.push(`<strong>${escapeHTML(line)}</strong>`);
        }
        continue;
      }

      if (isAyatOrItem) {
        if (currentBlock) {
          blocks.push(currentBlock);
        }
        currentBlock = line;
        continue;
      }

      if (currentBlock) {
        currentBlock += " " + line;
      } else {
        currentBlock = line;
      }
    }

    if (currentBlock) {
      blocks.push(currentBlock);
    }

    // Breadcrumb lokasi dokumen (Dokumen > Bagian > BAB > Halaman) bila metadata tersedia
    let metaBreadcrumbHtml = "";
    if (sourceMeta && typeof sourceMeta === "object") {
      const crumbs = [];
      if (sourceMeta.document || sourceMeta.source) {
        crumbs.push(`<span class="excerpt-meta-doc">${escapeHTML(formatDocumentTitle(sourceMeta.document || sourceMeta.source))}</span>`);
      }
      if (sourceMeta.section) {
        crumbs.push(`<span>${escapeHTML(sourceMeta.section)}</span>`);
      }
      if (sourceMeta.chapter) {
        crumbs.push(`<span class="excerpt-meta-chap">BAB ${escapeHTML(sourceMeta.chapter)}</span>`);
      }
      if (sourceMeta.page_start) {
        const pg = sourceMeta.page_end && sourceMeta.page_end !== sourceMeta.page_start
          ? `Hlm. ${sourceMeta.page_start}–${sourceMeta.page_end}`
          : `Hlm. ${sourceMeta.page_start}`;
        crumbs.push(`<span>${escapeHTML(pg)}</span>`);
      }
      if (crumbs.length > 0) {
        metaBreadcrumbHtml = `<div class="citation-excerpt-meta">${crumbs.join('<span class="excerpt-meta-sep">›</span>')}</div>`;
      }
    }

    // 4. Render ke HTML dengan hierarki visual Ayat -> Huruf -> Sub-butir yang jelas
    const bodyHtml = blocks
      .map((block) => {
        if (block.startsWith("<strong>")) {
          return `<div class="citation-excerpt-header">${block}</div>`;
        }

        const escaped = escapeHTML(block);
        const itemMatch = escaped.match(/^(\d+\.|\(\d+\)|\d+\)|[a-zA-Z]\.|\([a-zA-Z]\)|Ayat\s+\d+\.?)\s+(.*)/s);
        if (itemMatch) {
          const marker = itemMatch[1];
          const text = itemMatch[2];
          const levelClass = classifyExcerptMarker(marker);
          return `<div class="citation-excerpt-item ${levelClass}"><span class="citation-item-num">${marker}</span><span class="citation-item-text">${text}</span></div>`;
        }

        return `<p class="citation-excerpt-p">${escaped}</p>`;
      })
      .join("");

    return metaBreadcrumbHtml + bodyHtml;
  }

  let excerptCounter = 0;

  const STATUS_CONFIG = {
    success: {
      label: "Terverifikasi Dokumen Resmi",
      class: "success",
      icon: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
    },
    not_found: {
      label: "Ketentuan Tidak Ditemukan",
      class: "warning",
      icon: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
    },
    insufficient_evidence: {
      label: "Informasi Tidak Lengkap",
      class: "warning",
      icon: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`
    },
    error: {
      label: "Kendala Pemrosesan",
      class: "error",
      icon: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`
    },
    chitchat: {
      label: "Percakapan",
      class: "info",
      icon: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`
    },
    meta_info: {
      label: "Informasi Dokumen",
      class: "info",
      icon: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`
    }
  };

  function appendUserMessage(container, text, options = {}) {
    const turnEl = document.createElement("div");
    turnEl.className = "chat-turn";

    const userContainer = document.createElement("div");
    userContainer.className = "user-query-container";

    userContainer.innerHTML = `
      <div class="user-query-bubble">
        <div class="user-query-text">${escapeHTML(text)}</div>
      </div>
    `;

    turnEl.appendChild(userContainer);
    container.appendChild(turnEl);
    if (options.shouldScroll !== false) {
      scrollToBottom();
    }
  }

  let loadingStageTimer = null;

  const LOADING_STAGES = [
    "Memahami konteks pertanyaan Anda...",
    "Menelusuri naskah Tata Gereja & Keputusan Sidang Sinode...",
    "Merangkai jawaban beserta rujukan pasal..."
  ];

  function showLoadingIndicator(container) {
    removeLoadingIndicator();

    const loadingEl = document.createElement("div");
    loadingEl.id = "active-loading-indicator";
    loadingEl.className = "chat-turn";

    loadingEl.innerHTML = `
      <div class="loading-turn">
        <div class="loading-header">
          <svg class="loading-orbital-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <circle class="orbital-outer" cx="12" cy="12" r="9.5" stroke-dasharray="4 3.5"/>
            <circle class="orbital-core" cx="12" cy="12" r="3.5" fill="currentColor" stroke="none"/>
          </svg>
          <span class="loading-stage-text" id="loading-stage-text">${LOADING_STAGES[0]}</span>
        </div>
        <div class="skeleton-line w-full"></div>
        <div class="skeleton-line w-80"></div>
        <div class="skeleton-line w-60"></div>
      </div>
    `;

    container.appendChild(loadingEl);

    let stageIdx = 0;
    const stageTextEl = loadingEl.querySelector("#loading-stage-text");
    loadingStageTimer = setInterval(() => {
      if (!stageTextEl || !document.body.contains(loadingEl)) {
        clearInterval(loadingStageTimer);
        loadingStageTimer = null;
        return;
      }
      stageIdx = (stageIdx + 1) % LOADING_STAGES.length;
      stageTextEl.style.opacity = "0";
      setTimeout(() => {
        if (stageTextEl) {
          stageTextEl.textContent = LOADING_STAGES[stageIdx];
          stageTextEl.style.opacity = "1";
        }
      }, 180);
    }, 1500);

    scrollToBottom();
    return loadingEl;
  }

  function removeLoadingIndicator() {
    if (loadingStageTimer) {
      clearInterval(loadingStageTimer);
      loadingStageTimer = null;
    }
    const loadingEl = document.getElementById("active-loading-indicator");
    if (loadingEl) {
      loadingEl.remove();
    }
  }

  function appendAssistantResponse(container, data, options = {}) {
    removeLoadingIndicator();

    const turnEl = document.createElement("div");
    turnEl.className = "chat-turn";

    let statusInfo = STATUS_CONFIG[data.status] || STATUS_CONFIG.error;
    if (data.status === "success" && (data.intent === "chitchat" || data.intent === "meta_info")) {
      statusInfo = STATUS_CONFIG[data.intent];
    }
    const formattedAnswer = formatDocumentMarkdown(data.answer);

    const cardEl = document.createElement("div");
    cardEl.className = "assistant-response-card";

    let html = `
      <div class="response-header">
        <div class="assistant-identity">
          <div class="assistant-icon">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
            </svg>
          </div>
          <span class="assistant-name">GITA Assistant</span>
        </div>
        <div class="status-pill ${statusInfo.class}">
          ${statusInfo.icon}
          <span>${statusInfo.label}</span>
        </div>
      </div>

      <div class="response-body">
        ${formattedAnswer}
      </div>
    `;

    if (data.sources && data.sources.length > 0) {
      html += `
        <div class="source-section">
          <div class="source-header">
            <div class="source-title">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              <span>Dokumen Rujukan Resmi</span>
            </div>
            <span class="source-count-badge">${data.sources.length} Rujukan</span>
          </div>
          <div class="citation-cards-list">
      `;

      data.sources.forEach((source, index) => {
        const docTitle = escapeHTML(formatDocumentTitle(source.document || source.source));
        const sectionName = escapeHTML(source.section || "Dokumen Resmi");
        const chapterName = source.chapter ? `BAB ${escapeHTML(source.chapter)}` : "";
        const articleName = source.article ? `Pasal ${escapeHTML(source.article)}` : "";
        const pageInfo = source.page_start ? `Halaman ${source.page_start}${source.page_end && source.page_end !== source.page_start ? '–' + source.page_end : ''}` : "";
        const excerpt = formatLegalExcerpt(source.content || "Teks pasal rujukan tercatat dalam dokumen.", source);
        const excerptId = `citation-excerpt-${++excerptCounter}-${index}`;

        html += `
          <div class="citation-card">
            <div class="citation-meta-row">
              <span class="citation-badge">${articleName || sectionName}</span>
              <span class="citation-doc-info">${docTitle} • ${chapterName ? chapterName + ' • ' : ''}${sectionName}</span>
              ${pageInfo ? `<span class="citation-page">(${pageInfo})</span>` : ''}
              <button type="button" class="citation-toggle-btn" data-target="${excerptId}">
                <span>Kutipan Pasal</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
            </div>
            <div id="${excerptId}" class="citation-excerpt">
              ${excerpt}
            </div>
          </div>
        `;
      });

      html += `
          </div>
        </div>
      `;
    }

    cardEl.innerHTML = html;
    turnEl.appendChild(cardEl);
    container.appendChild(turnEl);

    // Expand/collapse listener
    cardEl.querySelectorAll(".citation-toggle-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-target");
        const excerptEl = document.getElementById(targetId);
        if (excerptEl) {
          const isExpanded = excerptEl.classList.toggle("expanded");
          btn.querySelector("span").textContent = isExpanded ? "Tutup Kutipan" : "Kutipan Pasal";
          btn.querySelector("svg").style.transform = isExpanded ? "rotate(180deg)" : "rotate(0deg)";
          if (isExpanded && typeof excerptEl.scrollIntoView === "function") {
            excerptEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }
      });
    });

    if (options.shouldScroll !== false) {
      scrollToBottom();
    }
  }

  function appendErrorMessage(container, errorMessage, onRetry, options = {}) {
    removeLoadingIndicator();

    const turnEl = document.createElement("div");
    turnEl.className = "chat-turn";

    const errorBox = document.createElement("div");
    errorBox.className = "assistant-response-card";

    errorBox.innerHTML = `
      <div class="notice-box error">
        <div class="notice-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
        </div>
        <div class="notice-content">
          <h4>Gagal Menghubungi Layanan</h4>
          <p>${escapeHTML(errorMessage)}</p>
          <button type="button" class="btn-retry" id="btn-retry-action">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="1 4 1 10 7 10"></polyline>
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>
            </svg>
            <span>Ulangi Pertanyaan</span>
          </button>
        </div>
      </div>
    `;

    turnEl.appendChild(errorBox);
    container.appendChild(turnEl);

    const retryBtn = errorBox.querySelector("#btn-retry-action");
    if (retryBtn && typeof onRetry === "function") {
      retryBtn.addEventListener("click", onRetry);
    }

    if (options.shouldScroll !== false) {
      scrollToBottom();
    }
  }

  function formatRelativeTime(timestamp) {
    if (!timestamp) return "";
    const diffMs = Date.now() - timestamp;
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return "Baru saja";
    if (diffMin < 60) return `${diffMin} mnt lalu`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} jam lalu`;
    const date = new Date(timestamp);
    return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  }

  function renderSidebarHistory(listContainer, sessions, activeSessionId, onSelect, onDelete) {
    if (!listContainer) return;
    listContainer.innerHTML = "";

    if (!Array.isArray(sessions) || sessions.length === 0) {
      listContainer.innerHTML = `<div class="sidebar-empty-hint">Belum ada riwayat percakapan tersimpan. Ajukan pertanyaan untuk memulai sesi baru.</div>`;
      return;
    }

    sessions.forEach((session) => {
      const itemEl = document.createElement("div");
      itemEl.className = "history-item" + (session.id === activeSessionId ? " active" : "");
      itemEl.setAttribute("role", "listitem");
      itemEl.setAttribute("data-session-id", session.id);

      const msgCount = Array.isArray(session.messages) ? Math.ceil(session.messages.length / 2) : 0;
      const metaText = `${formatRelativeTime(session.updatedAt)} • ${msgCount} tanya`;

      itemEl.innerHTML = `
        <div class="history-item-main">
          <div class="history-item-title" title="${escapeHTML(session.title)}">${escapeHTML(session.title)}</div>
          <div class="history-item-meta">${escapeHTML(metaText)}</div>
        </div>
        <button type="button" class="btn-history-delete" title="Hapus percakapan ini" aria-label="Hapus percakapan">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      `;

      itemEl.addEventListener("click", (e) => {
        if (e.target.closest(".btn-history-delete")) return;
        if (typeof onSelect === "function") onSelect(session.id);
      });

      const delBtn = itemEl.querySelector(".btn-history-delete");
      if (delBtn) {
        delBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (typeof onDelete === "function") onDelete(session.id);
        });
      }

      listContainer.appendChild(itemEl);
    });
  }

  function scrollToBottom(smooth = true) {
    requestAnimationFrame(() => {
      const mainContainer = document.getElementById("main-content");
      const scrollingElement = mainContainer || document.scrollingElement || document.documentElement;
      scrollingElement.scrollTo({
        top: scrollingElement.scrollHeight,
        behavior: smooth ? "smooth" : "auto"
      });
    });
  }

  window.GITA.UI = {
    escapeHTML,
    formatDocumentMarkdown,
    formatLegalExcerpt,
    appendUserMessage,
    showLoadingIndicator,
    removeLoadingIndicator,
    appendAssistantResponse,
    appendErrorMessage,
    renderSidebarHistory,
    scrollToBottom
  };
})(typeof window !== 'undefined' ? window : this);
