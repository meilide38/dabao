(() => {
  "use strict";

  const DAY_MS = 86400000;

  const chinaToday = () => {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Shanghai",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());
    return Object.fromEntries(parts.map(part => [part.type, Number(part.value)]));
  };

  const dateToUtc = value => {
    const [year, month, day] = value.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  };

  const today = chinaToday();
  const todayUtc = Date.UTC(today.year, today.month - 1, today.day);
  const cards = Array.from(document.querySelectorAll(".cd-card"));
  if (!cards.length) return;

  let futureCount = 0;
  let nextDiff = Infinity;
  let nextDate = "";

  cards.forEach(card => {
    const diff = Math.round((dateToUtc(card.dataset.date) - todayUtc) / DAY_MS);
    const daysEl = card.querySelector("[data-days]");
    if (diff > 0) {
      card.dataset.status = "future";
      futureCount += 1;
      daysEl.textContent = "还有 " + diff.toLocaleString("zh-CN") + " 天";
      if (diff < nextDiff) {
        nextDiff = diff;
        nextDate = card.dataset.date;
      }
    } else if (diff < 0) {
      card.dataset.status = "past";
      daysEl.textContent = "已经 " + Math.abs(diff).toLocaleString("zh-CN") + " 天";
    } else {
      card.dataset.status = "today";
      daysEl.textContent = "就是今天";
    }
  });

  const pastCount = cards.length - futureCount;
  const setText = (selector, text) => {
    const node = document.querySelector(selector);
    if (node) node.textContent = text;
  };
  setText("[data-stat-past]", pastCount.toLocaleString("zh-CN"));
  setText("[data-stat-future]", futureCount.toLocaleString("zh-CN"));
  setText("[data-count-past]", pastCount);
  setText("[data-count-future]", futureCount);
  if (nextDate) {
    setText("[data-stat-next]", "还有 " + nextDiff.toLocaleString("zh-CN") + " 天");
    setText("[data-stat-next-date]", nextDate.replace(/-/g, "."));
  } else {
    setText("[data-stat-next]", "—");
    setText("[data-stat-next-date]", "暂无");
  }

  // 长备注默认折叠为 4 行，可按需展开。
  const measureNotes = () => {
    document.querySelectorAll(".cd-note").forEach(note => {
      if (note.dataset.measured === "true") return;
      note.dataset.measured = "true";
      const lineHeight = parseFloat(getComputedStyle(note).lineHeight) || 20;
      if (note.scrollHeight <= lineHeight * 4 + 4) return;
      note.classList.add("is-clamped");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "cd-more";
      button.textContent = "展开全文";
      button.setAttribute("aria-expanded", "false");
      button.addEventListener("click", () => {
        const collapsed = note.classList.toggle("is-clamped");
        button.textContent = collapsed ? "展开全文" : "收起";
        button.setAttribute("aria-expanded", String(!collapsed));
      });
      note.insertAdjacentElement("afterend", button);
    });
  };
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(measureNotes);
  } else {
    measureNotes();
  }

  const state = { status: "all", phase: "all", query: "" };
  const statusButtons = Array.from(document.querySelectorAll("button[data-status]"));
  const phaseButtons = Array.from(document.querySelectorAll("button[data-phase]"));
  const searchInput = document.getElementById("cd-search-input");
  const resultEl = document.querySelector("[data-result]");
  const emptyEl = document.querySelector("[data-empty]");
  const yearBlocks = Array.from(document.querySelectorAll(".cd-year"));

  const applyFilters = () => {
    if (!document.querySelector(".cd-note[data-measured]")) measureNotes();
    const query = state.query.toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const statusOk = state.status === "all"
        || (state.status === "future" && card.dataset.status === "future")
        || (state.status === "past" && card.dataset.status !== "future");
      const phaseOk = state.phase === "all" || card.dataset.phase === state.phase;
      const queryOk = !query || card.textContent.toLowerCase().includes(query);
      const match = statusOk && phaseOk && queryOk;
      card.hidden = !match;
      if (match) visible += 1;
    });
    yearBlocks.forEach(block => {
      const visibleCards = Array.from(block.querySelectorAll(".cd-card")).filter(card => !card.hidden);
      block.hidden = visibleCards.length === 0;
      const grid = block.querySelector(".cd-grid");
      if (grid) grid.classList.toggle("cd-grid-single", visibleCards.length === 1);
    });
    if (resultEl) resultEl.textContent = "显示 " + visible + " / " + cards.length + " 条";
    if (emptyEl) emptyEl.hidden = visible !== 0;
  };

  statusButtons.forEach(button => {
    button.addEventListener("click", () => {
      state.status = button.dataset.status;
      statusButtons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      applyFilters();
    });
  });

  phaseButtons.forEach(button => {
    button.addEventListener("click", () => {
      state.phase = button.dataset.phase;
      phaseButtons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      state.query = searchInput.value.trim();
      applyFilters();
    });
  }

  const resetButton = document.querySelector("[data-reset]");
  if (resetButton) {
    resetButton.addEventListener("click", () => {
      state.status = "all";
      state.phase = "all";
      state.query = "";
      if (searchInput) searchInput.value = "";
      statusButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.status === "all")));
      phaseButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.phase === "all")));
      applyFilters();
    });
  }

  const topButton = document.querySelector("[data-to-top]");
  if (topButton) {
    const syncTopButton = () => topButton.classList.toggle("is-visible", window.scrollY > 420);
    window.addEventListener("scroll", syncTopButton, { passive: true });
    syncTopButton();
    topButton.addEventListener("click", () => {
      const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }
})();
