(() => {
  "use strict";

  const KEY = "dabao-feed-state-v1";
  const feed = document.getElementById("feed");
  const slides = [...document.querySelectorAll(".slide")];
  const overlay = document.getElementById("overlay");
  const overlayContent = document.getElementById("overlay-content");
  const currentEl = document.getElementById("progress-current");
  const totalEl = document.getElementById("progress-total");
  const captionEl = document.getElementById("caption-text");
  const toastEl = document.getElementById("toast");
  const heartLayer = document.getElementById("heart-layer");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeIndex = 0;
  let overlayType = null;
  let toastTimer = 0;
  let wheelLock = false;
  let wheelQuietTimer = 0;
  let lastTap = 0;
  let lastTouchY = 0;
  let lastTouchX = 0;

  const defaults = { slide: 0, samples: { s2: 0, s3: 0, s4: 0 }, liked: [], saved: [], overlay: null };
  let state = loadState();

  function loadState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!parsed || typeof parsed !== "object") return JSON.parse(JSON.stringify(defaults));
      return {
        slide: clamp(Number(parsed.slide) || 0, 0, slides.length - 1),
        samples: { ...defaults.samples, ...(parsed.samples || {}) },
        liked: Array.isArray(parsed.liked) ? parsed.liked.filter(Number.isInteger) : [],
        saved: Array.isArray(parsed.saved) ? parsed.saved.filter(Number.isInteger) : [],
        overlay: parsed.overlay && typeof parsed.overlay === "object" ? parsed.overlay : null
      };
    } catch (_) { return JSON.parse(JSON.stringify(defaults)); }
  }

  function saveState() {
    try {
      state.slide = activeIndex;
      state.overlay = overlayType ? { type: overlayType, id: overlayType === "detail" ? overlay.dataset.detailId : null } : null;
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (_) { /* Storage can be unavailable in private browsing. */ }
  }

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function slideHash(index) { return "#s" + (index + 1); }
  function parseHash() {
    const hash = location.hash.slice(1);
    const slideMatch = hash.match(/^s(\d{1,2})$/);
    if (slideMatch) return { type: "slide", index: clamp(Number(slideMatch[1]) - 1, 0, slides.length - 1) };
    if (hash === "menu") return { type: "menu" };
    const detailMatch = hash.match(/^detail-(A0[1-4])$/);
    if (detailMatch) return { type: "detail", id: detailMatch[1] };
    return null;
  }

  function toast(message, duration = 2200) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), duration);
  }

  function setSlide(index, options = {}) {
    activeIndex = clamp(index, 0, slides.length - 1);
    const target = slides[activeIndex];
    if (!target) return;
    if (options.scroll !== false) target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    currentEl.textContent = String(activeIndex + 1).padStart(2, "0");
    captionEl.textContent = target.dataset.subtitle || target.dataset.title || "";
    updateActions();
    if (options.history !== false) history.replaceState({ ...(history.state || {}), slide: activeIndex }, "", slideHash(activeIndex));
    saveState();
  }

  function updateActions() {
    const like = document.querySelector("[data-like]");
    const save = document.querySelector("[data-save]");
    const liked = state.liked.includes(activeIndex);
    const saved = state.saved.includes(activeIndex);
    like.setAttribute("aria-pressed", String(liked));
    like.querySelector(".action-icon").textContent = liked ? "♥" : "♡";
    save.setAttribute("aria-pressed", String(saved));
    save.querySelector(".action-icon").textContent = saved ? "★" : "☆";
  }

  function setSample(slideId, index) {
    const deck = document.querySelector('[data-sample-deck="' + slideId + '"]');
    const controls = document.querySelector('[data-sample-controls="' + slideId + '"]');
    if (!deck || !controls) return;
    const panels = [...deck.querySelectorAll(".sample-panel")];
    const next = clamp(index, 0, panels.length - 1);
    panels.forEach((panel, i) => {
      panel.hidden = i !== next;
      panel.classList.toggle("is-active", i === next);
    });
    controls.querySelector("[data-sample-current]").textContent = String(next + 1);
    controls.querySelectorAll("[data-sample-to]").forEach((dot, i) => dot.classList.toggle("is-active", i === next));
    state.samples[slideId] = next;
    saveState();
  }

  function showOverlay(type, id = null, push = true) {
    overlayType = type;
    overlay.dataset.detailId = id || "";
    overlayContent.innerHTML = "";
    if (type === "menu") {
      const heading = document.createElement("div");
      heading.innerHTML = '<p class="eyebrow">快速定位</p><h2 id="overlay-title">全部画面</h2><p class="detail-intro">选择一屏，直接跳转到对应内容。</p>';
      const list = document.createElement("div");
      list.className = "menu-list";
      slides.forEach((slide, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "menu-item";
        button.setAttribute("aria-current", String(index === activeIndex));
        const number = document.createElement("b");
        number.textContent = String(index + 1).padStart(2, "0");
        const title = document.createElement("span");
        title.textContent = slide.dataset.title || ("第 " + (index + 1) + " 屏");
        const arrow = document.createElement("i");
        arrow.textContent = "↗";
        button.append(number, title, arrow);
        button.addEventListener("click", () => {
          closeOverlay(false);
          setSlide(index);
        });
        list.append(button);
      });
      const resumeLink = document.createElement("a");
      resumeLink.className = "menu-item menu-item-link";
      resumeLink.href = "resume/";
      const resumeTag = document.createElement("b");
      resumeTag.textContent = "CV";
      const resumeTitle = document.createElement("span");
      resumeTitle.textContent = "个人简历 · 独立页面";
      const resumeArrow = document.createElement("i");
      resumeArrow.textContent = "↗";
      resumeLink.append(resumeTag, resumeTitle, resumeArrow);
      list.append(resumeLink);
      const countdownLink = document.createElement("a");
      countdownLink.className = "menu-item menu-item-link";
      countdownLink.href = "countdown/";
      const countdownTag = document.createElement("b");
      countdownTag.textContent = "65";
      const countdownTitle = document.createElement("span");
      countdownTitle.textContent = "倒数日 · 时间档案";
      const countdownArrow = document.createElement("i");
      countdownArrow.textContent = "↗";
      countdownLink.append(countdownTag, countdownTitle, countdownArrow);
      list.append(countdownLink);
      const projectLink = document.createElement("a");
      projectLink.className = "menu-item menu-item-link";
      projectLink.href = "project/";
      const projectTag = document.createElement("b");
      projectTag.textContent = "L";
      const projectTitle = document.createElement("span");
      projectTitle.textContent = "项目档案 · LIFE OS";
      const projectArrow = document.createElement("i");
      projectArrow.textContent = "↗";
      projectLink.append(projectTag, projectTitle, projectArrow);
      list.append(projectLink);
      heading.append(list);
      overlayContent.append(heading);
    } else if (type === "detail" && id) {
      const template = document.getElementById("detail-" + id);
      if (!template) return;
      overlayContent.append(template.content.cloneNode(true));
    }
    overlay.hidden = false;
    document.body.classList.add("has-overlay");
    if (push) history.pushState({ ...(history.state || {}), overlay: type, detailId: id, slide: activeIndex }, "", type === "menu" ? "#menu" : "#detail-" + id);
    saveState();
    const close = overlay.querySelector(".overlay-close");
    if (close) close.focus({ preventScroll: true });
  }

  function closeOverlay(useHistory = true) {
    if (!overlayType) return;
    if (useHistory && history.state && history.state.overlay) {
      history.back();
      return;
    }
    overlayType = null;
    overlay.hidden = true;
    overlayContent.innerHTML = "";
    document.body.classList.remove("has-overlay");
    const hash = slideHash(activeIndex);
    history.replaceState({ slide: activeIndex }, "", hash);
    saveState();
  }

  function syncFromLocation() {
    const parsed = parseHash();
    if (parsed && parsed.type === "slide") {
      overlayType = null;
      overlay.hidden = true;
      overlayContent.innerHTML = "";
      document.body.classList.remove("has-overlay");
      setSlide(parsed.index, { history: false });
      saveState();
      return;
    }
    if (parsed && parsed.type === "menu") {
      showOverlay("menu", null, false);
      return;
    }
    if (parsed && parsed.type === "detail") {
      showOverlay("detail", parsed.id, false);
      return;
    }
    overlayType = null;
    overlay.hidden = true;
    document.body.classList.remove("has-overlay");
    setSlide(activeIndex, { history: false });
    history.replaceState({ slide: activeIndex }, "", slideHash(activeIndex));
    saveState();
  }

  function toggleSet(key) {
    const list = state[key];
    const found = list.includes(activeIndex);
    state[key] = found ? list.filter(value => value !== activeIndex) : [...list, activeIndex];
    updateActions();
    saveState();
    toast(key === "liked" ? (found ? "已取消赞" : "已点赞") : (found ? "已取消收藏" : "已收藏"));
  }

  function floatHeart(x, y) {
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = "♥";
    heart.style.left = x + "px";
    heart.style.top = y + "px";
    heartLayer.append(heart);
    setTimeout(() => heart.remove(), 1000);
  }

  async function shareCurrent() {
    const url = location.origin + location.pathname + slideHash(activeIndex);
    const title = slides[activeIndex].dataset.title || "个人工作档案";
    try {
      if (navigator.share) {
        await navigator.share({ title, text: slides[activeIndex].dataset.subtitle || title, url });
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        toast("已复制当前屏链接");
      } else {
        const field = document.createElement("textarea");
        field.value = url;
        document.body.append(field);
        field.select();
        document.execCommand("copy");
        field.remove();
        toast("已复制当前屏链接");
      }
    } catch (error) {
      if (error && error.name !== "AbortError") toast("分享失败，请稍后重试");
    }
  }

  function navigate(delta) {
    if (overlayType) return;
    setSlide(activeIndex + delta);
  }

  function handleWheel(event) {
    if (overlayType) return;
    event.preventDefault();
    clearTimeout(wheelQuietTimer);
    wheelQuietTimer = setTimeout(() => { wheelLock = false; }, 320);
    if (wheelLock || Math.abs(event.deltaY) < 8) return;
    wheelLock = true;
    navigate(event.deltaY > 0 ? 1 : -1);
  }

  feed.addEventListener("scroll", () => {
    if (feed._scrollFrame) return;
    feed._scrollFrame = requestAnimationFrame(() => {
      feed._scrollFrame = 0;
      if (overlayType) return;
      const next = clamp(Math.round(feed.scrollTop / Math.max(1, feed.clientHeight)), 0, slides.length - 1);
      if (next !== activeIndex) {
        activeIndex = next;
        currentEl.textContent = String(next + 1).padStart(2, "0");
        captionEl.textContent = slides[next].dataset.subtitle || slides[next].dataset.title || "";
        updateActions();
        history.replaceState({ slide: next }, "", slideHash(next));
        saveState();
      }
    });
  }, { passive: true });
  feed.addEventListener("wheel", handleWheel, { passive: false });

  document.addEventListener("keydown", event => {
    if (overlayType) {
      if (event.key === "Escape") { event.preventDefault(); closeOverlay(); }
      return;
    }
    if (["ArrowDown", "PageDown", " "].includes(event.key)) { event.preventDefault(); navigate(1); }
    else if (["ArrowUp", "PageUp"].includes(event.key)) { event.preventDefault(); navigate(-1); }
    else if (event.key === "Home") { event.preventDefault(); setSlide(0); }
    else if (event.key === "End") { event.preventDefault(); setSlide(slides.length - 1); }
    else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      const id = slides[activeIndex].id;
      if (["s2", "s3", "s4"].includes(id)) {
        event.preventDefault();
        const current = Number(state.samples[id] || 0);
        setSample(id, current + (event.key === "ArrowRight" ? 1 : -1));
      }
    }
  });

  document.addEventListener("click", event => {
    const openDetail = event.target.closest("[data-open-detail]");
    const openMenu = event.target.closest("[data-open-menu]");
    const close = event.target.closest("[data-close-overlay]");
    const like = event.target.closest("[data-like]");
    const save = event.target.closest("[data-save]");
    const share = event.target.closest("[data-share]");
    const nextSample = event.target.closest("[data-sample-next]");
    const prevSample = event.target.closest("[data-sample-prev]");
    const dot = event.target.closest("[data-sample-to]");
    const first = event.target.closest("[data-go-first]");
    if (openDetail) showOverlay("detail", openDetail.dataset.openDetail);
    else if (openMenu) showOverlay("menu");
    else if (close) closeOverlay();
    else if (like) toggleSet("liked");
    else if (save) toggleSet("saved");
    else if (share) shareCurrent();
    else if (nextSample || prevSample || dot) {
      const id = slides[activeIndex].id;
      if (!["s2", "s3", "s4"].includes(id)) return;
      const current = Number(state.samples[id] || 0);
      const target = dot ? Number(dot.dataset.sampleTo) : current + (nextSample ? 1 : -1);
      setSample(id, target);
    } else if (first) setSlide(0);
  });

  function doubleTapLike(x, y) {
    toggleSet("liked");
    floatHeart(x, y);
  }

  document.addEventListener("dblclick", event => {
    if (overlayType || event.target.closest("button, a, .overlay")) return;
    doubleTapLike(event.clientX, event.clientY);
  });

  document.addEventListener("pointerup", event => {
    if (event.pointerType !== "touch" || overlayType || event.target.closest("button, a, .overlay")) return;
    const now = Date.now();
    if (now - lastTap < 330) {
      doubleTapLike(event.clientX, event.clientY);
      lastTap = 0;
    } else lastTap = now;
  });

  document.addEventListener("touchstart", event => {
    if (event.touches.length === 1) {
      lastTouchY = event.touches[0].clientY;
      lastTouchX = event.touches[0].clientX;
    }
  }, { passive: true });
  document.addEventListener("touchend", event => {
    if (overlayType || event.changedTouches.length !== 1) return;
    const touch = event.changedTouches[0];
    const dy = lastTouchY - touch.clientY;
    const dx = touch.clientX - lastTouchX;
    const id = slides[activeIndex].id;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) && ["s2", "s3", "s4"].includes(id)) {
      setSample(id, Number(state.samples[id] || 0) + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });

  document.querySelectorAll("[data-sample-deck]").forEach(deck => {
    const id = deck.dataset.sampleDeck;
    setSample(id, Number(state.samples[id] || 0));
  });
  totalEl.textContent = String(slides.length).padStart(2, "0");

  const initialHash = parseHash();
  const hadSavedPosition = localStorage.getItem(KEY) !== null;
  if (initialHash && initialHash.type === "slide") {
    activeIndex = initialHash.index;
    setSlide(activeIndex, { scroll: false, history: false });
  } else if (initialHash && initialHash.type === "detail") {
    activeIndex = 4 + Number(initialHash.id.slice(-2)) - 1;
    setSlide(activeIndex, { scroll: false, history: false });
    showOverlay("detail", initialHash.id, false);
  } else if (initialHash && initialHash.type === "menu") {
    activeIndex = state.slide;
    setSlide(activeIndex, { scroll: false, history: false });
    showOverlay("menu", null, false);
  } else if (!initialHash && state.overlay && state.overlay.type) {
    activeIndex = state.slide;
    setSlide(activeIndex, { scroll: false, history: false });
    showOverlay(state.overlay.type, state.overlay.id || null, false);
  } else {
    activeIndex = state.slide;
    setSlide(activeIndex, { scroll: false, history: false });
    history.replaceState({ slide: activeIndex }, "", slideHash(activeIndex));
  }
  requestAnimationFrame(() => {
    feed.scrollTop = activeIndex * feed.clientHeight;
    currentEl.textContent = String(activeIndex + 1).padStart(2, "0");
    captionEl.textContent = slides[activeIndex].dataset.subtitle || "";
    updateActions();
    if (hadSavedPosition && (!initialHash || (initialHash.type === "slide" && initialHash.index === state.slide))) toast("已回到上次看到的位置 · " + String(activeIndex + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0"), 3000);
  });
  window.addEventListener("popstate", syncFromLocation);
  window.addEventListener("hashchange", syncFromLocation);
  window.addEventListener("resize", () => { feed.scrollTop = activeIndex * feed.clientHeight; });
})();
