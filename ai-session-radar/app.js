'use strict';
(() => {
  if (window.self !== window.top && location.hostname !== '127.0.0.1' && location.hostname !== 'localhost') {
    let crossOrigin = true;
    try { crossOrigin = window.top.location.origin !== window.location.origin; } catch { crossOrigin = true; }
    if (crossOrigin) {
      document.documentElement.style.display = 'none';
      try { window.top.location.replace(window.location.href); } catch {}
      return;
    }
  }
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  // Sync theme & floating text preference with giahuydevtrai.online
  const themeKey = 'giahuy.theme.v3';
  const floatKey = 'giahuy.floatPaused';
  const langKey = 'ai-session-radar.language';
  const readStore = (store, key) => { try { return store.getItem(key); } catch { return null; } };
  const writeStore = (store, key, val) => { try { store.setItem(key, val); } catch {} };

  let dark = readStore(sessionStorage, themeKey) !== 'light';
  let floatPaused = readStore(sessionStorage, floatKey) === 'true';

  function applyTheme() {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0a0e18' : '#f2f5fb');
    document.documentElement.dataset.floatPaused = String(floatPaused);
    $$('[data-toggle-theme]').forEach(btn => {
      const label = btn.querySelector('[data-theme-label]');
      if (label) {
        label.textContent = dark
          ? t('Switch to light theme', 'Chuyển giao diện sáng')
          : t('Switch to dark theme', 'Chuyển giao diện tối');
      }
    });
    $$('[data-toggle-float]').forEach(btn => {
      const label = btn.querySelector('[data-float-label]');
      if (label) {
        label.textContent = floatPaused
          ? t('Resume floating text', 'Chạy chữ nổi')
          : t('Pause floating text', 'Tạm dừng chữ nổi');
      }
    });
  }

  // Bilingual EN (default) / VI toggle
  const localized = $$('[data-vi]').map(el => ({
    el, en: el.textContent, vi: el.dataset.vi
  }));
  const localizedAttrs = ['aria-label', 'title', 'alt', 'placeholder', 'content'].flatMap(attr =>
    $$('[data-vi-' + attr + ']').map(el => ({
      el, attr, en: el.getAttribute(attr), vi: el.getAttribute('data-vi-' + attr)
    }))
  );

  function readLang() {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'vi' || q === 'en') return q;
    return readStore(localStorage, langKey) === 'vi' ? 'vi' : 'en';
  }
  let language = readLang();
  const t = (en, vi) => (language === 'vi' ? vi : en);

  function applyLanguage() {
    document.documentElement.lang = language;
    for (const item of localized) item.el.textContent = t(item.en, item.vi);
    for (const item of localizedAttrs) item.el.setAttribute(item.attr, t(item.en, item.vi));
    $$('[data-set-lang]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === language));
    });
    writeStore(localStorage, langKey, language);
    applyTheme();
    positionNavPill();
    if (searchDialog && searchDialog.open) renderResults();
  }

  $$('[data-set-lang]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.setLang;
      if (next === language) return;
      language = next;
      const url = new URL(location.href);
      url.searchParams.set('lang', language);
      history.replaceState(history.state, '', url);
      applyLanguage();
    });
  });

  // Popovers (Workspace & Mobile menu)
  const popovers = $$('.popover');
  const triggers = $$('[data-popover]');
  function closePopovers() {
    popovers.forEach(p => { p.hidden = true; });
    triggers.forEach(b => b.setAttribute('aria-expanded', 'false'));
  }
  triggers.forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const target = document.getElementById(btn.dataset.popover);
      if (!target) return;
      const willOpen = target.hidden;
      closePopovers();
      target.hidden = !willOpen;
      btn.setAttribute('aria-expanded', String(willOpen));
    });
  });
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest('.menu-anchor')) closePopovers();
  });
  $$('.popover a').forEach(a => a.addEventListener('click', closePopovers));

  $$('[data-toggle-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      dark = !dark;
      writeStore(sessionStorage, themeKey, dark ? 'dark' : 'light');
      applyTheme();
    });
  });
  $$('[data-toggle-float]').forEach(btn => {
    btn.addEventListener('click', () => {
      floatPaused = !floatPaused;
      writeStore(sessionStorage, floatKey, String(floatPaused));
      applyTheme();
    });
  });

  // Animated top nav sliding pills (exact giahuydevtrai.online Tabs feel)
  const nav = $('#mainNav');
  const navLinks = nav ? $$('#mainNav a') : [];
  const selPill = $('#selPill');
  const ghostPill = $('#ghostPill');

  function movePill(pill, link) {
    if (!pill || !link) return;
    pill.style.width = link.offsetWidth + 'px';
    pill.style.transform = `translateX(${link.offsetLeft}px)`;
  }
  function positionNavPill() {
    const active = nav?.querySelector('a[aria-current="location"]') || navLinks[0];
    if (active) movePill(selPill, active);
  }
  navLinks.forEach(link => {
    link.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      if (link.getAttribute('aria-current') === 'location') {
        ghostPill?.classList.remove('is-visible');
        return;
      }
      movePill(ghostPill, link);
      ghostPill?.classList.add('is-visible');
    });
    link.addEventListener('click', () => {
      navLinks.forEach(a => a.removeAttribute('aria-current'));
      link.setAttribute('aria-current', 'location');
      ghostPill?.classList.remove('is-visible');
      positionNavPill();
    });
  });
  nav?.addEventListener('pointerleave', () => ghostPill?.classList.remove('is-visible'));
  addEventListener('resize', positionNavPill);

  // Scroll-spy for section links
  const sections = navLinks
    .map(a => document.getElementById(a.getAttribute('href').slice(1)))
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const io = new IntersectionObserver(entries => {
      const visible = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (!visible.length) return;
      const id = visible[0].target.id;
      const match = navLinks.find(a => a.getAttribute('href') === '#' + id);
      if (match && match.getAttribute('aria-current') !== 'location') {
        navLinks.forEach(a => a.removeAttribute('aria-current'));
        match.setAttribute('aria-current', 'location');
        positionNavPill();
      }
    }, { rootMargin: '-22% 0px -58% 0px', threshold: [0.05, 0.25, 0.5] });
    sections.forEach(s => io.observe(s));
  }

  // Toast + clipboard copy
  const toastEl = $('#toast');
  const toastMsg = $('#toastMsg');
  let toastTimer;
  function showToast(text) {
    if (!toastEl || !toastMsg) return;
    clearTimeout(toastTimer);
    toastMsg.textContent = text;
    toastEl.classList.add('visible');
    toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 3000);
  }
  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t('Copied ' + label, 'Đã sao chép ' + label));
    } catch {
      showToast(t('Could not copy automatically.', 'Chưa thể sao chép tự động.'));
    }
  }
  $$('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => copyText(btn.dataset.copy, btn.dataset.copyLabel || 'value'));
  });
  $$('[data-share]').forEach(btn => {
    btn.addEventListener('click', () => copyText(location.href, t('page link', 'link trang')));
  });

  // Image zoom dialog
  const imgDialog = $('#imageDialog');
  $$('[data-zoom-preview]').forEach(el => {
    el.addEventListener('click', () => {
      if (!imgDialog) return;
      imgDialog.showModal();
      document.body.classList.add('modal-open');
    });
  });
  imgDialog?.addEventListener('close', () => document.body.classList.remove('modal-open'));
  imgDialog?.addEventListener('click', e => { if (e.target === imgDialog) imgDialog.close(); });
  $('#closeImageBtn')?.addEventListener('click', () => imgDialog?.close());

  // Search palette (Ctrl+K) matching giahuydevtrai.online
  const searchDialog = $('#searchDialog');
  const searchInput = $('#searchInput');
  const searchResults = $('#searchResults');
  let activeIdx = 0;
  let currentMatches = [];
  const normalize = v => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replaceAll('đ', 'd');

  function getSearchItems() {
    return [
      { title: 'AI Session Radar — Overview', desc: t('Hero, live preview & key metrics', 'Tổng quan, ảnh giao diện & chỉ số chính'), href: '#overview', type: t('Section', 'Mục'), kw: 'overview hero radar spotlight antigravity codex' },
      { title: t('Core Features (#01 – #06)', 'Tính năng chính (#01 – #06)'), desc: t('Alt+Space FTS5, Token Radar, Resume, Vault, Discord RPC', 'Alt+Space FTS5, Token Radar, Resume, Vault, Discord RPC'), href: '#features', type: t('Features', 'Tính năng'), kw: 'features search fts5 cache bloat quota resume handoff vault discord rich presence' },
      { title: t('Setup & Quick Start', 'Hướng dẫn cài đặt'), desc: t('Extract, Alt+Space, Account Vault & Discord IPC', 'Giải nén, Alt+Space, Account Vault & Discord IPC'), href: '#setup', type: t('Guide', 'Hướng dẫn'), kw: 'setup install guide huong dan vault doi acc' },
      { title: t('Download AI Session Radar (Windows x64)', 'Tải AI Session Radar (Windows x64)'), desc: t('Portable ZIP · Build Nov 30, 2026 · SHA-256 verified', 'ZIP Portable · Build 30/11/2026 · Kèm SHA-256'), href: '#download', type: t('Download', 'Bản tải'), kw: 'download zip exe tai xuong sha256 checksum' },
      { title: t('Frequently Asked Questions', 'Câu hỏi thường gặp'), desc: t('Account Vault, Zero-Waste Resume & Discord privacy', 'Account Vault, Zero-Waste Resume & bảo mật Discord'), href: '#faq', type: 'FAQ', kw: 'faq questions privacy security hoi dap' },
      { title: 'AI Session Radar on GitHub', desc: '25020616 / AISessionRadar', href: 'https://github.com/25020616/AISessionRadar', type: 'GitHub', kw: 'github repo source code csharp ma nguon', ext: true },
      { title: 'Gia Huy Portfolio', desc: 'giahuydevtrai.online · All projects (#01 – #06)', href: '/', type: t('Portfolio', 'Trang chủ'), kw: 'home portfolio projects ghsub aurawall codex antigravity healthy' },
      { title: 'GHSub Studio', desc: 'AI video localization, LaMa removal & voice cloning', href: 'https://ghsubstudio.giahuydevtrai.online/', type: t('Project', 'Dự án'), kw: 'ghsub studio subtitle video ai' },
      { title: 'AuraWall', desc: 'Ultra-light Direct3D 11 live wallpaper engine', href: 'https://aurawallpaper.giahuydevtrai.online/', type: t('Project', 'Dự án'), kw: 'aurawall wallpaper direct3d' },
      { title: 'Antigravity Presence', desc: 'Standalone Antigravity × Discord Rich Presence', href: '/antigravity-presence/', type: t('Project', 'Dự án'), kw: 'antigravity presence discord' },
      { title: 'Codex Presence', desc: 'Codex desktop × Discord Rich Presence', href: 'https://codexpresence.giahuydevtrai.online/', type: t('Project', 'Dự án'), kw: 'codex presence discord' },
      { title: 'HealthyCalculator', desc: 'Gram-based nutrition, TDEE & cloud sync', href: 'https://healthycalculator.giahuydevtrai.online/', type: t('Project', 'Dự án'), kw: 'healthy calculator nutrition' }
    ];
  }

  function selectResult(idx) {
    const links = $$('#searchResults a');
    if (!links.length) return;
    activeIdx = (idx + links.length) % links.length;
    links.forEach((a, i) => a.classList.toggle('is-selected', i === activeIdx));
    links[activeIdx].scrollIntoView({ block: 'nearest' });
  }

  function renderResults() {
    if (!searchResults || !searchInput) return;
    const terms = normalize(searchInput.value).trim().split(/\s+/).filter(Boolean);
    currentMatches = getSearchItems().filter(item =>
      terms.every(term => normalize(item.title + ' ' + item.desc + ' ' + item.kw).includes(term))
    );
    searchResults.replaceChildren();
    if (!currentMatches.length) {
      const p = document.createElement('p');
      p.className = 'no-results';
      p.textContent = t('No results. Try “download”, “vault”, “discord”, or “setup”.', 'Không tìm thấy. Thử “download”, “vault”, “discord” hoặc “setup”.');
      searchResults.appendChild(p);
      return;
    }
    currentMatches.forEach((item, i) => {
      const a = document.createElement('a');
      a.className = 'palette-result' + (i === 0 ? ' is-selected' : '');
      a.href = item.href;
      if (item.ext) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      a.innerHTML = `<span class="palette-icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12 18 6"/></svg></span><span><strong></strong><small></small></span><span class="palette-type"></span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>`;
      a.querySelector('strong').textContent = item.title;
      a.querySelector('small').textContent = item.desc;
      a.querySelector('.palette-type').textContent = item.type;
      a.addEventListener('pointerenter', () => selectResult(i));
      a.addEventListener('click', () => searchDialog.close());
      searchResults.appendChild(a);
    });
    activeIdx = 0;
  }

  function openSearch() {
    if (!searchDialog) return;
    closePopovers();
    searchInput.value = '';
    renderResults();
    searchDialog.showModal();
    document.body.classList.add('modal-open');
    searchInput.focus();
  }
  $$('[data-open-search]').forEach(btn => btn.addEventListener('click', openSearch));
  $('#closeSearchBtn')?.addEventListener('click', () => searchDialog?.close());
  searchDialog?.addEventListener('close', () => document.body.classList.remove('modal-open'));
  searchDialog?.addEventListener('click', e => { if (e.target === searchDialog) searchDialog.close(); });
  searchInput?.addEventListener('input', renderResults);
  searchInput?.addEventListener('keydown', e => {
    if (e.isComposing || !currentMatches.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      selectResult(activeIdx + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      searchResults.querySelectorAll('a')[activeIdx]?.click();
    }
  });

  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      if (document.querySelector('dialog[open]')) return;
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape') {
      closePopovers();
    }
  });

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  applyLanguage();
  requestAnimationFrame(positionNavPill);
})();
