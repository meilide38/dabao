(() => {
  "use strict";

  /* ---------- 文档切换 ---------- */
  const docTabs = Array.from(document.querySelectorAll(".pj-doc-tab"));
  const docPanels = Array.from(document.querySelectorAll("[data-doc-panel]"));
  function activateDoc(id) {
    docTabs.forEach(tab => {
      const on = tab.dataset.docTarget === id;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-pressed", String(on));
    });
    docPanels.forEach(panel => panel.classList.toggle("is-active", panel.id === "doc-" + id));
  }
  docTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      activateDoc(tab.dataset.docTarget);
      const stage = document.querySelector(".pj-docs-shell");
      if (stage && window.innerWidth <= 900) {
        stage.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* ---------- 源码浏览 ---------- */
  const shell = document.querySelector(".pj-code-shell");
  const list = document.querySelector("[data-file-list]");
  const result = document.querySelector("[data-file-result]");
  const search = document.getElementById("pj-file-search");
  const filterButtons = Array.from(document.querySelectorAll("[data-file-group]"));
  if (!shell || !list) return;

  let files = [];
  let activeGroup = "all";
  let keyword = "";

  const GROUP_ORDER = ["Android 阅读器", "原型工程", "Rust 本地服务", "阅读器前端", "构建与发布", "Skill 规则", "文档源文件", "其他"];

  function renderFiles() {
    const q = keyword.trim().toLowerCase();
    const filtered = files.filter(file => {
      if (activeGroup !== "all" && file.group !== activeGroup) return false;
      if (q && !file.path.toLowerCase().includes(q)) return false;
      return true;
    });
    list.innerHTML = "";
    if (!filtered.length) {
      const empty = document.createElement("p");
      empty.className = "pj-code-empty";
      empty.textContent = "没有匹配的文件，试试其他模块或关键词。";
      list.append(empty);
    } else {
      filtered.forEach(file => {
        const details = document.createElement("details");
        details.className = "pj-file";

        const summary = document.createElement("summary");
        const pathEl = document.createElement("span");
        pathEl.className = "pj-file-path";
        const slash = file.path.lastIndexOf("/");
        if (slash >= 0) {
          const dir = document.createElement("b");
          dir.textContent = file.path.slice(0, slash + 1);
          pathEl.append(dir, document.createTextNode(file.path.slice(slash + 1)));
        } else {
          pathEl.textContent = file.path;
        }
        const meta = document.createElement("span");
        meta.className = "pj-file-meta";
        const lang = document.createElement("span");
        lang.className = "pj-file-lang";
        lang.textContent = file.lang;
        const lines = document.createElement("span");
        lines.textContent = file.lines + " 行";
        meta.append(lang, lines);
        summary.append(pathEl, meta);

        const pre = document.createElement("pre");
        const code = document.createElement("code");
        code.textContent = file.content;
        pre.append(code);
        details.append(summary, pre);
        list.append(details);
      });
    }
    result.textContent = "显示 " + filtered.length + " / " + files.length + " 个文件" + (activeGroup !== "all" ? " · " + activeGroup : "") + (q ? " · 搜索「" + keyword.trim() + "」" : "");
  }

  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      activeGroup = btn.dataset.fileGroup;
      filterButtons.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      renderFiles();
    });
  });

  if (search) {
    search.addEventListener("input", () => {
      keyword = search.value || "";
      renderFiles();
    });
  }

  fetch(shell.dataset.projectSrc, { cache: "no-cache" })
    .then(r => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(data => {
      files = (data.files || []).slice().sort((a, b) => {
        const ga = GROUP_ORDER.indexOf(a.group);
        const gb = GROUP_ORDER.indexOf(b.group);
        return (ga === gb ? 0 : ga - gb) || a.path.localeCompare(b.path);
      });
      renderFiles();
    })
    .catch(err => {
      result.textContent = "文件列表加载失败：" + err.message;
    });
})();
