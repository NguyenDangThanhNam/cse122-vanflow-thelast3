/**
 * VănFlow Shared UI Shell & Demo State Switcher (js/main.js)
 * - Auto-renders consistent Header/Navigation and Footer based on role & data-base-path
 * - Manages Dark/Light Sepia theme toggle
 * - Provides Toast notifications and Loading/Empty/Error state helpers
 * - Provides bottom-right Demo State Switcher for testing & video walkthroughs
 */
(function (global) {
  'use strict';

  const THEME_STORAGE_KEY = 'vanflow_theme';
  let currentPageState = 'normal'; // 'normal' | 'loading' | 'empty' | 'error'
  let originalContentHtml = null;

const NAV_BY_ROLE = {
    guest: [
      { label: 'Trang chủ', href: 'index.html' },
      { label: 'Kho tác phẩm', href: 'pages/visitor-preview.html' },
      { label: 'Đăng nhập', href: 'pages/login.html' }
    ],
    student: [
      { label: 'Tổng quan', href: 'pages/student-dashboard.html' },
      { label: 'Kho tác phẩm', href: 'pages/student-work-view.html' },
      { label: 'Lập dàn ý', href: 'pages/student-outline.html' },
      { label: 'Luyện viết', href: 'pages/student-writing.html' },
      { label: 'Trắc nghiệm', href: 'pages/student-quiz.html' },
      { label: 'Hồ sơ', href: 'pages/profile.html' }
    ],
    teacher: [
      { label: 'Thống kê lớp', href: 'pages/teacher-dashboard.html' },
      { label: 'Kho tác phẩm', href: 'pages/teacher-work-manage.html' },
      { label: 'Ngân hàng dàn ý', href: 'pages/teacher-outline-build.html' },
      { label: 'Giao bài', href: 'pages/teacher-assignment.html' },
      { label: 'Chấm bài', href: 'pages/teacher-grading.html' }
    ],
    admin: [
      { label: 'Trang chủ', href: 'index.html' },
      { label: 'Quản trị', href: 'pages/admin-dashboard.html' },
      { label: 'Kho tác phẩm', href: 'pages/visitor-preview.html' },
      { label: 'Thể loại', href: 'pages/admin-config.html' },
      { label: 'Người dùng', href: 'pages/admin-user-management.html' }
    ]
  };

  function getBasePath() {
    if (document.body && document.body.dataset && document.body.dataset.basePath) {
      return document.body.dataset.basePath.replace(/\/+$/, '');
    }
    return '.';
  }

  function resolveUrl(relativePath) {
    const base = getBasePath();
    const clean = String(relativePath || '').replace(/^\/+/, '');
    return base + '/' + clean;
  }

  function isCurrentRoute(relativePath) {
    const path = (global.location && global.location.pathname) || '';
    const file = relativePath.split('/').pop();
    if (relativePath === 'index.html') {
      return path === '/' || path.endsWith('/index.html') || (!path.includes('/pages/') && path.endsWith('/'));
    }
    return path.endsWith('/' + relativePath) || path.endsWith('/' + file);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ------------------------------------------------------------------------
     Theme Management (Light Warm Paper <-> Dark Sepia)
     ------------------------------------------------------------------------ */
  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function setTheme(theme) {
    const next = theme === 'dark' ? 'dark' : 'light';
    if (next === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    try {
      global.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch (_) {
      // Ignore storage failures
    }
    updateThemeToggleLabels();
    return next;
  }

  function initTheme() {
    let saved = 'light';
    try {
      saved = global.localStorage.getItem(THEME_STORAGE_KEY) || 'light';
    } catch (_) {
      saved = 'light';
    }
    setTheme(saved);
  }

  function toggleTheme() {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    setTheme(next);
    toast(next === 'dark' ? 'Đã bật chế độ Dark Sepia dịu mắt.' : 'Đã chuyển về chế độ Giấy ấm ban ngày.', 'info', 2200);
    return next;
  }

  function updateThemeToggleLabels() {
    const isDark = getTheme() === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(isDark));
      btn.innerHTML = isDark ? '☀ Sáng' : '☾ Tối';
      btn.title = isDark ? 'Chuyển sang giao diện Giấy ấm' : 'Chuyển sang giao diện Dark Sepia';
    });
  }

  /* ------------------------------------------------------------------------
     Toast Notifications
     ------------------------------------------------------------------------ */
  function ensureToastContainer() {
    let container = document.getElementById('vf-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'vf-toast-container';
      container.className = 'toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    return container;
  }

  function toast(message, type, duration) {
    const kind = type || 'info';
    const ms = typeof duration === 'number' ? duration : 3400;
    const container = ensureToastContainer();

    const el = document.createElement('div');
    el.className = 'toast toast-' + kind;
    el.setAttribute('role', 'status');

    const textSpan = document.createElement('span');
    textSpan.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast-close';
    closeBtn.setAttribute('aria-label', 'Đóng thông báo');
    closeBtn.innerHTML = '&times;';
    closeBtn.addEventListener('click', function () {
      el.remove();
    });

    el.appendChild(textSpan);
    el.appendChild(closeBtn);
    container.appendChild(el);

    if (ms > 0) {
      setTimeout(function () {
        if (el.parentNode) el.remove();
      }, ms);
    }
    return el;
  }

  /* ------------------------------------------------------------------------
     Header & Footer Rendering
     ------------------------------------------------------------------------ */
  function getInitials(name) {
    const parts = String(name || 'K').trim().split(/\s+/);
    return parts[parts.length - 1].charAt(0).toUpperCase();
  }

  function renderHeader() {
    const headerHost = document.getElementById('app-header') || document.querySelector('header.app-header');
    if (!headerHost) return;

    const auth = global.VanFlowAuth;
    const user = auth ? auth.getCurrentUser() : null;
    const role = auth ? auth.getCurrentRole() : 'guest';
    const roleLabel = auth ? auth.getRoleLabel(role) : 'Khách';
    const navItems = NAV_BY_ROLE[role] || NAV_BY_ROLE.guest;

    const navHtml = navItems.map(function (item) {
      const activeClass = isCurrentRoute(item.href) ? ' is-active' : '';
      return '<a class="nav-link' + activeClass + '" href="' + escapeHtml(resolveUrl(item.href)) + '">' +
        escapeHtml(item.label) + '</a>';
    }).join('');

    const userActionHtml = user
      ? '<div class="user-chip" title="' + escapeHtml(user.email || '') + '">' +
      '<span class="user-avatar">' + escapeHtml(getInitials(user.name)) + '</span>' +
      '<span class="user-chip-name">' + escapeHtml(user.name) + '</span>' +
      '<span class="badge badge-' + escapeHtml(role) + '">' + escapeHtml(roleLabel) + '</span>' +
      '</div>' +
      '<button type="button" class="btn btn-outline btn-sm" id="vf-logout-btn">Đăng xuất</button>'
      : '<span class="badge badge-guest">Khách</span>' +
      '<a class="btn btn-primary btn-sm" href="' + escapeHtml(resolveUrl('pages/login.html')) + '">Đăng nhập</a>';

    const hasSidebar = Boolean(document.querySelector('.app-sidebar'));
    const mobileMenuHtml = hasSidebar
      ? '<button type="button" class="btn btn-outline btn-icon mobile-menu-btn" id="vf-sidebar-toggle" aria-label="Mở menu bên">&#9776;</button>'
      : '';

    headerHost.className = 'app-header';
    headerHost.innerHTML =
      '<div class="header-inner">' +
      '<div style="display:flex;align-items:center;gap:0.65rem;">' +
      mobileMenuHtml +
      '<a class="brand-logo" href="' + escapeHtml(resolveUrl('index.html')) + '">' +
      '<span class="brand-mark">V</span>' +
      '<span>VănFlow<span class="brand-subtitle">Ngữ văn THPT • CSE122</span></span>' +
      '</a>' +
      '</div>' +
      '<nav class="header-nav" aria-label="Điều hướng chính">' + navHtml + '</nav>' +
      '<div class="header-actions">' +
      '<button type="button" class="btn btn-ghost btn-sm" data-theme-toggle></button>' +
      userActionHtml +
      '</div>' +
      '</div>';

    const themeBtn = headerHost.querySelector('[data-theme-toggle]');
    if (themeBtn) {
      themeBtn.addEventListener('click', toggleTheme);
    }
    updateThemeToggleLabels();

    const logoutBtn = document.getElementById('vf-logout-btn');
    if (logoutBtn && auth) {
      logoutBtn.addEventListener('click', function () {
        auth.logout();
        toast('Bạn đã đăng xuất khỏi hệ thống.', 'info');
        renderHeader();
        renderFooter();
        syncSwitcherState();
      });
    }

    const sidebarToggle = document.getElementById('vf-sidebar-toggle');
    if (sidebarToggle) {
      sidebarToggle.addEventListener('click', toggleMobileSidebar);
    }
  }

  function renderFooter() {
    const footerHost = document.getElementById('app-footer') || document.querySelector('footer.app-footer');
    if (!footerHost) return;

    const mode = global.VanFlowAPI ? global.VanFlowAPI.getMode() : 'local-storage';
    const modeLabel = mode === 'json-server' ? 'JSON Server (localhost:3000)' : 'LocalStorage (Offline Ready)';
    const role = global.VanFlowAuth ? global.VanFlowAuth.getRoleLabel() : 'Khách';

    footerHost.className = 'app-footer';
    footerHost.innerHTML =
      '<div class="container footer-inner">' +
      '<div><strong>VănFlow</strong> — Hệ thống hỗ trợ dạy và học Ngữ văn THPT (CSE122)</div>' +
      '<div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;">' +
      '<span class="badge badge-info">Chế độ dữ liệu: ' + escapeHtml(modeLabel) + '</span>' +
      '<span class="badge badge-empty">Vai trò: ' + escapeHtml(role) + '</span>' +
      '</div>' +
      '</div>';
  }

  function toggleMobileSidebar() {
    const sidebar = document.querySelector('.app-sidebar');
    if (!sidebar) return;
    let backdrop = document.querySelector('.sidebar-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'sidebar-backdrop';
      backdrop.addEventListener('click', toggleMobileSidebar);
      document.body.appendChild(backdrop);
    }
    sidebar.classList.toggle('is-open');
    backdrop.classList.toggle('is-open');
  }

  /* ------------------------------------------------------------------------
     Page State Switcher (Normal / Loading / Empty / Error)
     ------------------------------------------------------------------------ */
  function getStateContainer() {
    return document.querySelector('[data-state-container]') || document.querySelector('.app-main') || document.querySelector('main');
  }

  function buildStateMarkup(state, customMessage) {
    if (state === 'loading') {
      return (
        '<div class="state-panel state-loading" data-vf-state-overlay>' +
        '<div class="state-panel-icon"><div class="spinner" aria-hidden="true"></div></div>' +
        '<span class="badge badge-loading" style="margin-bottom:0.75rem;">Đang tải dữ liệu</span>' +
        '<h3>Đang nạp ngữ liệu VănFlow...</h3>' +
        '<p class="page-desc">' + escapeHtml(customMessage || 'Hệ thống đang đồng bộ dữ liệu tác phẩm và bài viết từ máy chủ.') + '</p>' +
        '<div style="width:100%;max-width:560px;margin-top:1.5rem;text-align:left;">' +
        '<div class="skeleton skeleton-title"></div>' +
        '<div class="skeleton skeleton-text"></div>' +
        '<div class="skeleton skeleton-text short"></div>' +
        '<div class="skeleton skeleton-card" style="margin-top:1rem;"></div>' +
        '</div>' +
        '</div>'
      );
    }

    if (state === 'empty') {
      return (
        '<div class="state-panel state-empty" data-vf-state-overlay>' +
        '<div class="state-panel-icon" aria-hidden="true">&#128214;</div>' +
        '<span class="badge badge-empty" style="margin-bottom:0.75rem;">Không có dữ liệu</span>' +
        '<h3>Chưa có dữ liệu hiển thị</h3>' +
        '<p class="page-desc">' + escapeHtml(customMessage || 'Hiện tại chưa có tác phẩm, dàn ý hoặc bài viết nào khớp với bộ lọc hiện tại.') + '</p>' +
        '<div style="margin-top:1.25rem;">' +
        '<button type="button" class="btn btn-outline btn-sm" data-vf-restore-normal>Khôi phục hiển thị</button>' +
        '</div>' +
        '</div>'
      );
    }

    return (
      '<div class="state-panel state-error" data-vf-state-overlay>' +
      '<div class="state-panel-icon" aria-hidden="true">&#9888;</div>' +
      '<span class="badge badge-error" style="margin-bottom:0.75rem;">Lỗi kết nối</span>' +
      '<h3>Không thể tải dữ liệu</h3>' +
      '<p class="page-desc">' + escapeHtml(customMessage || 'Đã xảy ra sự cố khi truy vấn dữ liệu. Vui lòng thử tải lại hoặc chuyển về chế độ dự phòng.') + '</p>' +
      '<div style="margin-top:1.25rem;display:flex;gap:0.5rem;">' +
      '<button type="button" class="btn btn-primary btn-sm" data-vf-restore-normal>Thử lại</button>' +
      '</div>' +
      '</div>'
    );
  }

  function setPageState(state, customMessage) {
    const nextState = ['normal', 'loading', 'empty', 'error'].indexOf(state) !== -1 ? state : 'normal';
    const container = getStateContainer();
    currentPageState = nextState;

    if (!container) {
      syncSwitcherState();
      return;
    }

    const existingOverlay = container.querySelector('[data-vf-state-overlay]');
    if (existingOverlay) {
      existingOverlay.remove();
    }

    if (nextState === 'normal') {
      if (originalContentHtml !== null) {
        Array.from(container.children).forEach(function (child) {
          if (child.dataset.vfPrevDisplay !== undefined) {
            child.style.display = child.dataset.vfPrevDisplay;
            delete child.dataset.vfPrevDisplay;
          }
        });
        originalContentHtml = null;
      }
      syncSwitcherState();
      return;
    }

    if (originalContentHtml === null) {
      originalContentHtml = true;
      Array.from(container.children).forEach(function (child) {
        child.dataset.vfPrevDisplay = child.style.display || '';
        child.style.display = 'none';
      });
    }

    const wrapper = document.createElement('div');
    wrapper.innerHTML = buildStateMarkup(nextState, customMessage);
    const overlayNode = wrapper.firstElementChild;
    const restoreBtn = overlayNode.querySelector('[data-vf-restore-normal]');
    if (restoreBtn) {
      restoreBtn.addEventListener('click', function () {
        setPageState('normal');
      });
    }
    container.appendChild(overlayNode);
    syncSwitcherState();
  }

  /* ------------------------------------------------------------------------
     Demo State Switcher (Floating Bottom-Right Toolbar)
     ------------------------------------------------------------------------ */
  function renderDemoSwitcher() {
    if (document.getElementById('vf-demo-switcher')) return;

    const root = document.createElement('aside');
    root.id = 'vf-demo-switcher';
    root.className = 'demo-switcher';
    root.setAttribute('aria-label', 'Demo State Switcher');

    root.innerHTML =
      '<div class="demo-switcher-panel">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.75rem;">' +
      '<strong>Demo State Switcher</strong>' +
      '<button type="button" class="toast-close" id="vf-switcher-close" aria-label="Thu gọn">&times;</button>' +
      '</div>' +
      '<div class="demo-switcher-section">' +
      '<div class="demo-switcher-title">Chuyển nhanh vai trò (1-Click)</div>' +
      '<div class="demo-pill-group">' +
      '<button type="button" class="demo-pill" data-demo-role="guest">Khách</button>' +
      '<button type="button" class="demo-pill" data-demo-role="student">Học sinh</button>' +
      '<button type="button" class="demo-pill" data-demo-role="teacher">Giáo viên</button>' +
      '<button type="button" class="demo-pill" data-demo-role="admin">Admin</button>' +
      '</div>' +
      '</div>' +
      '<div class="demo-switcher-section">' +
      '<div class="demo-switcher-title">Ép trạng thái giao diện</div>' +
      '<div class="demo-pill-group">' +
      '<button type="button" class="demo-pill" data-demo-state="normal">Normal</button>' +
      '<button type="button" class="demo-pill" data-demo-state="loading">Loading</button>' +
      '<button type="button" class="demo-pill" data-demo-state="empty">Empty</button>' +
      '<button type="button" class="demo-pill" data-demo-state="error">Error</button>' +
      '</div>' +
      '</div>' +
      '<div class="demo-switcher-section" style="display:flex;gap:0.4rem;flex-wrap:wrap;padding-top:0.4rem;border-top:1px solid var(--border-subtle);">' +
      '<button type="button" class="btn btn-outline btn-sm" id="vf-switcher-theme">Đổi Sáng/Tối</button>' +
      '<button type="button" class="btn btn-outline btn-sm" id="vf-switcher-reset">Reset dữ liệu</button>' +
      '</div>' +
      '</div>' +
      '<button type="button" class="demo-switcher-toggle" id="vf-switcher-toggle">' +
      '<span>&#9881; Demo Tools</span>' +
      '<span class="badge badge-empty" id="vf-switcher-badge">Khách</span>' +
      '</button>';

    document.body.appendChild(root);

    document.getElementById('vf-switcher-toggle').addEventListener('click', function () {
      root.classList.toggle('is-open');
    });
    document.getElementById('vf-switcher-close').addEventListener('click', function () {
      root.classList.remove('is-open');
    });
    document.getElementById('vf-switcher-theme').addEventListener('click', toggleTheme);
    document.getElementById('vf-switcher-reset').addEventListener('click', async function () {
      if (global.VanFlowAPI) {
        await global.VanFlowAPI.resetDemoData();
        toast('Đã khôi phục toàn bộ dữ liệu mẫu về trạng thái ban đầu.', 'success');
        global.dispatchEvent(new CustomEvent('vanflow:data-reset'));
      }
    });

    root.querySelectorAll('[data-demo-role]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        const role = btn.getAttribute('data-demo-role');
        if (!global.VanFlowAuth) return;
        try {
          const user = await global.VanFlowAuth.quickLogin(role);
          renderHeader();
          renderFooter();
          syncSwitcherState();
          toast(
            user
              ? 'Đã chuyển sang vai trò ' + global.VanFlowAuth.getRoleLabel(role) + ' (' + user.name + ').'
              : 'Đã chuyển về chế độ Khách.',
            'success'
          );
        } catch (err) {
          toast(err.message, 'error');
        }
        global.dispatchEvent(new CustomEvent('vanflow:role-switched', { detail: { role: role } }));
      });
    });

    root.querySelectorAll('[data-demo-state]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const state = btn.getAttribute('data-demo-state');
        setPageState(state);
        toast('Trạng thái giao diện: ' + state.toUpperCase(), 'info', 2000);
      });
    });

    syncSwitcherState();
  }

  function syncSwitcherState() {
    const role = global.VanFlowAuth ? global.VanFlowAuth.getCurrentRole() : 'guest';
    const roleLabel = global.VanFlowAuth ? global.VanFlowAuth.getRoleLabel(role) : 'Khách';

    const badge = document.getElementById('vf-switcher-badge');
    if (badge) {
      badge.textContent = roleLabel;
    }

    document.querySelectorAll('[data-demo-role]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-demo-role') === role);
    });

    document.querySelectorAll('[data-demo-state]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-demo-state') === currentPageState);
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  async function initAppShell() {
    initTheme();
    if (global.VanFlowAPI && typeof global.VanFlowAPI.detectServer === 'function') {
      await global.VanFlowAPI.detectServer();
    }
    renderHeader();
    renderFooter();
    renderDemoSwitcher();
  }

  global.addEventListener('vanflow:auth-changed', function () {
    renderHeader();
    renderFooter();
    syncSwitcherState();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAppShell);
  } else {
    initAppShell();
  }

  global.VanFlowUI = {
    initTheme: initTheme,
    getTheme: getTheme,
    setTheme: setTheme,
    toggleTheme: toggleTheme,
    toast: toast,
    renderHeader: renderHeader,
    renderFooter: renderFooter,
    setPageState: setPageState,
    escapeHtml: escapeHtml
  };
})(window);
