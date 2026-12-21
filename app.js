(function () {
  'use strict';

  var KEY = 'dabao:feed:v2';
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function defaultState() {
    return { slide: 0, quotes: {}, likes: {}, saves: {}, overlay: null };
  }
  var hadSaved = false;
  function loadState() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaultState();
      hadSaved = true;
      return Object.assign(defaultState(), parsed);
    } catch (e) {
      return defaultState();
    }
  }

  var state = loadState();
  var feed = null;
  var slides = [];
  var total = 0;
  var current = 0;
  var sheetOpen = false;
  var overlayState = null;
  var navigating = false;
  var navTimer = null;
  var scrollTimer = null;
  var wheelArmed = true;
  var wheelAccum = 0;
  var wheelLast = 0;
  var wheelEndTimer = null;
  var lastFocus = null;
  var pendingAfterClose = null;
  var toastTimer = null;
  var memTimer = null;
  var deckSetters = {};
  var lastTouchTime = 0;
  var lastTouchX = 0;
  var lastTouchY = 0;
  var touchStartX = 0;
  var touchStartY = 0;
  var touchStartT = 0;
  var touchLikeTime = 0;
  var resizeTimer = null;

  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1900);
  }

  function flashMemory() {
    var el = document.getElementById('memStatus');
    if (!el) return;
    el.classList.add('flash');
    clearTimeout(memTimer);
    memTimer = setTimeout(function () { el.classList.remove('flash'); }, 700);
  }

  function persist(flash) {
    state.slide = current;
    state.overlay = overlayState;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
    if (flash) flashMemory();
  }

  function overlayHash(o) {
    if (!o) return '#s' + (current + 1);
    return o.type === 'menu' ? '#menu' : '#detail-' + o.id;
  }

  function syncUrl() {
    if (overlayState) {
      history.replaceState({ slide: current, overlay: overlayState, pushed: false }, '', overlayHash(overlayState));
    } else {
      history.replaceState({ slide: current, overlay: null, pushed: false }, '', '#s' + (current + 1));
    }
  }

  function updateRail() {
    var id = slides[current] ? slides[current].dataset.id : '';
    var liked = !!state.likes[id];
    var saved = !!state.saves[id];
    var likeBtn = document.getElementById('likeBtn');
    var saveBtn = document.getElementById('saveBtn');
    if (likeBtn) {
      likeBtn.classList.toggle('active', liked);
      likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
      var ls = likeBtn.querySelector('span');
      if (ls) ls.textContent = liked ? '已赞' : '赞';
    }
    if (saveBtn) {
      saveBtn.classList.toggle('active', saved);
      saveBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      var ss = saveBtn.querySelector('span');
      if (ss) ss.textContent = saved ? '已存' : '收藏';
    }
  }

  function applyActive(i) {
    i = clamp(i, 0, total - 1);
    slides.forEach(function (s, idx) {
      var on = idx === i;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
      try { s.inert = !on; } catch (e) { /* older browsers */ }
    });
    var counter = document.getElementById('counter');
    if (counter) counter.textContent = pad(i + 1) + ' / ' + pad(total);
    var fill = document.getElementById('progressFill');
    if (fill) fill.style.width = ((i + 1) / total * 100) + '%';
    updateRail();
  }

  function goTo(target, opts) {
    opts = opts || {};
    if (!total) return false;
    if (target < 0) {
      if (!opts.silent) showToast('已经是第一屏');
      return false;
    }
    if (target >= total) {
      if (!opts.silent) showToast('已经到底了 · 查看完整报告');
      return false;
    }
    var next = clamp(target, 0, total - 1);
    if (next === current && !opts.force) {
      if (!opts.silent) showToast('已经是这一屏');
      return true;
    }
    current = next;
    navigating = true;
    applyActive(current);
    feed.scrollTo({ top: slides[current].offsetTop, left: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    clearTimeout(navTimer);
    navTimer = setTimeout(function () {
      navigating = false;
      if (!sheetOpen) {
        var h = slides[0].getBoundingClientRect().height || feed.clientHeight;
        var idx = clamp(Math.round(feed.scrollTop / h), 0, total - 1);
        if (idx !== current) {
          current = idx;
          applyActive(current);
          persist(true);
          syncUrl();
        }
      }
    }, reduceMotion ? 90 : 640);
    persist(true);
    if (!sheetOpen) syncUrl();
    return true;
  }

  /* ---------- quote decks ---------- */
  function initDecks() {
    deckSetters = {};
    $$('.quote-deck', feed).forEach(function (deck) {
      var key = deck.dataset.deck;
      var slide = deck.closest('.slide');
      var slideIdx = slides.indexOf(slide);
      var cards = $$('.quote-card', deck);
      var dots = $$('.q-dot', slide);
      var curEl = $('.q-cur', slide);
      if (!cards.length) return;
      var qi = clamp(parseInt(state.quotes[key], 10) || 0, 0, cards.length - 1);

      function setQi(n, save) {
        qi = ((n % cards.length) + cards.length) % cards.length;
        cards.forEach(function (c, i) { c.classList.toggle('active', i === qi); });
        dots.forEach(function (d, i) {
          d.classList.toggle('active', i === qi);
          d.setAttribute('aria-selected', i === qi ? 'true' : 'false');
        });
        if (curEl) curEl.textContent = String(qi + 1);
        state.quotes[key] = qi;
        if (save) persist(true);
      }

      setQi(qi, false);
      deckSetters[slideIdx] = {
        prev: function () { setQi(qi - 1, true); },
        next: function () { setQi(qi + 1, true); }
      };

      $$('[data-q-prev]', slide).forEach(function (b) {
        b.addEventListener('click', function () { setQi(qi - 1, true); });
      });
      $$('[data-q-next]', slide).forEach(function (b) {
        b.addEventListener('click', function () { setQi(qi + 1, true); });
      });
      dots.forEach(function (d, i) {
        d.addEventListener('click', function () { setQi(i, true); });
      });

      var sx = 0, sy = 0, st = 0;
      deck.addEventListener('touchstart', function (e) {
        var t = e.changedTouches[0];
        sx = t.clientX; sy = t.clientY; st = Date.now();
      }, { passive: true });
      deck.addEventListener('touchend', function (e) {
        var t = e.changedTouches[0];
        var dx = t.clientX - sx;
        var dy = t.clientY - sy;
        if (Date.now() - st < 700 && Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          setQi(qi + (dx < 0 ? 1 : -1), true);
        }
      }, { passive: true });
    });
  }

  /* ---------- overlay (secondary sheet) ---------- */
  function fillOverlay(type, id) {
    var kicker = document.getElementById('sheetKicker');
    var title = document.getElementById('sheetTitle');
    var body = document.getElementById('sheetBody');
    if (!kicker || !title || !body) return false;

    if (type === 'menu') {
      kicker.textContent = 'INDEX / ' + pad(total) + ' SCENES';
      title.textContent = '内容目录';
      var items = slides.map(function (s, i) {
        return '<button class="menu-item' + (i === current ? ' current' : '') + '" type="button" data-goto="' + i + '">' +
          '<span class="menu-num">' + pad(i + 1) + '</span>' +
          '<span class="menu-text"><b>' + esc(s.dataset.title || '') + '</b><small>' + esc(s.dataset.kicker || '') + '</small></span>' +
          '<span class="menu-arrow" aria-hidden="true">→</span></button>';
      }).join('');
      var likeCount = Object.keys(state.likes).filter(function (k) { return state.likes[k]; }).length;
      var saveCount = Object.keys(state.saves).filter(function (k) { return state.saves[k]; }).length;
      body.innerHTML = '<div class="menu-list">' + items + '</div>' +
        '<div class="menu-stats">本机记忆：已赞 ' + likeCount + ' 屏 · 已收藏 ' + saveCount + ' 屏 · 当前第 ' + (current + 1) + ' / ' + total + ' 屏</div>';
      body.scrollTop = 0;
      return true;
    }

    if (type === 'work') {
      var tpl = document.getElementById('detail-' + id);
      if (!tpl) return false;
      kicker.textContent = tpl.dataset.kicker || '能力详情';
      title.textContent = tpl.dataset.title || '能力详情';
      body.innerHTML = tpl.innerHTML;
      body.scrollTop = 0;
      return true;
    }
    return false;
  }

  function openOverlay(type, id, opts) {
    opts = opts || {};
    if (!fillOverlay(type, id)) return;
    var sheet = document.getElementById('sheet');
    var backdrop = document.getElementById('sheetBackdrop');
    if (!sheet || !backdrop) return;
    overlayState = type === 'menu' ? { type: 'menu' } : { type: 'work', id: id };
    sheetOpen = true;
    lastFocus = (document.activeElement && document.activeElement.focus) ? document.activeElement : null;
    document.body.classList.add('sheet-open');
    sheet.classList.add('open');
    backdrop.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
    try { feed.inert = true; } catch (e) { /* noop */ }
    var rail = document.getElementById('rail');
    var topbar = document.getElementById('topbar');
    if (rail) { try { rail.inert = true; } catch (e) {} }
    if (topbar) { try { topbar.inert = true; } catch (e) {} }
    if (opts.push !== false) {
      history.pushState({ slide: current, overlay: overlayState, pushed: true }, '', overlayHash(overlayState));
    }
    persist(false);
    setTimeout(function () {
      var closeBtn = document.getElementById('sheetClose');
      if (closeBtn) { try { closeBtn.focus({ preventScroll: true }); } catch (e) { closeBtn.focus(); } }
    }, opts.push === false ? 90 : 40);
  }

  function closeOverlayVisual() {
    var sheet = document.getElementById('sheet');
    var backdrop = document.getElementById('sheetBackdrop');
    if (sheet) {
      sheet.classList.remove('open');
      sheet.setAttribute('aria-hidden', 'true');
    }
    if (backdrop) backdrop.classList.remove('open');
    sheetOpen = false;
    overlayState = null;
    state.overlay = null;
    document.body.classList.remove('sheet-open');
    try { feed.inert = false; } catch (e) {}
    var rail = document.getElementById('rail');
    var topbar = document.getElementById('topbar');
    if (rail) { try { rail.inert = false; } catch (e) {} }
    if (topbar) { try { topbar.inert = false; } catch (e) {} }
    persist(false);
    if (lastFocus && lastFocus.focus) {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) { lastFocus.focus(); }
    }
  }

  function dismissOverlay(callback) {
    if (!sheetOpen) {
      if (callback) callback();
      return;
    }
    var hasPushedEntry = !!(history.state && history.state.overlay && history.state.pushed);
    if (hasPushedEntry) {
      pendingAfterClose = typeof callback === 'function' ? callback : null;
      history.back();
    } else {
      closeOverlayVisual();
      syncUrl();
      if (callback) callback();
    }
  }

  /* ---------- like / save / share ---------- */
  function heartBurst(x, y) {
    var el = document.createElement('div');
    el.className = 'heart-burst';
    el.textContent = '♥';
    el.style.left = (x || window.innerWidth / 2) + 'px';
    el.style.top = (y || window.innerHeight / 2) + 'px';
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 960);
  }

  function doubleLike(x, y) {
    var id = slides[current].dataset.id;
    if (!state.likes[id]) {
      state.likes[id] = true;
      updateRail();
      persist(true);
      showToast('已点赞');
    }
    heartBurst(x, y);
  }

  function toggleLike(evt) {
    var id = slides[current].dataset.id;
    state.likes[id] = !state.likes[id];
    updateRail();
    persist(true);
    if (state.likes[id]) {
      showToast('已点赞');
      if (evt && typeof evt.clientX === 'number') heartBurst(evt.clientX, evt.clientY);
    } else {
      showToast('已取消点赞');
    }
  }

  function toggleSave() {
    var id = slides[current].dataset.id;
    state.saves[id] = !state.saves[id];
    updateRail();
    persist(true);
    showToast(state.saves[id] ? '已收藏 · 下次打开仍保留' : '已取消收藏');
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) { /* noop */ }
  }

  function currentShareUrl() {
    return location.origin + location.pathname + '#s' + (current + 1);
  }

  function shareCurrent() {
    var url = currentShareUrl();
    var payload = { title: document.title, text: '日常对话档案 · 个人工作档案', url: url };
    var isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    if (isMobile && navigator.share) {
      navigator.share(payload).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        copyShare(url);
      });
      return;
    }
    copyShare(url);
  }

  function copyShare(url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        showToast('链接已复制 · 打开会回到这一屏');
      }).catch(function () {
        fallbackCopy(url);
        showToast('链接已复制 · 打开会回到这一屏');
      });
    } else {
      fallbackCopy(url);
      showToast('链接已复制 · 打开会回到这一屏');
    }
  }

  /* ---------- global listeners ---------- */
  function bindEvents() {
    var feedEl = feed;

    feedEl.addEventListener('wheel', function (e) {
      if (sheetOpen) return;
      var d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(d) < 2) return;
      e.preventDefault();
      var now = Date.now();
      if (now - wheelLast > 160) {
        wheelArmed = true;
        wheelAccum = 0;
      }
      wheelLast = now;
      clearTimeout(wheelEndTimer);
      wheelEndTimer = setTimeout(function () {
        wheelArmed = true;
        wheelAccum = 0;
      }, 170);
      if (!wheelArmed) return;
      wheelAccum += d;
      if (Math.abs(wheelAccum) >= 42) {
        var dir = wheelAccum > 0 ? 1 : -1;
        wheelAccum = 0;
        wheelArmed = false;
        goTo(current + dir);
      }
    }, { passive: false });

    feedEl.addEventListener('scroll', function () {
      if (!window.__feedInit || sheetOpen || navigating) return;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () {
        if (sheetOpen || navigating) return;
        var h = slides[0].getBoundingClientRect().height || feedEl.clientHeight;
        var idx = clamp(Math.round(feedEl.scrollTop / h), 0, total - 1);
        if (idx !== current) {
          current = idx;
          applyActive(current);
          persist(true);
          syncUrl();
        }
      }, 90);
    }, { passive: true });

    feedEl.addEventListener('dblclick', function (e) {
      if (sheetOpen) return;
      if (Date.now() - touchLikeTime < 700) return;
      if (e.target.closest && e.target.closest('button,a,.q-btn,.q-dot,.detail-btn')) return;
      doubleLike(e.clientX, e.clientY);
    });

    feedEl.addEventListener('touchstart', function (e) {
      var t = e.changedTouches[0];
      touchStartX = t.clientX;
      touchStartY = t.clientY;
      touchStartT = Date.now();
    }, { passive: true });

    feedEl.addEventListener('touchend', function (e) {
      if (sheetOpen) return;
      var t = e.changedTouches[0];
      var dist = Math.hypot(t.clientX - touchStartX, t.clientY - touchStartY);
      if (Date.now() - touchStartT > 300 || dist > 18) return;
      if (e.target.closest && e.target.closest('button,a,.q-btn,.q-dot,.detail-btn')) return;
      var now = Date.now();
      if (now - lastTouchTime < 330 && Math.hypot(t.clientX - lastTouchX, t.clientY - lastTouchY) < 45) {
        lastTouchTime = 0;
        touchLikeTime = now;
        doubleLike(t.clientX, t.clientY);
      } else {
        lastTouchTime = now;
        lastTouchX = t.clientX;
        lastTouchY = t.clientY;
      }
    }, { passive: true });

    document.addEventListener('keydown', function (e) {
      if (!window.__feedInit) return;
      if (sheetOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          dismissOverlay();
        } else if (e.key === 'Tab') {
          var sheet = document.getElementById('sheet');
          if (!sheet) return;
          var focusables = $$('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])', sheet).filter(function (el) {
            return !el.disabled && el.offsetParent !== null;
          });
          if (!focusables.length) return;
          var first = focusables[0];
          var last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
        return;
      }
      var t = e.target;
      if (t && t.closest && t.closest('input,textarea,select')) return;
      var onControl = !!(t && t.closest && t.closest('button,a'));
      var key = e.key;
      if ((key === 'ArrowDown' || key === 'PageDown') || (key === ' ' && !onControl && !e.shiftKey)) {
        e.preventDefault();
        goTo(current + 1);
      } else if ((key === 'ArrowUp' || key === 'PageUp') || (key === ' ' && !onControl && e.shiftKey)) {
        e.preventDefault();
        goTo(current - 1);
      } else if (key === 'Home') {
        e.preventDefault();
        goTo(0);
      } else if (key === 'End') {
        e.preventDefault();
        goTo(total - 1);
      } else if (key === 'ArrowLeft') {
        if (deckSetters[current]) { e.preventDefault(); deckSetters[current].prev(); }
      } else if (key === 'ArrowRight') {
        if (deckSetters[current]) { e.preventDefault(); deckSetters[current].next(); }
      }
    });

    document.addEventListener('click', function (e) {
      var openMenu = e.target.closest && e.target.closest('[data-open-menu]');
      if (openMenu) {
        e.preventDefault();
        openOverlay('menu', null, { push: true });
        return;
      }
      var workBtn = e.target.closest && e.target.closest('[data-work]');
      if (workBtn) {
        e.preventDefault();
        openOverlay('work', workBtn.dataset.work, { push: true });
        return;
      }
      var gotoBtn = e.target.closest && e.target.closest('[data-goto]');
      if (gotoBtn && sheetOpen) {
        var idx = parseInt(gotoBtn.dataset.goto, 10);
        if (!isNaN(idx)) {
          dismissOverlay(function () { goTo(idx, { force: true, silent: true }); });
        }
      }
    });

    var closeBtn = document.getElementById('sheetClose');
    var backBtn = document.getElementById('sheetBack');
    var backdrop = document.getElementById('sheetBackdrop');
    if (closeBtn) closeBtn.addEventListener('click', function () { dismissOverlay(); });
    if (backBtn) backBtn.addEventListener('click', function () { dismissOverlay(); });
    if (backdrop) backdrop.addEventListener('click', function () { dismissOverlay(); });

    var likeBtn = document.getElementById('likeBtn');
    var saveBtn = document.getElementById('saveBtn');
    var shareBtn = document.getElementById('shareBtn');
    var shareBtn2 = document.getElementById('shareBtn2');
    var startBtn = document.getElementById('startBtn');
    var topBtn = document.getElementById('topBtn');
    var menuBtn2 = document.getElementById('menuBtn2');
    if (likeBtn) likeBtn.addEventListener('click', toggleLike);
    if (saveBtn) saveBtn.addEventListener('click', toggleSave);
    if (shareBtn) shareBtn.addEventListener('click', shareCurrent);
    if (shareBtn2) shareBtn2.addEventListener('click', shareCurrent);
    if (startBtn) startBtn.addEventListener('click', function () { goTo(current + 1); });
    if (topBtn) topBtn.addEventListener('click', function () { goTo(0); });
    if (menuBtn2) menuBtn2.addEventListener('click', function () { openOverlay('menu', null, { push: true }); });

    window.addEventListener('popstate', function (e) {
      if (!window.__feedInit) return;
      var st = e.state || {};
      if (st.overlay && st.overlay.type) {
        if (!sheetOpen || !overlayState || overlayState.type !== st.overlay.type || overlayState.id !== st.overlay.id) {
          openOverlay(st.overlay.type, st.overlay.id, { push: false });
        }
      } else {
        if (sheetOpen) closeOverlayVisual();
        if (pendingAfterClose) {
          var fn = pendingAfterClose;
          pendingAfterClose = null;
          setTimeout(fn, 0);
          return;
        }
        if (typeof st.slide === 'number' && st.slide !== current) {
          goTo(st.slide, { silent: true });
        } else {
          syncUrl();
        }
      }
    });

    window.addEventListener('resize', function () {
      if (!window.__feedInit) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        feedEl.style.scrollBehavior = 'auto';
        if (slides[current]) feedEl.scrollTop = slides[current].offsetTop;
        requestAnimationFrame(function () { feedEl.style.scrollBehavior = ''; });
      }, 120);
    });
  }

  function init() {
    if (window.__feedInit) return;
    feed = document.getElementById('feed');
    if (!feed) return;
    window.__feedInit = true;
    slides = $$('.slide', feed);
    total = slides.length;
    if (!total) return;

    initDecks();

    var hash = location.hash || '';
    var sm = hash.match(/^#s(\d+)$/);
    var initSlide = clamp(parseInt(state.slide, 10) || 0, 0, total - 1);
    if (sm) initSlide = clamp(parseInt(sm[1], 10) - 1, 0, total - 1);

    var hashOverlay = null;
    if (hash === '#menu') {
      hashOverlay = { type: 'menu' };
    } else {
      var hm = hash.match(/^#detail-([A-Za-z0-9]+)$/);
      if (hm) hashOverlay = { type: 'work', id: hm[1] };
    }

    var initOverlay = null;
    if (hashOverlay) initOverlay = hashOverlay;
    else if (history.state && history.state.overlay) initOverlay = history.state.overlay;
    else if (sm) initOverlay = null;
    else if (state.overlay && state.overlay.type) initOverlay = state.overlay;

    current = initSlide;
    feed.style.scrollBehavior = 'auto';
    feed.scrollTop = slides[current].offsetTop;
    applyActive(current);

    history.replaceState({ slide: current, overlay: initOverlay || null, pushed: false }, '', initOverlay ? overlayHash(initOverlay) : '#s' + (current + 1));

    if (initOverlay) {
      overlayState = null;
      openOverlay(initOverlay.type, initOverlay.id, { push: false });
    } else {
      overlayState = null;
      persist(false);
    }

    bindEvents();

    requestAnimationFrame(function () {
      feed.style.scrollBehavior = 'auto';
      feed.scrollTop = slides[current].offsetTop;
      requestAnimationFrame(function () {
        feed.style.scrollBehavior = '';
        feed.classList.add('ready');
        setTimeout(function () {
          if (sheetOpen) return;
          if (hadSaved && current > 0) {
            showToast('已回到上次看到的位置 · ' + pad(current + 1) + ' / ' + pad(total));
          }
        }, 380);
      });
    });

    feed.dispatchEvent(new CustomEvent('feed:ready'));
  }

  // Wait for Rust/WebAssembly to render the feed.
  var tries = 0;
  function waitForFeed() {
    if (document.getElementById('feed')) {
      init();
    } else if (tries++ < 240) {
      setTimeout(waitForFeed, 50);
    }
  }
  window.addEventListener('portfolio:rendered', waitForFeed);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', waitForFeed);
  } else {
    waitForFeed();
  }
})();
