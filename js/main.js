/**
 * VănFlow Shared UI Shell, Left Sidebar Architecture, Role-Strict Notifications & Literature AI (js/main.js)
 */
(function (global) {
  'use strict';

  const THEME_STORAGE_KEY = 'vanflow_theme';
  const SIDEBAR_COLLAPSED_KEY = 'vanflow_sidebar_collapsed';
  const READ_NOTIFS_STORAGE_KEY = 'vanflow_read_notifications';
  const NOTIF_PREFS_STORAGE_KEY = 'vanflow_notif_prefs';
  let currentPageState = 'normal';
  let originalContentHtml = null;

  function iconSvg(name, cls) {
    if (global.VanFlowIcons && typeof global.VanFlowIcons.renderIcon === 'function') {
      return global.VanFlowIcons.renderIcon(name, cls);
    }
    return '';
  }

  function wordmarkHtml() {
    if (global.VanFlowIcons && typeof global.VanFlowIcons.renderWordmark === 'function') {
      return global.VanFlowIcons.renderWordmark();
    }
    return '<span class="vf-wordmark"><span class="vf-wordmark-van">Văn</span><span class="vf-wordmark-flow">Flow</span></span>';
  }

  function logoMarkSvg(size) {
    if (global.VanFlowIcons && typeof global.VanFlowIcons.renderLogoMark === 'function') {
      return global.VanFlowIcons.renderLogoMark(size || 30);
    }
    return '<img src="' + escapeHtml(resolveUrl('assets/logo.svg?v=2.3.0')) + '" width="' + (size || 30) + '" height="' + (size || 30) + '" alt="VănFlow" class="vf-logo-svg" />';
  }

  const SIDEBAR_GROUPS_BY_ROLE = {
    student: [
      {
        heading: 'Học tập & Rèn luyện',
        items: [
          { icon: 'home', label: 'Trang chủ', href: 'index.html' },
          { icon: 'dashboard', label: 'Tổng quan học tập', href: 'pages/student-dashboard.html' },
          { icon: 'school', label: 'Lớp học', href: 'pages/student-classes.html' },
          { icon: 'bookOpen', label: 'Học tác phẩm', href: 'pages/student-work-view.html' },
          { icon: 'pen', label: 'Lập dàn ý 3 phần', href: 'pages/student-outline.html' },
          { icon: 'fileText', label: 'Luyện viết & Nộp bài', href: 'pages/student-writing.html', badgeKey: 'openTasks' },
          { icon: 'timer', label: 'Kiểm tra Giữa & Cuối kì', href: 'pages/student-exam.html', badgeKey: 'openExams' },
          { icon: 'checkCircle', label: 'Luyện tập trắc nghiệm', href: 'pages/student-quiz.html' },
          { icon: 'chart', label: 'Tiến trình học tập', href: 'pages/student-progress.html' }
        ]
      },
      {
        heading: 'Công cụ & Cá nhân',
        items: [
          { icon: 'bell', label: 'Thông báo', href: 'pages/notifications.html', badgeKey: 'unreadNotifs' },
          { icon: 'user', label: 'Hồ sơ cá nhân', href: 'pages/profile.html' },
          { icon: 'settings', label: 'Cài đặt hiển thị', href: 'pages/settings.html' }
        ]
      }
    ],
    teacher: [
      {
        heading: 'Giảng dạy & Quản lý lớp',
        items: [
          { icon: 'home', label: 'Trang chủ', href: 'index.html' },
          { icon: 'chart', label: 'Tiến trình lớp học', href: 'pages/teacher-dashboard.html' },
          { icon: 'school', label: 'Lớp học', href: 'pages/teacher-classes.html' },
          { icon: 'books', label: 'Tác phẩm & Cảnh tương tác', href: 'pages/teacher-work-manage.html' },
          { icon: 'clipboard', label: 'Khung dàn ý mẫu', href: 'pages/teacher-outline-build.html' },
          { icon: 'upload', label: 'Giao bài & Kiểm tra định kì', href: 'pages/teacher-assignment.html' },
          { icon: 'pen', label: 'Chấm bài & Rubric', href: 'pages/teacher-grading.html', badgeKey: 'pendingSubmissions' }
        ]
      },
      {
        heading: 'Công cụ & Cá nhân',
        items: [
          { icon: 'bell', label: 'Thông báo', href: 'pages/notifications.html', badgeKey: 'unreadNotifs' },
          { icon: 'user', label: 'Hồ sơ cá nhân', href: 'pages/profile.html' },
          { icon: 'settings', label: 'Cài đặt hiển thị', href: 'pages/settings.html' }
        ]
      }
    ],
    admin: [
      {
        heading: 'Quản trị hệ thống',
        items: [
          { icon: 'home', label: 'Trang chủ', href: 'index.html' },
          { icon: 'barChart', label: 'Tổng quan & Tiến trình', href: 'pages/admin-dashboard.html' },
          { icon: 'school', label: 'Danh sách lớp học', href: 'pages/admin-classes.html' },
          { icon: 'users', label: 'Tài khoản & Hồ sơ', href: 'pages/admin-user-management.html' },
          { icon: 'settings', label: 'Thể loại & Cập nhật Web', href: 'pages/admin-config.html' },
          { icon: 'bookOpen', label: 'Tác phẩm & Cảnh tương tác', href: 'pages/teacher-work-manage.html' },
          { icon: 'shieldCheck', label: 'Kiểm duyệt cảnh', href: 'pages/admin-moderation.html', badgeKey: 'pendingProposals' }
        ]
      },
      {
        heading: 'Tài khoản cá nhân',
        items: [
          { icon: 'bell', label: 'Thông báo', href: 'pages/notifications.html', badgeKey: 'unreadNotifs' },
          { icon: 'user', label: 'Hồ sơ cá nhân', href: 'pages/profile.html' },
          { icon: 'sliders', label: 'Cài đặt giao diện', href: 'pages/settings.html' }
        ]
      }
    ],
    guest: [
      {
        heading: 'Khám phá VănFlow',
        items: [
          { icon: 'home', label: 'Trang chủ', href: 'index.html' },
          { icon: 'bookOpen', label: 'Xem thử tác phẩm', href: 'pages/visitor-preview.html' },
          { icon: 'key', label: 'Đăng nhập', href: 'pages/login.html' },
          { icon: 'userPlus', label: 'Đăng ký tài khoản', href: 'pages/register.html' }
        ]
      }
    ]
  };

  const AUTH_ONLY_PAGES = ['login.html', 'register.html', 'forgot-password.html'];
  const PUBLIC_PAGES = [
    'index.html',
    'login.html',
    'register.html',
    'forgot-password.html',
    'visitor-preview.html',
    'genre-works.html',
    '403.html',
    '404.html'
  ];

  function getHomeIndexUrl() {
    const path = (global.location && global.location.pathname) || '';
    return path.indexOf('/pages/') !== -1 ? '../index.html' : './index.html';
  }

  function clearRedirectState() {
    try {
      ['redirect', 'redirectUrl', 'returnUrl', 'vanflow_redirect', 'vf_redirect'].forEach(function (k) {
        global.sessionStorage.removeItem(k);
        global.localStorage.removeItem(k);
      });
    } catch (_) {}
  }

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

  function getCurrentFileName() {
    const path = (global.location && global.location.pathname) || '';
    return path.split('/').pop() || 'index.html';
  }

  function isCurrentRoute(relativePath) {
    const rawPath = (global.location && global.location.pathname) || '';
    const path = rawPath.split('#')[0].split('?')[0];
    const cleanRel = String(relativePath || '').split('#')[0].split('?')[0];
    const file = cleanRel.split('/').pop();
    if (cleanRel === 'index.html') {
      return path === '/' || path.endsWith('/index.html') || (!path.includes('/pages/') && path.endsWith('/'));
    }
    return path.endsWith('/' + cleanRel) || path.endsWith('/' + file);
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDateVN(isoStr) {
    if (!isoStr) return 'Chưa cập nhật';
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return String(isoStr);
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function parseDeadlineMs(deadlineStr) {
    if (!deadlineStr) return NaN;
    const raw = String(deadlineStr).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      return new Date(raw + 'T23:59:59').getTime();
    }
    return new Date(raw).getTime();
  }

  function formatDateTimeVN(isoStr) {
    if (!isoStr) return 'Chưa cập nhật';
    const ms = parseDeadlineMs(isoStr);
    if (isNaN(ms)) return String(isoStr);
    const d = new Date(ms);
    const pad = function (n) { return String(n).padStart(2, '0'); };
    return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' • ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  /* ------------------------------------------------------------------------
     Default Login Gate Enforcement
     ------------------------------------------------------------------------ */
  function enforceDefaultLoginGate() {
    const auth = global.VanFlowAuth;
    if (!auth) return true;

    const user = auth.getCurrentUser();
    const search = (global.location && global.location.search) || '';
    const currentFile = getCurrentFileName();

    if (PUBLIC_PAGES.indexOf(currentFile) !== -1) return true;
    if (isCurrentRoute('index.html') && search.indexOf('preview=1') !== -1) return true;

    if (!user) {
      global.location.href = resolveUrl('pages/login.html');
      return false;
    }
    return true;
  }

  /* ------------------------------------------------------------------------
     Theme Management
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
    } catch (_) {}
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
      btn.innerHTML = isDark ? iconSvg('sun') : iconSvg('moon');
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
     Role-Strict & Class-Scoped Notifications + Per-Account Channel Preferences
     ------------------------------------------------------------------------ */
  function getDefaultNotificationPrefs(role) {
    if (role === 'teacher') {
      return { grading: true, system: true };
    }
    if (role === 'admin') {
      return { system: true, security: true };
    }
    return { deadline: true, grade: true, system: true };
  }

  function getNotificationPreferences(targetUser) {
    const auth = global.VanFlowAuth;
    const user = targetUser || (auth ? auth.getCurrentUser() : null);
    const role = (user && user.role) || 'student';
    const defaults = getDefaultNotificationPrefs(role);
    if (!user) return defaults;

    try {
      const raw = global.localStorage.getItem(NOTIF_PREFS_STORAGE_KEY + '_' + user.id);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return Object.assign({}, defaults, parsed);
    } catch (_) {
      return defaults;
    }
  }

  function saveNotificationPreferences(nextPrefs, targetUser) {
    const auth = global.VanFlowAuth;
    const user = targetUser || (auth ? auth.getCurrentUser() : null);
    if (!user) return;
    const merged = Object.assign({}, getNotificationPreferences(user), nextPrefs);
    try {
      global.localStorage.setItem(NOTIF_PREFS_STORAGE_KEY + '_' + user.id, JSON.stringify(merged));
    } catch (_) {}
    global.dispatchEvent(new CustomEvent('vanflow:notifications-updated'));
    return merged;
  }

  function getLocalReadIds(userId) {
    try {
      const raw = global.localStorage.getItem(READ_NOTIFS_STORAGE_KEY + '_' + (userId || 'guest'));
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveLocalReadIds(userId, ids) {
    try {
      global.localStorage.setItem(READ_NOTIFS_STORAGE_KEY + '_' + (userId || 'guest'), JSON.stringify(ids));
    } catch (_) {}
  }

  const SCENE_PROPOSALS_KEY = 'vanflow_scene_proposals';
  const APPROVED_SCENES_KEY = 'vanflow_approved_scenes';
  const PUBLIC_NOTIFS_KEY = 'vanflow_public_notifications';

  function readJsonStorage(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (_) {
      return fallback;
    }
  }

  function writeJsonStorage(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  function getSceneProposals() {
    const arr = readJsonStorage(SCENE_PROPOSALS_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }

  function saveSceneProposals(list) {
    writeJsonStorage(SCENE_PROPOSALS_KEY, Array.isArray(list) ? list : []);
    global.dispatchEvent(new CustomEvent('vanflow:proposals-updated'));
    global.dispatchEvent(new CustomEvent('vanflow:notifications-updated'));
  }

  function getApprovedScenesMap() {
    const map = readJsonStorage(APPROVED_SCENES_KEY, {});
    return (map && typeof map === 'object' && !Array.isArray(map)) ? map : {};
  }

  function saveApprovedSceneOverride(workId, sceneObj) {
    if (!workId || !sceneObj || !sceneObj.id) return;
    const map = getApprovedScenesMap();
    const list = Array.isArray(map[workId]) ? map[workId].slice() : [];
    const idx = list.findIndex(function (s) { return s && s.id === sceneObj.id; });
    if (idx !== -1) {
      list[idx] = sceneObj;
    } else {
      list.push(sceneObj);
    }
    map[workId] = list;
    writeJsonStorage(APPROVED_SCENES_KEY, map);
    global.dispatchEvent(new CustomEvent('vanflow:scenes-updated', { detail: { workId: workId } }));
  }

  function mergeApprovedScenesIntoWork(work) {
    if (!work || !work.id) return work;
    const map = getApprovedScenesMap();
    const overrides = map[work.id];
    if (!Array.isArray(overrides) || overrides.length === 0) return work;
    const baseScenes = (work.interactiveLab && Array.isArray(work.interactiveLab.scenes))
      ? work.interactiveLab.scenes.slice()
      : [];
    overrides.forEach(function (ov) {
      if (!ov || !ov.id) return;
      const idx = baseScenes.findIndex(function (s) { return s && s.id === ov.id; });
      if (idx !== -1) {
        baseScenes[idx] = ov;
      } else {
        baseScenes.push(ov);
      }
    });
    if (!work.interactiveLab) work.interactiveLab = { scenes: [] };
    work.interactiveLab.scenes = baseScenes;
    return work;
  }

  function getPublicNotifications() {
    const arr = readJsonStorage(PUBLIC_NOTIFS_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }

  function pushPublicNotification(notif) {
    if (!notif || !notif.id) return;
    const list = getPublicNotifications();
    if (!list.some(function (n) { return n && n.id === notif.id; })) {
      list.unshift(notif);
      if (list.length > 50) list.length = 50;
      writeJsonStorage(PUBLIC_NOTIFS_KEY, list);
      global.dispatchEvent(new CustomEvent('vanflow:notifications-updated'));
    }
  }

  function isNotificationAllowedForRole(user, notif) {
    if (!user || !notif) return false;
    const role = user.role;
    const type = String(notif.type || 'system').toLowerCase();

    if (notif.targetUserId && notif.targetUserId !== user.id) {
      return false;
    }

    if (notif.targetRole && notif.targetRole !== 'all' && notif.targetRole !== role) {
      return false;
    }

    if (role === 'admin') {
      if (type === 'deadline' || type === 'assignment' || type === 'grade' || type === 'grading') {
        return false;
      }
      return true;
    }

    if (role === 'teacher') {
      if (type === 'deadline' || type === 'assignment' || type === 'grade') {
        return false;
      }
      return true;
    }

    if (role === 'student') {
      if (type === 'grading' || type === 'security') {
        return false;
      }
      if (notif.classCode) {
        const studentCodes = Array.isArray(user.classCodes)
          ? user.classCodes.map(function (c) { return String(c).trim().toUpperCase(); })
          : [];
        const requiredCodes = String(notif.classCode).split(',').map(function (c) { return c.trim().toUpperCase(); });
        const hasClass = requiredCodes.some(function (rc) { return studentCodes.indexOf(rc) !== -1; });
        if (!hasClass) return false;
      }
      return true;
    }

    return false;
  }

  function isNotificationAllowedByUserPrefs(prefs, notif) {
    const type = String(notif.type || 'system').toLowerCase();
    if (type === 'deadline' || type === 'assignment') return prefs.deadline !== false;
    if (type === 'grade') return prefs.grade !== false;
    if (type === 'grading') return prefs.grading !== false;
    if (type === 'security') return prefs.security !== false;
    return prefs.system !== false;
  }

  async function getUnifiedNotifications() {
    const auth = global.VanFlowAuth;
    const user = auth ? auth.getCurrentUser() : null;
    if (!user) return [];

    let rawNotifs = [];
    let tasks = [];
    let submissions = [];
    let users = [];

    if (global.VanFlowAPI && typeof global.VanFlowAPI.getAll === 'function') {
      try {
        rawNotifs = await global.VanFlowAPI.getAll('notifications');
        tasks = await global.VanFlowAPI.getAll('writingTasks');
        submissions = await global.VanFlowAPI.getAll('essaySubmissions');
        users = await global.VanFlowAPI.getAll('users');
      } catch (_) {}
    }

    const prefs = getNotificationPreferences(user);
    const readIds = getLocalReadIds(user.id);
    const merged = [];
    const seenIds = {};

    function pushUnique(item) {
      if (!item || seenIds[item.id]) return;
      if (!isNotificationAllowedForRole(user, item)) return;
      if (!isNotificationAllowedByUserPrefs(prefs, item)) return;
      seenIds[item.id] = true;
      merged.push(Object.assign({}, item, {
        isRead: Boolean(item.isRead) || readIds.indexOf(item.id) !== -1
      }));
    }

    const NEW_VERSION = 'v2.3.0';
    pushUnique({
      id: 'vf-release-' + NEW_VERSION,
      userId: user.id,
      type: 'system',
      title: 'Cập nhật VănFlow ' + NEW_VERSION + ': Trợ lý AI lai & Hiệu ứng chạy chữ',
      message: 'Ra mắt Trợ lý AI 3 tuyến (Tra cứu 0ms, Thời tiết Open-Meteo, Puter AI đa model), hiệu ứng gõ chữ mượt và đồng bộ AI-1, AI-3.',
      link: 'index.html',
      isRead: false,
      createdAt: '2026-12-17T00:00:00Z'
    });

    rawNotifs.forEach(function (n) {
      if (n.userId === user.id || n.userId === 'all') {
        pushUnique(n);
      }
    });

    getPublicNotifications().forEach(function (n) {
      pushUnique(n);
    });

    if (user.role === 'admin') {
      const pendingProps = getSceneProposals().filter(function (p) { return p && p.status === 'pending'; });
      pendingProps.forEach(function (p) {
        pushUnique({
          id: 'proposal-pending-' + p.id,
          userId: user.id,
          targetRole: 'admin',
          type: 'system',
          title: 'Đề xuất cảnh mới chờ duyệt: ' + (p.workTitle || p.workId),
          message: (p.submittedByName || 'Giáo viên') + ' vừa gửi đề xuất ' + (p.action === 'create' ? 'tạo mới' : 'chỉnh sửa') + ' "' + ((p.proposedData && p.proposedData.title) || p.sceneId) + '".',
          link: 'pages/admin-moderation.html',
          isRead: false,
          createdAt: p.submittedAt || new Date().toISOString()
        });
      });
    }

    if (user.role === 'student') {
      const studentCodes = Array.isArray(user.classCodes)
        ? user.classCodes.map(function (c) { return String(c).trim().toUpperCase(); })
        : [];
      const studentClassName = String(user.class || '').trim().toUpperCase();

      tasks.forEach(function (t) {
        if (t.status !== 'open') return;
        const taskCodes = String(t.classCode || '')
          .split(',')
          .map(function (s) { return s.trim().toUpperCase(); })
          .filter(Boolean);

        let isEnrolledInTaskClass = false;
        if (taskCodes.length > 0) {
          isEnrolledInTaskClass = studentCodes.some(function (c) {
            return taskCodes.indexOf(c) !== -1;
          });
        } else if (studentClassName) {
          const targets = String(t.classTarget || '')
            .split(',')
            .map(function (s) { return s.trim().toUpperCase(); })
            .filter(Boolean);
          isEnrolledInTaskClass = targets.indexOf('ALL') !== -1 || targets.indexOf(studentClassName) !== -1;
        }

        if (isEnrolledInTaskClass) {
          const isExam = t.taskType === 'midterm' || t.taskType === 'final';
          const examPrefix = t.taskType === 'midterm' ? '[Kiểm tra Giữa kì] ' : (t.taskType === 'final' ? '[Kiểm tra Cuối kì] ' : 'Bài tập lớp ' + t.classTarget + ': ');
          pushUnique({
            id: 'auto-dl-' + t.id,
            userId: user.id,
            targetRole: 'student',
            classCode: t.classCode || '',
            type: 'deadline',
            title: examPrefix + t.title,
            message: 'Hạn nộp: ' + formatDateTimeVN(t.deadline) + (isExam && t.durationMinutes ? ' • Thời lượng: ' + t.durationMinutes + ' phút' : '') + ' • Nhấn để mở.',
            link: isExam ? 'pages/student-exam.html' : 'pages/student-writing.html',
            isRead: false,
            createdAt: t.deadline
          });
        }
      });

      submissions.forEach(function (s) {
        if (s.studentId === user.id && s.status === 'graded') {
          const task = tasks.find(function (t) { return t.id === s.taskId; });
          pushUnique({
            id: 'auto-grade-' + s.id,
            userId: user.id,
            targetRole: 'student',
            type: 'grade',
            title: 'Đã có điểm chấm: ' + (task ? task.title : 'Bài nghị luận'),
            message: 'Điểm tổng kết: ' + (s.score != null ? s.score : '—') + '/10. Xem nhận xét chi tiết của Giáo viên.',
            link: 'pages/student-writing.html',
            isRead: false,
            createdAt: s.gradedAt || new Date().toISOString()
          });
        }
      });
    } else if (user.role === 'teacher') {
      const myTaskIds = tasks
        .filter(function (t) { return t.teacherId === user.id; })
        .map(function (t) { return t.id; });
      const pendingCount = submissions.filter(function (s) {
        return s.status === 'submitted' && myTaskIds.indexOf(s.taskId) !== -1;
      }).length;

      if (pendingCount > 0) {
        pushUnique({
          id: 'auto-teacher-pending-' + pendingCount,
          userId: user.id,
          targetRole: 'teacher',
          type: 'grading',
          title: 'Có ' + pendingCount + ' bài viết của Học sinh chờ chấm Rubric',
          message: 'Học sinh thuộc lớp bạn phụ trách vừa nộp bài mới. Nhấn để mở phiếu chấm điểm.',
          link: 'pages/teacher-grading.html',
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }
    } else if (user.role === 'admin') {
      const lockedUsersCount = users.filter(function (u) { return u.status === 'locked'; }).length;
      if (lockedUsersCount > 0) {
        pushUnique({
          id: 'auto-admin-locked-' + lockedUsersCount,
          userId: user.id,
          targetRole: 'admin',
          type: 'security',
          title: 'Kiểm soát tài khoản: ' + lockedUsersCount + ' tài khoản đang bị khóa',
          message: 'Kiểm tra danh sách người dùng bị hạn chế truy cập trong mục Quản trị tài khoản.',
          link: 'pages/admin-user-management.html',
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }

      pushUnique({
        id: 'auto-admin-overview',
        userId: user.id,
        targetRole: 'admin',
        type: 'system',
        title: 'Báo cáo vận hành hệ thống VănFlow',
        message: 'Hệ thống đang lưu trữ ' + users.length + ' tài khoản, ' + tasks.length + ' đề bài và ' + submissions.length + ' bài nộp.',
        link: 'pages/admin-dashboard.html',
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }

    return merged;
  }

  async function markNotificationAsRead(notifId) {
    const auth = global.VanFlowAuth;
    const user = auth ? auth.getCurrentUser() : null;
    const uid = user ? user.id : 'guest';
    const readIds = getLocalReadIds(uid);
    if (readIds.indexOf(notifId) === -1) {
      readIds.push(notifId);
      saveLocalReadIds(uid, readIds);
    }
    if (global.VanFlowAPI && typeof global.VanFlowAPI.update === 'function' && !/^(auto-|vf-release-|proposal-|pub-)/.test(String(notifId))) {
      try {
        await global.VanFlowAPI.update('notifications', notifId, { isRead: true });
      } catch (_) {}
    }
    global.dispatchEvent(new CustomEvent('vanflow:notifications-updated'));
  }

  async function markAllNotificationsAsRead(notifications) {
    const list = Array.isArray(notifications) ? notifications : await getUnifiedNotifications();
    const auth = global.VanFlowAuth;
    const user = auth ? auth.getCurrentUser() : null;
    const uid = user ? user.id : 'guest';
    const readIds = getLocalReadIds(uid);

    for (let i = 0; i < list.length; i++) {
      const n = list[i];
      if (readIds.indexOf(n.id) === -1) {
        readIds.push(n.id);
      }
      if (!n.isRead && global.VanFlowAPI && typeof global.VanFlowAPI.update === 'function' && !/^(auto-|vf-release-|proposal-|pub-)/.test(String(n.id))) {
        try {
          await global.VanFlowAPI.update('notifications', n.id, { isRead: true });
        } catch (_) {}
      }
    }
    saveLocalReadIds(uid, readIds);
    global.dispatchEvent(new CustomEvent('vanflow:notifications-updated'));
  }

  /* ------------------------------------------------------------------------
     Web Version & Real Changelog System
     ------------------------------------------------------------------------ */
  async function getSystemUpdates() {
    if (!global.VanFlowAPI || typeof global.VanFlowAPI.getAll !== 'function') {
      return [{
        id: 'upd-230',
        version: 'v2.3.0',
        releaseDate: '2026-12-17',
        title: 'Trợ lý AI lai, Biên tập Cảnh tương tác & Kiểm duyệt QTV',
        highlights: [
          'Trợ lý AI 3 tuyến thông minh (Tra cứu 0ms, Thời tiết Open-Meteo, Puter AI đa model) với chip gợi ý theo vai trò.',
          'Phòng thí nghiệm Tâm lý tương tác đồng bộ cho cả Học sinh, Giáo viên & QTV cùng công cụ nối dây motif đáp ứng mọi màn hình.',
          'Quy trình Giáo viên đề xuất cảnh tương tác từ đoạn trích và Quản trị viên kiểm duyệt trước khi xuất bản công khai.'
        ],
        isLatest: true
      }];
    }
    try {
      const list = await global.VanFlowAPI.getAll('systemUpdates');
      return Array.isArray(list) && list.length > 0 ? list : [];
    } catch (_) {
      return [];
    }
  }

  function openChangelogModal(updates, markSeenVersion) {
    const existing = document.getElementById('vf-changelog-modal');
    if (existing) existing.remove();

    const latest = updates[0] || { version: 'v2.3.0', title: 'Cập nhật hệ thống', highlights: [] };
    const auth = global.VanFlowAuth;
    const user = auth ? auth.getCurrentUser() : null;
    const seenKey = 'vanflow_whats_new_' + latest.version + '_' + (user ? user.id : 'guest');

    const historyHtml = updates.map(function (u, idx) {
      const itemsHtml = (u.highlights || []).map(function (h) {
        return '<li style="margin-bottom:0.35rem;">' + escapeHtml(h) + '</li>';
      }).join('');
      return (
        '<div style="padding:1rem;border-radius:var(--radius-md);background:var(--bg-surface-alt);border:1px solid var(--border-subtle);margin-bottom:0.85rem;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.4rem;">' +
            '<span class="badge ' + (idx === 0 ? 'badge-active' : 'badge-info') + '">' + escapeHtml(u.version) + (idx === 0 ? ' • Mới nhất' : '') + '</span>' +
            '<span style="font-size:0.75rem;color:var(--text-muted);">Phát hành: ' + escapeHtml(formatDateVN(u.releaseDate)) + '</span>' +
          '</div>' +
          '<h4 style="margin:0.25rem 0 0.5rem;">' + escapeHtml(u.title) + '</h4>' +
          '<ul style="margin:0;padding-left:1.25rem;font-size:0.85rem;color:var(--text-secondary);">' + itemsHtml + '</ul>' +
        '</div>'
      );
    }).join('');

    const backdrop = document.createElement('div');
    backdrop.id = 'vf-changelog-modal';
    backdrop.className = 'modal-backdrop is-open';
    backdrop.innerHTML =
      '<div class="modal modal-lg" role="dialog" aria-modal="true" aria-labelledby="vf-changelog-title">' +
        '<div class="modal-header">' +
          '<div>' +
            '<span class="page-kicker" style="margin-bottom:0;">Nhật ký cập nhật VănFlow</span>' +
            '<h3 class="modal-title" id="vf-changelog-title">Có gì mới ở phiên bản ' + escapeHtml(latest.version) + '?</h3>' +
          '</div>' +
          '<button type="button" class="modal-close" id="vf-changelog-close">&times;</button>' +
        '</div>' +
        '<div class="modal-body">' + historyHtml + '</div>' +
        '<div class="modal-footer">' +
          '<button type="button" class="btn btn-primary" id="vf-changelog-ok">Đã hiểu & Tiếp tục</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(backdrop);

    function closeAndMark() {
      if (markSeenVersion) {
        try {
          global.localStorage.setItem(seenKey, markSeenVersion);
        } catch (_) {}
      }
      backdrop.remove();
    }

    document.getElementById('vf-changelog-close').addEventListener('click', closeAndMark);
    document.getElementById('vf-changelog-ok').addEventListener('click', closeAndMark);
  }

  async function checkAndAnnounceUpdate() {
    const updates = await getSystemUpdates();
    if (!updates.length) return;
    const latest = updates[0];
    const auth = global.VanFlowAuth;
    const user = auth ? auth.getCurrentUser() : null;
    if (!user) return;

    const seenKey = 'vanflow_whats_new_' + latest.version + '_' + user.id;
    let seenVer = null;
    try {
      seenVer = global.localStorage.getItem(seenKey);
    } catch (_) {}

    if (seenVer !== latest.version) {
      openChangelogModal(updates, latest.version);
    }
  }

  /* ------------------------------------------------------------------------
     Load Workspace Context (Genres, Works, Unified Notifications, Badge Counts)
     ------------------------------------------------------------------------ */
  async function loadWorkspaceShellData() {
    let genres = [];
    let works = [];
    let tasks = [];
    let submissions = [];

    const auth = global.VanFlowAuth;
    const user = auth ? auth.getCurrentUser() : null;

    if (global.VanFlowAPI && typeof global.VanFlowAPI.getAll === 'function') {
      try {
        genres = await global.VanFlowAPI.getAll('genres');
        works = await global.VanFlowAPI.getAll('works');
        tasks = await global.VanFlowAPI.getAll('writingTasks');
        submissions = await global.VanFlowAPI.getAll('essaySubmissions');
      } catch (_) {}
    }

    const mergedNotifs = await getUnifiedNotifications();

    let openTasksCount = 0;
    let openExamsCount = 0;
    if (user && user.role === 'student') {
      const studentCodes = Array.isArray(user.classCodes)
        ? user.classCodes.map(function (c) { return String(c).trim().toUpperCase(); })
        : [];
      const studentClass = String(user.class || '').trim().toUpperCase();
      const nowMs = Date.now();

      tasks.forEach(function (t) {
        if (t.status !== 'open') return;
        const dlMs = parseDeadlineMs(t.deadline);
        if (!isNaN(dlMs) && dlMs <= nowMs) return;

        const taskCodes = String(t.classCode || '').split(',').map(function (s) { return s.trim().toUpperCase(); }).filter(Boolean);
        const matched = taskCodes.length > 0 && studentCodes.some(function (c) { return taskCodes.indexOf(c) !== -1; });

        if (matched) {
          if (t.type === 'exam' || t.taskType === 'midterm' || t.taskType === 'final') {
            openExamsCount++;
          } else {
            openTasksCount++;
          }
        }
      });
    }

    let pendingSubmissionsCount = 0;
    if (user && user.role === 'teacher') {
      const teacherCodes = Array.isArray(user.classCodes)
        ? user.classCodes.map(function (c) { return String(c).trim().toUpperCase(); })
        : [];
      const myTaskMap = {};
      tasks.forEach(function (t) {
        if (t.teacherId === user.id) {
          myTaskMap[t.id] = true;
          return;
        }
        const tCodes = String(t.classCode || '').split(',').map(function (s) { return s.trim().toUpperCase(); }).filter(Boolean);
        if (teacherCodes.length && tCodes.some(function (tc) { return teacherCodes.indexOf(tc) !== -1; })) {
          myTaskMap[t.id] = true;
        }
      });
      pendingSubmissionsCount = submissions.filter(function (s) {
        return s.status === 'submitted' && myTaskMap[s.taskId];
      }).length;
    } else if (user && user.role === 'admin') {
      pendingSubmissionsCount = submissions.filter(function (s) { return s.status === 'submitted'; }).length;
    }
    const pendingProposalsCount = getSceneProposals().filter(function (p) { return p && p.status === 'pending'; }).length;
    const unreadNotifsCount = mergedNotifs.filter(function (n) { return !n.isRead; }).length;

    return {
      genres: genres,
      works: works,
      notifications: mergedNotifs,
      badges: {
        openTasks: openTasksCount,
        openExams: openExamsCount,
        pendingSubmissions: pendingSubmissionsCount,
        pendingProposals: pendingProposalsCount,
        unreadNotifs: unreadNotifsCount
      }
    };
  }

  function getGenreDestinationUrl(genreId) {
    return resolveUrl('pages/genre-works.html?genreId=' + encodeURIComponent(genreId));
  }

  /* ------------------------------------------------------------------------
     Render Full-Height Left Sidebar (Style 1: Desktop Collapse + Mobile Drawer)
     ------------------------------------------------------------------------ */
  function isSidebarCollapsedStored() {
    try {
      return global.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function syncSidebarResponsiveState() {
    const sidebar = document.getElementById('vf-left-sidebar');
    const backdrop = document.getElementById('vf-left-backdrop');
    const toggleBtn = document.getElementById('vf-sidebar-toggle');
    if (!sidebar) return;

    if (global.innerWidth > 960) {
      sidebar.classList.remove('is-open');
      if (backdrop) backdrop.classList.remove('is-open');
      const collapsed = isSidebarCollapsedStored();
      document.body.classList.toggle('is-sidebar-collapsed', collapsed);
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(!collapsed));
    } else {
      document.body.classList.remove('is-sidebar-collapsed');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(sidebar.classList.contains('is-open')));
    }
  }

  function renderLeftSidebar(updates, currentVersion, badges) {
    const currentFile = getCurrentFileName();
    const isAuthOnlyPage = AUTH_ONLY_PAGES.indexOf(currentFile) !== -1;
    const auth = global.VanFlowAuth;
    const user = auth ? auth.getCurrentUser() : null;
    const role = auth ? auth.getCurrentRole() : 'guest';

    document.querySelectorAll('.app-sidebar').forEach(function (oldSb) {
      oldSb.style.display = 'none';
    });

    const existingSidebar = document.getElementById('vf-left-sidebar');
    if (isAuthOnlyPage || !user) {
      document.body.classList.remove('has-left-sidebar', 'is-sidebar-collapsed');
      if (existingSidebar) existingSidebar.remove();
      return;
    }

    document.body.classList.add('has-left-sidebar');

    let sidebar = existingSidebar;
    if (!sidebar) {
      sidebar = document.createElement('aside');
      sidebar.id = 'vf-left-sidebar';
      sidebar.className = 'vf-left-sidebar';
      sidebar.setAttribute('aria-label', 'Điều hướng bên trái');
      document.body.insertBefore(sidebar, document.body.firstChild);
    }

    let backdrop = document.getElementById('vf-left-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'vf-left-backdrop';
      backdrop.className = 'vf-left-backdrop';
      backdrop.addEventListener('click', toggleSidebar);
      document.body.appendChild(backdrop);
    }

    const groups = SIDEBAR_GROUPS_BY_ROLE[role] || SIDEBAR_GROUPS_BY_ROLE.guest;
    const groupsHtml = groups.map(function (grp) {
      const linksHtml = grp.items.map(function (item) {
        const active = isCurrentRoute(item.href) ? ' is-active' : '';
        const countVal = item.badgeKey && badges && badges[item.badgeKey] > 0 ? badges[item.badgeKey] : 0;
        const badgeHtml = countVal > 0 ? '<span class="vf-side-count">' + countVal + '</span>' : '';
        return (
          '<a class="vf-side-link' + active + '" href="' + escapeHtml(resolveUrl(item.href)) + '">' +
            '<span class="vf-side-link-left">' +
              '<span class="vf-side-icon" aria-hidden="true">' + iconSvg(item.icon) + '</span>' +
              '<span>' + escapeHtml(item.label) + '</span>' +
            '</span>' +
            badgeHtml +
          '</a>'
        );
      }).join('');

      return (
        '<div class="vf-sidebar-section">' +
          '<div class="vf-sidebar-label">' + escapeHtml(grp.heading) + '</div>' +
          '<nav class="vf-sidebar-nav">' + linksHtml + '</nav>' +
        '</div>'
      );
    }).join('');

    sidebar.innerHTML =
      '<div class="vf-sidebar-brand">' +
        '<a class="brand-logo" href="' + escapeHtml(resolveUrl('index.html')) + '">' +
          '<span class="brand-mark-svg">' + logoMarkSvg(30) + '</span>' +
          '<span>' + wordmarkHtml() + '<span class="brand-subtitle">Ngữ văn THPT</span></span>' +
        '</a>' +
        '<button type="button" class="version-pill" id="vf-sidebar-version" title="Xem nhật ký cập nhật">' + escapeHtml(currentVersion) + '</button>' +
      '</div>' +
      '<div class="vf-sidebar-scroll">' + groupsHtml + '</div>' +
      '<div class="vf-sidebar-footer">' +
        '<div class="sidebar-ai-card">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.3rem;">' +
            '<span class="vf-inline-btn-icon" style="font-size:0.75rem;font-weight:700;color:var(--accent-secondary);">' + iconSvg('sparkles') + ' Trợ lý AI Ngữ văn</span>' +
            '<span style="font-size:0.65rem;color:var(--text-muted);">Hỗ trợ 24/7</span>' +
          '</div>' +
          '<p style="font-size:0.72rem;color:var(--text-secondary);margin-bottom:0.6rem;line-height:1.4;">Phân tích tác phẩm, gợi ý mở bài &amp; lập dàn ý nghị luận.</p>' +
          '<button type="button" class="btn btn-secondary btn-sm" style="width:100%;" id="vf-open-ai-sidebar">Mở Trợ lý AI Ngữ văn</button>' +
        '</div>' +
      '</div>';

    syncSidebarResponsiveState();

    const verBtn = document.getElementById('vf-sidebar-version');
    if (verBtn) {
      verBtn.addEventListener('click', function () {
        openChangelogModal(updates, currentVersion);
      });
    }

    const aiBtn = document.getElementById('vf-open-ai-sidebar');
    if (aiBtn) {
      aiBtn.addEventListener('click', toggleAIDrawer);
    }
  }

  /* ------------------------------------------------------------------------
     Top Utility Bar & Footer Rendering
     ------------------------------------------------------------------------ */
  async function renderHeader() {
    const headerHost = document.getElementById('app-header') || document.querySelector('header.app-header');
    if (!headerHost) return;

    const auth = global.VanFlowAuth;
    const user = auth ? auth.getCurrentUser() : null;
    const role = auth ? auth.getCurrentRole() : 'guest';
    const roleLabel = auth ? auth.getRoleLabel(role) : 'Khách';

    const updates = await getSystemUpdates();
    const currentVersion = (updates[0] && updates[0].version) || 'v2.3.0';
    const data = await loadWorkspaceShellData();

    renderLeftSidebar(updates, currentVersion, data.badges);

    const hasLeftSidebar = document.body.classList.contains('has-left-sidebar');
    const unreadCount = data.badges.unreadNotifs;

    const leftBrandOrMenuHtml = hasLeftSidebar
      ? '<button type="button" class="btn btn-outline btn-icon mobile-menu-btn" id="vf-sidebar-toggle" aria-label="Đóng hoặc mở thanh điều hướng" title="Đóng/mở thanh điều hướng">' + iconSvg('menu') + '</button>'
      : '<a class="brand-logo" href="' + escapeHtml(resolveUrl('pages/login.html')) + '">' +
          '<span class="brand-mark-svg">' + logoMarkSvg(30) + '</span>' +
          '<span>' + wordmarkHtml() + '<span class="brand-subtitle">Ngữ văn THPT <button type="button" class="version-pill" id="vf-header-version">' + escapeHtml(currentVersion) + '</button></span></span>' +
        '</a>';

    const searchHtml =
      '<div class="vf-search-box" id="vf-genre-search-box">' +
        '<div class="vf-search-input-wrap">' +
          '<span class="vf-search-icon" aria-hidden="true">' + iconSvg('search') + '</span>' +
          '<input type="text" class="vf-search-input" id="vf-genre-search-input" placeholder="' + (global.innerWidth <= 640 ? 'Tìm kiếm...' : 'Tìm kiếm theo thể loại...') + '" autocomplete="off" aria-label="Tìm kiếm theo thể loại" />' +
          '<span class="vf-search-kbd">Ctrl K</span>' +
        '</div>' +
        '<div class="vf-search-dropdown" id="vf-genre-search-dropdown"></div>' +
      '</div>';

    const bellHtml = user
      ? '<div class="vf-popover-wrap" id="vf-notif-wrap">' +
          '<button type="button" class="vf-bell-btn" id="vf-bell-btn" aria-label="Thông báo" title="Thông báo theo vai trò">' +
            iconSvg('bell') +
            (unreadCount > 0 ? '<span class="vf-bell-badge" id="vf-bell-badge">' + unreadCount + '</span>' : '') +
          '</button>' +
          '<div class="vf-popover-menu" id="vf-notif-menu">' +
            '<div class="vf-popover-header">' +
              '<span>Thông báo (' + unreadCount + ' mới)</span>' +
              (unreadCount > 0
                ? '<button type="button" class="vf-mark-all-btn vf-inline-btn-icon" id="vf-mark-all-read-btn">' + iconSvg('check') + ' Đánh dấu tất cả đã đọc</button>'
                : '<span style="font-size:0.7rem;color:var(--text-muted);font-weight:500;">Đã đọc hết</span>') +
            '</div>' +
            '<div class="vf-notif-list">' +
              (data.notifications.length === 0
                ? '<div style="padding:1.25rem;text-align:center;font-size:0.8rem;color:var(--text-muted);">Chưa có thông báo mới.</div>'
                : data.notifications.slice(0, 6).map(function (n) {
                    return (
                      '<div class="vf-notif-item ' + (n.isRead ? '' : 'is-unread') + '">' +
                        '<a class="vf-notif-main" href="' + escapeHtml(resolveUrl(n.link || 'pages/notifications.html')) + '">' +
                          '<div style="font-size:0.8rem;font-weight:700;margin-bottom:0.2rem;">' + escapeHtml(n.title) + '</div>' +
                          '<div style="font-size:0.75rem;color:var(--text-secondary);line-height:1.4;">' + escapeHtml(n.message) + '</div>' +
                        '</a>' +
                        (!n.isRead
                          ? '<button type="button" class="vf-notif-read-btn" data-mark-read-id="' + escapeHtml(n.id) + '" title="Đánh dấu đã đọc">Đã đọc</button>'
                          : '<span style="font-size:0.68rem;color:var(--text-muted);white-space:nowrap;">' + iconSvg('check') + '</span>') +
                      '</div>'
                    );
                  }).join('')) +
            '</div>' +
            '<div class="vf-popover-footer">' +
              '<a href="' + escapeHtml(resolveUrl('pages/notifications.html')) + '">Xem &amp; cài đặt thông báo &rarr;</a>' +
            '</div>' +
          '</div>' +
        '</div>'
      : '';

    const avatarHtml = user && auth && typeof auth.renderAvatarHTML === 'function'
      ? auth.renderAvatarHTML(user, 30)
      : '<span class="user-avatar">VF</span>';

    const presence = (user && user.presence) || 'online';
    const userActionHtml = user
      ? '<div class="vf-popover-wrap" id="vf-account-wrap">' +
          '<button type="button" class="user-chip" id="vf-account-btn" title="' + escapeHtml(user.email || '') + '">' +
            avatarHtml +
            '<span class="user-chip-name" style="font-weight:600;">' + escapeHtml(user.name) + '</span>' +
            '<span class="badge badge-' + escapeHtml(role) + '">' + escapeHtml(roleLabel) + '</span>' +
            '<span style="font-size:0.7rem;color:var(--text-muted);">' + iconSvg('chevronDown') + '</span>' +
          '</button>' +
          '<div class="vf-popover-menu" id="vf-account-menu">' +
            '<div class="vf-account-summary">' +
              '<div style="display:flex;align-items:center;gap:0.65rem;margin-bottom:0.45rem;">' +
                (auth && auth.renderAvatarHTML ? auth.renderAvatarHTML(user, 40) : '') +
                '<div style="min-width:0;">' +
                  '<div style="font-weight:700;font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(user.name) + '</div>' +
                  '<div style="font-size:0.75rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(user.email || '') + '</div>' +
                '</div>' +
              '</div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:0.35rem;font-size:0.72rem;color:var(--text-secondary);">' +
                '<span class="badge badge-' + escapeHtml(role) + '">' + escapeHtml(roleLabel) + '</span>' +
                (user.class ? '<span class="badge badge-info">Lớp / Đơn vị: ' + escapeHtml(user.class) + '</span>' : '') +
                '<span style="width:100%;margin-top:0.25rem;color:var(--text-muted);">Ngày tạo TK: <strong>' + escapeHtml(formatDateVN(user.createdAt)) + '</strong></span>' +
              '</div>' +
            '</div>' +
            '<div class="vf-presence-switcher">' +
              '<button type="button" class="vf-presence-opt ' + (presence === 'online' ? 'is-active' : '') + '" data-set-presence="online"><span style="color:var(--presence-online);">&#9679;</span> Online</button>' +
              '<button type="button" class="vf-presence-opt ' + (presence === 'busy' ? 'is-active' : '') + '" data-set-presence="busy"><span style="color:var(--presence-busy);">&#9679;</span> Bận</button>' +
              '<button type="button" class="vf-presence-opt ' + (presence === 'offline' ? 'is-active' : '') + '" data-set-presence="offline"><span style="color:var(--presence-offline);">&#9679;</span> Ẩn</button>' +
            '</div>' +
            '<div class="vf-dropdown-links">' +
              '<a class="vf-dropdown-link" href="' + escapeHtml(resolveUrl('pages/profile.html')) + '"><span>Hồ sơ cá nhân &amp; Đổi Avatar</span><span>&rarr;</span></a>' +
              '<a class="vf-dropdown-link" href="' + escapeHtml(resolveUrl('pages/notifications.html')) + '"><span>Cài đặt nhận thông báo</span><span>&rarr;</span></a>' +
              '<a class="vf-dropdown-link" href="' + escapeHtml(resolveUrl('pages/settings.html')) + '"><span>Cài đặt giao diện</span><span>&rarr;</span></a>' +
              '<button type="button" class="vf-dropdown-link" id="vf-menu-changelog"><span>Phiên bản &amp; Cập nhật</span><span class="version-pill">' + escapeHtml(currentVersion) + '</span></button>' +
              '<button type="button" class="vf-dropdown-link" id="vf-logout-btn" style="color:var(--status-danger);font-weight:600;"><span>Đăng xuất</span><span>' + iconSvg('logout') + '</span></button>' +
            '</div>' +
          '</div>' +
        '</div>'
      : '<div style="display:flex;align-items:center;gap:0.5rem;">' +
          '<a class="btn btn-outline btn-sm" href="' + escapeHtml(resolveUrl('pages/visitor-preview.html')) + '">Xem thử tác phẩm</a>' +
          '<a class="btn btn-primary btn-sm" href="' + escapeHtml(resolveUrl('pages/login.html')) + '">Đăng nhập</a>' +
        '</div>';

    headerHost.className = 'app-header';
    headerHost.innerHTML =
      '<div class="header-inner">' +
        '<div class="header-left-slot">' +
          leftBrandOrMenuHtml +
          (user ? searchHtml : '') +
        '</div>' +
        '<div class="header-actions">' +
          '<button type="button" class="btn btn-ghost btn-icon" data-theme-toggle></button>' +
          bellHtml +
          userActionHtml +
        '</div>' +
      '</div>';

    const headerVerBtn = document.getElementById('vf-header-version');
    if (headerVerBtn) {
      headerVerBtn.addEventListener('click', function (e) {
        e.preventDefault();
        openChangelogModal(updates, currentVersion);
      });
    }

    const menuVerBtn = document.getElementById('vf-menu-changelog');
    if (menuVerBtn) {
      menuVerBtn.addEventListener('click', function () {
        openChangelogModal(updates, currentVersion);
      });
    }

    if (user) {
      setupGenreSearch(data.genres, data.works);
      setupPopover('vf-bell-btn', 'vf-notif-menu');
      setupPopover('vf-account-btn', 'vf-account-menu');

      headerHost.querySelectorAll('[data-mark-read-id]').forEach(function (btn) {
        btn.addEventListener('click', async function (e) {
          e.preventDefault();
          e.stopPropagation();
          const nid = btn.getAttribute('data-mark-read-id');
          await markNotificationAsRead(nid);
          toast('Đã đánh dấu thông báo là đã đọc.', 'info', 1800);
          await renderHeader();
          const notifMenu = document.getElementById('vf-notif-menu');
          if (notifMenu) notifMenu.classList.add('is-open');
        });
      });

      const markAllBtn = document.getElementById('vf-mark-all-read-btn');
      if (markAllBtn) {
        markAllBtn.addEventListener('click', async function (e) {
          e.preventDefault();
          e.stopPropagation();
          await markAllNotificationsAsRead(data.notifications);
          toast('Đã đánh dấu tất cả thông báo là đã đọc.', 'success', 2000);
          await renderHeader();
          const notifMenu = document.getElementById('vf-notif-menu');
          if (notifMenu) notifMenu.classList.add('is-open');
        });
      }

      headerHost.querySelectorAll('[data-set-presence]').forEach(function (btn) {
        btn.addEventListener('click', async function () {
          const nextP = btn.getAttribute('data-set-presence');
          if (auth && typeof auth.setPresence === 'function') {
            await auth.setPresence(nextP);
            toast('Trạng thái hoạt động: ' + auth.getPresenceLabel(nextP), 'info', 2000);
            renderHeader();
          }
        });
      });
    }

    const themeBtn = headerHost.querySelector('[data-theme-toggle]');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
    updateThemeToggleLabels();

    const logoutBtn = document.getElementById('vf-logout-btn');
    if (logoutBtn && auth) {
      logoutBtn.addEventListener('click', function () {
        auth.logout();
        toast('Bạn đã đăng xuất khỏi hệ thống.', 'info');
        global.location.href = resolveUrl('pages/login.html');
      });
    }

    const sidebarToggle = document.getElementById('vf-sidebar-toggle');
    if (sidebarToggle) {
      sidebarToggle.addEventListener('click', toggleSidebar);
      syncSidebarResponsiveState();
    }
  }

  function setupPopover(btnId, menuId) {
    const btn = document.getElementById(btnId);
    const menu = document.getElementById(menuId);
    if (!btn || !menu) return;

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      document.querySelectorAll('.vf-popover-menu.is-open').forEach(function (m) {
        if (m !== menu) m.classList.remove('is-open');
      });
      menu.classList.toggle('is-open');
    });
  }

  function setupGenreSearch(genres, works) {
    const input = document.getElementById('vf-genre-search-input');
    const dropdown = document.getElementById('vf-genre-search-dropdown');
    if (!input || !dropdown) return;

    const activeGenres = (genres || []).filter(function (g) { return g.status !== 'archived'; });

    function renderGenreSuggestions(keyword) {
      const q = String(keyword || '').trim().toLowerCase();
      const matchedGenres = activeGenres.filter(function (g) {
        return !q || g.name.toLowerCase().indexOf(q) !== -1 || (g.description || '').toLowerCase().indexOf(q) !== -1;
      });

      const matchedHiddenWork = q.length >= 2
        ? (works || []).find(function (w) { return w.title.toLowerCase().indexOf(q) !== -1; })
        : null;

      let html = '';
      if (matchedHiddenWork && matchedGenres.length === 0) {
        const parentGenre = activeGenres.find(function (g) { return g.id === matchedHiddenWork.genreId; });
        html +=
          '<div class="vf-search-notice">' +
            '<strong>Phạm vi tìm kiếm khóa theo Thể loại:</strong> Hệ thống chỉ cho phép lọc theo <strong>Thể loại văn học</strong>.' +
            (parentGenre ? ' Gợi ý thể loại: <strong>' + escapeHtml(parentGenre.name) + '</strong>.' : '') +
          '</div>';
      } else {
        html += '<div style="font-size:0.7rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);margin-bottom:0.45rem;">Gợi ý thể loại văn học</div>';
      }

      const listToRender = matchedGenres.length > 0 ? matchedGenres : activeGenres;
      html += '<div class="vf-genre-chip-list">' +
        listToRender.map(function (g) {
          const count = (works || []).filter(function (w) { return w.genreId === g.id && w.status === 'published'; }).length;
          return (
            '<button type="button" class="vf-genre-chip-item" data-genre-id="' + escapeHtml(g.id) + '">' +
              '<div>' +
                '<div style="font-weight:700;color:var(--text-primary);">' + escapeHtml(g.name) + '</div>' +
                '<div style="font-size:0.7rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:240px;">' + escapeHtml(g.description || '') + '</div>' +
              '</div>' +
              '<span class="badge badge-info">' + count + ' bài</span>' +
            '</button>'
          );
        }).join('') +
      '</div>';

      dropdown.innerHTML = html;
      dropdown.querySelectorAll('[data-genre-id]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const gid = btn.getAttribute('data-genre-id');
          global.location.href = getGenreDestinationUrl(gid);
        });
      });
    }

    input.addEventListener('focus', function () {
      renderGenreSuggestions(input.value);
      dropdown.classList.add('is-open');
    });

    input.addEventListener('input', function () {
      renderGenreSuggestions(input.value);
      dropdown.classList.add('is-open');
    });

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.focus();
      }
    });
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest('#vf-genre-search-box')) {
      const dd = document.getElementById('vf-genre-search-dropdown');
      if (dd) dd.classList.remove('is-open');
    }
    if (!e.target.closest('.vf-popover-wrap')) {
      document.querySelectorAll('.vf-popover-menu.is-open').forEach(function (m) {
        m.classList.remove('is-open');
      });
    }
  });

  function renderFooter() {
    const footerHost = document.getElementById('app-footer') || document.querySelector('footer.app-footer');
    if (!footerHost) return;

    const auth = global.VanFlowAuth;
    const user = auth ? auth.getCurrentUser() : null;
    const isAuthOnlyPage = AUTH_ONLY_PAGES.indexOf(getCurrentFileName()) !== -1;
    const showFooterAI = Boolean(user) && !isAuthOnlyPage;

    const mode = global.VanFlowAPI ? global.VanFlowAPI.getMode() : 'local-storage';
    const modeLabel = mode === 'json-server' ? 'JSON Server (localhost:3000)' : 'LocalStorage (Offline Ready)';
    const role = auth ? auth.getRoleLabel() : 'Khách';

    footerHost.className = 'app-footer';
    footerHost.innerHTML =
      '<div class="container footer-inner">' +
        '<div><strong>VănFlow</strong> — Nền tảng hỗ trợ dạy và học Ngữ văn THPT (CSE122)</div>' +
        '<div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;">' +
          (showFooterAI ? '<button type="button" class="btn btn-secondary btn-sm vf-inline-btn-icon" id="vf-footer-ai-btn">' + iconSvg('sparkles') + ' Trợ lý AI Ngữ văn</button>' : '') +
          '<span class="badge badge-info vf-inline-btn-icon">' + iconSvg('database') + ' Dữ liệu: ' + escapeHtml(modeLabel) + '</span>' +
          '<span class="badge badge-empty">Vai trò: ' + escapeHtml(role) + '</span>' +
        '</div>' +
      '</div>';

    const aiBtn = document.getElementById('vf-footer-ai-btn');
    if (aiBtn) aiBtn.addEventListener('click', toggleAIDrawer);
  }

  function toggleSidebar() {
    const sidebar = document.getElementById('vf-left-sidebar');
    const backdrop = document.getElementById('vf-left-backdrop');
    const toggleBtn = document.getElementById('vf-sidebar-toggle');
    if (!sidebar) return;

    if (global.innerWidth > 960) {
      const nextCollapsed = document.body.classList.toggle('is-sidebar-collapsed');
      try {
        global.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, nextCollapsed ? '1' : '0');
      } catch (_) {}
      sidebar.classList.remove('is-open');
      if (backdrop) backdrop.classList.remove('is-open');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(!nextCollapsed));
    } else {
      document.body.classList.remove('is-sidebar-collapsed');
      const nextOpen = sidebar.classList.toggle('is-open');
      if (backdrop) backdrop.classList.toggle('is-open', nextOpen);
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(nextOpen));
    }
  }

  global.addEventListener('resize', syncSidebarResponsiveState);

  /* ------------------------------------------------------------------------
     Literature AI Assistant (3-Tier Hybrid: 0ms Local + Open-Meteo + Open AI)
     ------------------------------------------------------------------------ */
  const AI_MODE_STORAGE_KEY = 'vanflow_ai_mode';
  const AI_MODES = {
    'auto-hybrid': {
      label: 'Tự động: Siêu nhanh + AI Trợ lý'
    },
    'offline-rag': {
      label: 'Tra cứu chuẩn SGK: Siêu nhanh, 0 cần mạng'
    }
  };

  const aiChatHistory = [];
  let lastActiveAiUserId = null;
  let activeTypingTimer = null;

  function cancelActiveTyping() {
    if (activeTypingTimer) {
      global.clearInterval(activeTypingTimer);
      activeTypingTimer = null;
    }
  }

  function animateBotReply(botBubble, fullText, msgsContainer) {
    cancelActiveTyping();
    const text = String(fullText || '');
    return new Promise(function (resolve) {
      if (!botBubble) {
        resolve();
        return;
      }
      if (!text) {
        botBubble.textContent = '';
        resolve();
        return;
      }

      botBubble.textContent = 'Đang soạn phản hồi...';
      if (msgsContainer) msgsContainer.scrollTop = msgsContainer.scrollHeight;

      const startTimer = global.setTimeout(function () {
        const len = text.length;
        const targetMs = len <= 120 ? 600 : (len >= 600 ? 1600 : 600 + ((len - 120) / 480) * 1000);
        const totalTicks = Math.max(10, Math.round(targetMs / 16));
        const step = Math.max(1, Math.ceil(len / totalTicks));
        let pos = 0;

        activeTypingTimer = global.setInterval(function () {
          if (!document.body.contains(botBubble)) {
            cancelActiveTyping();
            resolve();
            return;
          }
          pos = Math.min(len, pos + step);
          botBubble.textContent = text.slice(0, pos);
          if (msgsContainer) msgsContainer.scrollTop = msgsContainer.scrollHeight;
          if (pos >= len) {
            cancelActiveTyping();
            resolve();
          }
        }, 16);
      }, 250);

      // Allow cancellation during the 250ms initial pause
      activeTypingTimer = startTimer;
    });
  }

  function getActiveAiUserId() {
    const u = (global.VanFlowAuth && typeof global.VanFlowAuth.getCurrentUser === 'function')
      ? global.VanFlowAuth.getCurrentUser()
      : null;
    return (u && u.id) ? String(u.id) : 'guest';
  }

  function buildAiGreetingText() {
    const u = (global.VanFlowAuth && typeof global.VanFlowAuth.getCurrentUser === 'function')
      ? global.VanFlowAuth.getCurrentUser()
      : null;
    const name = u && u.name ? u.name : 'bạn';
    return 'Chào ' + name + '! Mình là Trợ lý AI VănFlow. Bạn có thể tra cứu nhanh bài tập/tiến độ, xem thời tiết, tính toán hoặc hỏi phân tích tác phẩm & kiến thức phổ thông.';
  }

  function syncAiSessionWithUser() {
    const uid = getActiveAiUserId();
    if (lastActiveAiUserId !== null && lastActiveAiUserId !== uid) {
      cancelActiveTyping();
      aiChatHistory.length = 0;
      const msgs = document.getElementById('vf-ai-messages');
      if (msgs) {
        msgs.innerHTML = '<div class="vf-ai-msg is-bot">' + escapeHtml(buildAiGreetingText()) + '</div>';
      }
    }
    lastActiveAiUserId = uid;
  }

  global.addEventListener('vanflow:auth-changed', function () {
    syncAiSessionWithUser();
  });

  function getSelectedAIMode() {
    try {
      const saved = global.localStorage.getItem(AI_MODE_STORAGE_KEY);
      if (saved && AI_MODES[saved]) return saved;
    } catch (_) {}
    return 'auto-hybrid';
  }

  function setSelectedAIMode(mode) {
    if (!AI_MODES[mode]) return;
    try {
      global.localStorage.setItem(AI_MODE_STORAGE_KEY, mode);
    } catch (_) {}
  }

  function updateAIStatusText(text) {
    const el = document.getElementById('vf-local-ai-status');
    if (el && text) el.textContent = text;
  }

  function getCurrentVietnamDateTimeInfo() {
    const now = new Date();
    const weekdays = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    const pad = function (n) { return String(n).padStart(2, '0'); };
    const dayName = weekdays[now.getDay()];
    const dateStr = pad(now.getDate()) + '/' + pad(now.getMonth() + 1) + '/' + now.getFullYear();
    const timeStr = pad(now.getHours()) + ':' + pad(now.getMinutes());
    return {
      dayName: dayName,
      dateStr: dateStr,
      timeStr: timeStr,
      year: now.getFullYear(),
      fullText: dayName + ', ngày ' + dateStr + ', lúc ' + timeStr + ' (giờ Việt Nam)'
    };
  }

  let puterLoadPromise = null;
  const PUTER_AI_MODELS = ['claude-sonnet-4', 'claude-3-7-sonnet', 'gpt-4o', 'gemini-2.5-flash'];

  function ensurePuterSDK() {
    if (global.puter && global.puter.ai && typeof global.puter.ai.chat === 'function') {
      return Promise.resolve(global.puter);
    }
    if (puterLoadPromise) return puterLoadPromise;

    puterLoadPromise = new Promise(function (resolve, reject) {
      const script = document.createElement('script');
      script.src = 'https://js.puter.com/v2/';
      script.async = true;
      script.onload = function () {
        if (global.puter && global.puter.ai) resolve(global.puter);
        else reject(new Error('Không khởi tạo được Puter AI.'));
      };
      script.onerror = function () {
        puterLoadPromise = null;
        reject(new Error('Không tải được SDK Puter.'));
      };
      document.head.appendChild(script);
    });

    return puterLoadPromise;
  }

  function syncPuterAuthButton() {
    const btn = document.getElementById('vf-ai-auth-btn');
    if (!btn) return;
    const isSignedIn = Boolean(
      global.puter && global.puter.auth && typeof global.puter.auth.isSignedIn === 'function' && global.puter.auth.isSignedIn()
    );
    btn.textContent = isSignedIn ? 'AI đã kết nối' : 'Kết nối AI';
    btn.style.background = isSignedIn ? 'rgba(16, 185, 129, 0.25)' : 'rgba(255, 255, 255, 0.14)';
    btn.style.borderColor = isSignedIn ? 'rgba(16, 185, 129, 0.65)' : 'rgba(255, 255, 255, 0.45)';
  }

  function normalizeVietnamese(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function detectActivePageLiteraryContext() {
    const page = (document.body && document.body.dataset && document.body.dataset.page) || '';
    if (page === 'home') return '';
    const lines = [];
    const selectWorkEl = document.getElementById('vf-work-select');
    if (selectWorkEl && selectWorkEl.value) {
      lines.push('workId đang chọn: ' + selectWorkEl.value);
    }
    const labSceneEl = document.getElementById('vf-lab-scene-title');
    if (labSceneEl && labSceneEl.textContent.trim()) {
      lines.push('Cảnh đang mở trong Phòng thí nghiệm: ' + labSceneEl.textContent.trim());
    }
    const titleEl = document.querySelector('#vf-work-title, #wr-task-title, #se-exam-title');
    if (titleEl && titleEl.textContent.trim() && titleEl.textContent.trim() !== 'Đề bài') {
      lines.push('Tác phẩm/Đề bài đang mở: ' + titleEl.textContent.trim());
    }
    const promptEl = document.querySelector('#wr-task-prompt, #se-prompt-box, #ol-topic');
    if (promptEl) {
      const val = (promptEl.value || promptEl.textContent || '').trim();
      if (val && val.length < 600) lines.push('Nội dung đề: ' + val);
    }
    return lines.join('\n');
  }

  async function findRelevantLiteratureData(userMessage) {
    const normQ = normalizeVietnamese(userMessage);
    const matchedWorks = [];
    const matchedOutlines = [];
    const matchedChars = [];

    if (!global.VanFlowAPI || typeof global.VanFlowAPI.getAll !== 'function') {
      return { works: matchedWorks, outlines: matchedOutlines, characters: matchedChars };
    }

    try {
      const [works, outlines, characters] = await Promise.all([
        global.VanFlowAPI.getAll('works'),
        global.VanFlowAPI.getAll('outlines'),
        global.VanFlowAPI.getAll('characters')
      ]);

      const aliasTable = [
        { keys: ['mi', 'a phu', 'to hoai', 'hong ngai', 'dem tinh mua xuan'], workHint: 'vo chong a phu' },
        { keys: ['trang', 'thi', 'ba cu tu', 'kim lan', 'nan doi'], workHint: 'vo nhat' },
        { keys: ['song', 'xuan quynh'], workHint: 'song' },
        { keys: ['tay tien', 'quang dung', 'song ma'], workHint: 'tay tien' },
        { keys: ['viet bac', 'to huu'], workHint: 'viet bac' },
        { keys: ['dat nuoc', 'nguyen khoa diem'], workHint: 'dat nuoc' },
        { keys: ['song da', 'nguoi lai do', 'nguyen tuan'], workHint: 'nguoi lai do song da' },
        { keys: ['chiec thuyen', 'phung', 'dau', 'nguyen minh chau'], workHint: 'chiec thuyen ngoai xa' },
        { keys: ['hon truong ba', 'da hang thit', 'luu quang vu'], workHint: 'hon truong ba' },
        { keys: ['chi pheo', 'nam cao', 'thi no', 'ba kien', 'chao hanh', 'vu dai'], workHint: 'chi pheo' },
        { keys: ['vu nhu to', 'cuu trung dai', 'dan thiem', 'nguyen huy tuong'], workHint: 'vu nhu to' },
        { keys: ['tuyen ngon doc lap', 'ho chi minh', 'ba dinh'], workHint: 'tuyen ngon doc lap' },
        { keys: ['thoi dai trong thi ca', 'hoai thanh', 'tho moi'], workHint: 'mot thoi dai trong thi ca' },
        { keys: ['trao duyen', 'thuy kieu', 'thuy van', 'kim trong'], workHint: 'trao duyen' },
        { keys: ['chi khi anh hung', 'tu hai'], workHint: 'chi khi anh hung' },
        { keys: ['song huong', 'hoang phu ngoc tuong'], workHint: 'ai da dat ten cho dong song' }
      ];

      let hint = '';
      for (let i = 0; i < aliasTable.length; i++) {
        if (aliasTable[i].keys.some(function (k) { return normQ.indexOf(k) !== -1; })) {
          hint = aliasTable[i].workHint;
          break;
        }
      }

      const selectEl = document.getElementById('vf-work-select') || document.getElementById('ol-work-select');
      const urlWorkId = (new URLSearchParams(global.location.search)).get('workId');
      const activeWorkId = (selectEl && selectEl.value) || urlWorkId || '';

      (works || []).forEach(function (w) {
        const wNorm = normalizeVietnamese(w.title);
        const aNorm = normalizeVietnamese(w.author || '');
        const isCurrentOpen = activeWorkId && w.id === activeWorkId && (
          normQ.indexOf('dang mo') !== -1 ||
          normQ.indexOf('tac pham nay') !== -1 ||
          normQ.indexOf('bai nay') !== -1 ||
          normQ.indexOf('phan tich') !== -1 ||
          normQ.indexOf('tom tat') !== -1
        );
        if (
          isCurrentOpen ||
          (wNorm && normQ.indexOf(wNorm) !== -1) ||
          (aNorm && normQ.indexOf(aNorm) !== -1) ||
          (hint && wNorm.indexOf(hint) !== -1)
        ) {
          if (!matchedWorks.some(function (mw) { return mw.id === w.id; })) {
            matchedWorks.push(w);
          }
        }
      });

      const workIds = matchedWorks.map(function (w) { return w.id; });
      (outlines || []).forEach(function (ol) {
        const olNorm = normalizeVietnamese(ol.title || '');
        if (workIds.indexOf(ol.workId) !== -1 || (hint && olNorm.indexOf(hint) !== -1)) {
          matchedOutlines.push(ol);
        }
      });
      (characters || []).forEach(function (ch) {
        if (workIds.indexOf(ch.workId) !== -1) {
          matchedChars.push(ch);
        }
      });
    } catch (_) {}

    return { works: matchedWorks, outlines: matchedOutlines, characters: matchedChars };
  }

  function formatDeepLiteratureContext(rag) {
    if (!rag || !rag.works || !rag.works.length) return '';
    const blocks = rag.works.map(function (w) {
      const lines = [
        '### Tác phẩm: ' + w.title + ' (' + (w.author || 'SGK Văn học') + ' — ' + (w.period || '') + ')',
        '- Chủ đề cốt lõi: ' + (w.theme || 'Đang cập nhật'),
        '- Tóm tắt: ' + (w.summary || 'Đang cập nhật')
      ];

      const wChars = (rag.characters || []).filter(function (c) { return c.workId === w.id; });
      if (wChars.length) {
        lines.push('- Nhân vật chính: ' + wChars.map(function (c) {
          return c.name + ' (' + c.roleType + ': ' + c.traits + ')';
        }).join('; '));
      }

      const wOutlines = (rag.outlines || []).filter(function (o) { return o.workId === w.id; });
      if (wOutlines.length) {
        const ol = wOutlines[0];
        const secStr = (ol.sections || []).map(function (s) {
          return '[' + s.part + '] ' + s.point + (s.evidenceQuote ? ' (Dẫn chứng: "' + s.evidenceQuote + '")' : '');
        }).join(' | ');
        if (secStr) lines.push('- Dàn ý mẫu (' + (ol.title || '') + '): ' + secStr);
      }

      const scenes = (w.interactiveLab && Array.isArray(w.interactiveLab.scenes)) ? w.interactiveLab.scenes : [];
      if (scenes.length) {
        lines.push('- Các cảnh giải mã Phòng thí nghiệm tâm lý:');
        scenes.forEach(function (sc) {
          const charDeep = (sc.characters || []).map(function (c) {
            return c.name + ' [' + c.surfaceText + ' -> ' + c.innerText + ']';
          }).join('; ');
          const swapStr = sc.detailSwap
            ? ('Giả định: "' + sc.detailSwap.originalLabel + '" <-> "' + sc.detailSwap.alteredLabel + '" => ' + sc.detailSwap.originalConsequence)
            : '';
          const motifStr = sc.motifLink ? ('Motif: ' + sc.motifLink.transformationInsight) : '';
          lines.push('  * ' + sc.title + (charDeep ? ' | ' + charDeep : '') + (swapStr ? ' | ' + swapStr : '') + (motifStr ? ' | ' + motifStr : ''));
        });
      }
      return lines.join('\n');
    });
    return '\nDữ liệu phân tích chuyên sâu từ kho VănFlow:\n' + blocks.join('\n\n');
  }

  async function buildDeterministicLiteratureReply(userMessage) {
    const raw = String(userMessage || '').trim();
    const norm = normalizeVietnamese(raw);
    const currentUser = (global.VanFlowAuth && typeof global.VanFlowAuth.getCurrentUser === 'function')
      ? global.VanFlowAuth.getCurrentUser()
      : null;
    const userName = currentUser && currentUser.name ? currentUser.name : 'bạn';

    if (/^(xin chao|chao|hello|hi|hey|alo|chao ban|chao ad|chao tro ly)[!.?\s]*$/.test(norm)) {
      return (
        'Chào ' + userName + '! Mình có thể hỗ trợ ngay các việc sau:\n' +
        '• Phân tích tác phẩm & nhân vật trong chương trình Ngữ văn THPT (VD: Vợ chồng A Phủ, Vợ nhặt, Tây Tiến, Sóng, Đất Nước...)\n' +
        '• Lập dàn ý chi tiết 3 phần (Mở bài – Thân bài – Kết bài)\n' +
        '• Gợi ý mở bài gián tiếp, kết bài nâng cao và công thức trả lời câu hỏi Đọc hiểu – Biện pháp tu từ.\n\n' +
        'Bạn đang cần làm đề bài hay tác phẩm nào?'
      );
    }

    if (norm.indexOf('ban la ai') !== -1 || norm.indexOf('lam duoc gi') !== -1) {
      return (
        'Mình là Trợ lý AI Ngữ văn tích hợp trên VănFlow. ' +
        'Bạn chỉ cần gõ tên tác phẩm, tên nhân vật hoặc dán trực tiếp đề bài, mình sẽ trích xuất luận điểm, dẫn chứng và dàn ý chuẩn để bạn chèn thẳng vào bài viết.'
      );
    }

    if (norm.indexOf('mo bai') !== -1) {
      return (
        '2 mẫu Mở bài gián tiếp dễ áp dụng cho mọi đề Nghị luận văn học:\n\n' +
        '1. Đi từ quy luật sáng tạo nghệ thuật:\n' +
        '"Văn học chân chính không bao giờ là những trang giấy vô hồn mà luôn là tiếng nói thiết tha cất lên từ nhịp đập trái tim người nghệ sĩ trước cuộc đời. Với ngòi bút giàu tính nhân văn, [Tên tác giả] đã khắc họa thành công [Vấn đề nghị luận] trong tác phẩm [Tên tác phẩm], để lại dư âm sâu lắng trong lòng người đọc."\n\n' +
        '2. Đi từ đề tài / sức sống tác phẩm:\n' +
        '"Thời gian có thể phủ bụi lên nhiều giá trị, nhưng những tác phẩm viết về con người và khát vọng sống thì luôn giữ nguyên sức lay động. Tiêu biểu cho mạch nguồn ấy là [Tên tác phẩm] của [Tên tác giả], đặc biệt qua [Vấn đề nghị luận]."'
      );
    }

    if (norm.indexOf('tu tu') !== -1 || norm.indexOf('doc hieu') !== -1) {
      return (
        'Công thức 3 bước ăn trọn điểm câu hỏi Biện pháp tu từ (Đọc hiểu):\n\n' +
        '• Bước 1 — Gọi tên & Chỉ rõ từ ngữ/hình ảnh: Nêu chính xác biện pháp (so sánh, ẩn dụ, điệp ngữ, liệt kê, nhân hóa...) kèm trích dẫn từ ngữ trong ngữ liệu.\n' +
        '• Bước 2 — Tác dụng nghệ thuật (Hình thức): Làm câu thơ/câu văn giàu hình ảnh, sinh động, tạo nhịp điệu hài hòa, tăng sức gợi hình gợi cảm.\n' +
        '• Bước 3 — Tác dụng nội dung (Chủ đề & Thái độ tác giả): Nhấn mạnh điều gì? Qua đó thể hiện tình cảm, thái độ gì của tác giả (trân trọng, ngợi ca, xót xa hay phê phán)?'
      );
    }

    if (norm.indexOf('mi') !== -1 && (norm.indexOf('mua xuan') !== -1 || norm.indexOf('tam ly') !== -1 || norm.indexOf('vo chong a phu') !== -1)) {
      return (
        'Dàn ý phân tích diễn biến tâm lý nhân vật Mị trong đêm tình mùa xuân ("Vợ chồng A Phủ" — Tô Hoài):\n\n' +
        '1. Mở bài:\n' +
        '• Giới thiệu Tô Hoài (nhà văn có vốn hiểu biết sâu sắc về phong tục tập quán miền núi Tây Bắc) và truyện ngắn "Vợ chồng A Phủ" (1952).\n' +
        '• Nêu vấn đề: Sức sống tiềm tàng và khát vọng tự do mãnh liệt của Mị trong đêm tình mùa xuân ở Hồng Ngài.\n\n' +
        '2. Thân bài:\n' +
        '• Khái quát hoàn cảnh trước đêm tình: Mị bị bắt về làm dâu gạt nợ, sống lùi lũi như con rùa nuôi trong xó cửa, tê liệt ý thức về thời gian.\n' +
        '• Tác nhân đánh thức tâm hồn Mị: Không khí mùa xuân rực rỡ sắc màu (váy hoa phơi trên mỏm đá), men rượu ngày Tết uống ực từng bát và tiếng sáo gọi bạn tình thiết tha ngoài đầu núi.\n' +
        '• Diễn biến tâm lý & hành động: Mị nhớ lại quá khứ tươi đẹp, ý thức mình vẫn còn trẻ ("Mị trẻ lắm. Mị vẫn còn trẻ. Mị muốn đi chơi"), xắn mỡ bỏ thêm vào đĩa đèn cho sáng, quấn lại tóc và với tay lấy chiếc váy hoa.\n' +
        '• Bi kịch bị trói đứng & sự phản kháng âm thầm: Bị A Sử trói đứng vào cột nhà bằng cả thúng sợi đay nhưng tâm hồn Mị vẫn bay theo tiếng sáo ("Mị vùng bước đi").\n\n' +
        '3. Kết bài:\n' +
        '• Khẳng định nghệ thuật miêu tả tâm lý tinh tế của Tô Hoài và giá trị nhân đạo sâu sắc của tác phẩm.'
      );
    }

    if (norm.indexOf('hom nay') !== -1 && (norm.indexOf('thu may') !== -1 || norm.indexOf('ngay may') !== -1 || norm.indexOf('ngay bao nhieu') !== -1 || norm.indexOf('may gio') !== -1 || norm.indexOf('nam nao') !== -1 || norm.indexOf('nam may') !== -1)) {
      const dt = getCurrentVietnamDateTimeInfo();
      return 'Hôm nay là ' + dt.fullText + '.';
    }
    if (norm.indexOf('may gio') !== -1 || norm.indexOf('gio hien tai') !== -1 || norm.indexOf('thoi gian hien tai') !== -1) {
      const dt = getCurrentVietnamDateTimeInfo();
      return 'Bây giờ là ' + dt.timeStr + ' (' + dt.dayName + ', ngày ' + dt.dateStr + ').';
    }

    // Basic math & percentage calculation (0ms)
    const pctMatch = norm.match(/(\d+(?:[.,]\d+)?)\s*%\s*(?:cua|x|\*)\s*(\d+(?:[.,]\d+)?)/);
    if (pctMatch) {
      const p = Number(pctMatch[1].replace(',', '.'));
      const base = Number(pctMatch[2].replace(',', '.'));
      if (!Number.isNaN(p) && !Number.isNaN(base)) {
        const res = (p / 100) * base;
        return p + '% của ' + base.toLocaleString('vi-VN') + ' = ' + Number(res.toFixed(4)).toLocaleString('vi-VN');
      }
    }
    const mathMatch = raw.match(/(?:^|\s)([\d\s+\-*/().]{3,})(?:\s|$|\?)/);
    if (mathMatch && /[+\-*/]/.test(mathMatch[1]) && /\d/.test(mathMatch[1]) && !/[a-zA-Z]/.test(mathMatch[1])) {
      try {
        const expr = mathMatch[1].trim();
        if (/^[\d\s+\-*/().]+$/.test(expr)) {
          const val = Function('"use strict";return (' + expr + ')')();
          if (typeof val === 'number' && Number.isFinite(val)) {
            return 'Kết quả phép tính ' + expr + ' = ' + Number(val.toFixed(4)).toLocaleString('vi-VN');
          }
        }
      } catch (_) {}
    }

    // Emotional / casual daily chat (0ms)
    if (norm.indexOf('buon ngu') !== -1 || norm.indexOf('muon ngu') !== -1) {
      return 'Nếu thấy buồn ngủ rồi thì bạn nên nghỉ ngơi hoặc chợp mắt 15–20 phút để đầu óc tỉnh táo lại nhé. Khi nào khỏe hơn quay lại ôn tiếp cùng mình!';
    }
    if (norm.indexOf('met') !== -1 || norm.indexOf('chan') !== -1 || norm.indexOf('cang thang') !== -1 || norm.indexOf('stress') !== -1) {
      return 'Học tập liên tục dễ bị mệt và căng thẳng lắm. Bạn thử đứng dậy hít thở sâu, uống một ngụm nước mát và thư giãn 5 phút rồi mình cùng giải quyết tiếp từng phần nhỏ nhé!';
    }
    if (norm.indexOf('cam on') !== -1 || norm.indexOf('thanks') !== -1 || norm.indexOf('thank you') !== -1) {
      return 'Không có gì đâu ' + userName + '! Rất vui được đồng hành cùng bạn trên VănFlow. Cần hỗ trợ gì thêm cứ nhắn mình nhé!';
    }
    if (norm.indexOf('tam biet') !== -1 || /\bbye\b/.test(norm)) {
      return 'Tạm biệt ' + userName + '! Chúc bạn học tập thật hiệu quả và giữ gìn sức khỏe nhé.';
    }

    // Instant personal account / tasks / progress lookup (0ms)
    const accountKeys = ['bai tap', 'han nop', 'deadline', 'kiem tra', 'diem so', 'tien do', 'dang doc', 'tac pham nao', 'dan y cua toi'];
    if (accountKeys.some(function (k) { return norm.indexOf(k) !== -1; })) {
      const rawCtx = await buildUserAccountContext();
      return rawCtx.replace(
        'Dữ liệu tài khoản đang đăng nhập (cập nhật thời gian thực):',
        'Tổng hợp tình hình học tập & bài tập hiện tại của ' + userName + ':'
      );
    }

    const rag = await findRelevantLiteratureData(raw);
    if (rag.works.length > 0) {
      const parts = rag.works.map(function (w) {
        let block =
          'Tác phẩm: ' + w.title + ' — Tác giả: ' + (w.author || 'SGK Văn học') + '\n' +
          '• Chủ đề cốt lõi: ' + (w.theme || 'Đang cập nhật') + '\n' +
          '• Giá trị nội dung & nghệ thuật: ' + (w.summary || 'Đang cập nhật');
        return block;
      });

      if (rag.outlines.length > 0) {
        rag.outlines.forEach(function (ol) {
          const secText = (ol.sections || []).map(function (s) { return '[' + s.part + '] ' + s.point; }).join(' | ');
          parts.push('Gợi ý dàn ý từ hệ thống (' + (ol.title || '') + '):\n' + (ol.body || secText));
        });
      }

      return parts.join('\n\n') + '\n\nBạn muốn mình triển khai chi tiết luận điểm nào từ tác phẩm trên?';
    }

    if (getSelectedAIMode() === 'offline-rag') {
      return (
        'Hiện đang ở chế độ Tra cứu Offline (hỗ trợ 0ms dữ liệu tài khoản, 14 tác phẩm SGK, ngày giờ và tính toán cơ bản). ' +
        'Để hỏi mọi chủ đề mở rộng hoặc phân tích chuyên sâu hơn, hãy chọn chế độ "Tự động: Siêu nhanh + AI Trợ lý" ở menu phía trên khi có mạng!'
      );
    }
    return (
      'Kết nối tới máy chủ AI mở rộng đang tạm gián đoạn, mình đang hỗ trợ nhanh bằng dữ liệu nội bộ ' +
      '(bài tập, tiến độ 14 tác phẩm SGK, ngày giờ và tính toán cơ bản). Bạn thử gửi lại sau vài giây nhé!'
    );
  }

  function tryInstantRoute1Reply(userMessage) {
    const raw = String(userMessage || '').trim();
    const norm = normalizeVietnamese(raw);
    if (/^(xin chao|chao|hello|hi|hey|alo|chao ban|chao ad|chao tro ly)[!.?\s]*$/.test(norm)) return true;
    if (norm.indexOf('ban la ai') !== -1 || norm.indexOf('lam duoc gi') !== -1) return true;
    if (norm.indexOf('mo bai') !== -1 || norm.indexOf('tu tu') !== -1 || norm.indexOf('doc hieu') !== -1) return true;
    if (norm.indexOf('buon ngu') !== -1 || norm.indexOf('muon ngu') !== -1 || norm.indexOf('met') !== -1 || norm.indexOf('chan') !== -1 || norm.indexOf('cang thang') !== -1 || norm.indexOf('stress') !== -1 || norm.indexOf('cam on') !== -1 || norm.indexOf('thanks') !== -1 || norm.indexOf('thank you') !== -1 || norm.indexOf('tam biet') !== -1 || /\bbye\b/.test(norm)) return true;
    if (norm.indexOf('hom nay') !== -1 && (norm.indexOf('thu may') !== -1 || norm.indexOf('ngay may') !== -1 || norm.indexOf('ngay bao nhieu') !== -1 || norm.indexOf('may gio') !== -1 || norm.indexOf('nam nao') !== -1 || norm.indexOf('nam may') !== -1)) return true;
    if (norm.indexOf('may gio') !== -1 || norm.indexOf('gio hien tai') !== -1 || norm.indexOf('thoi gian hien tai') !== -1) return true;
    if (/(\d+(?:[.,]\d+)?)\s*%\s*(?:cua|x|\*)\s*(\d+(?:[.,]\d+)?)/.test(norm)) return true;
    const mathMatch = raw.match(/(?:^|\s)([\d\s+\-*/().]{3,})(?:\s|$|\?)/);
    if (mathMatch && /[+\-*/]/.test(mathMatch[1]) && /\d/.test(mathMatch[1]) && !/[a-zA-Z]/.test(mathMatch[1])) return true;
    const accountKeys = ['bai tap', 'han nop', 'deadline', 'kiem tra', 'diem so', 'tien do', 'dang doc', 'tac pham nao', 'dan y cua toi'];
    if (accountKeys.some(function (k) { return norm.indexOf(k) !== -1; })) return true;
    return false;
  }

  function translateWeatherCode(code) {
    const c = Number(code);
    if (c === 0) return 'Trời quang, nắng đẹp';
    if (c === 1 || c === 2) return 'Ít mây, có nắng nhẹ';
    if (c === 3) return 'Nhiều mây, âm u';
    if (c === 45 || c === 48) return 'Có sương mù';
    if (c >= 51 && c <= 57) return 'Mưa phùn nhẹ';
    if (c >= 61 && c <= 67) return 'Có mưa vừa đến mưa to';
    if (c >= 80 && c <= 82) return 'Mưa rào rải rác';
    if (c >= 95) return 'Có dông, sấm chớp';
    return 'Thời tiết ôn hòa';
  }

  async function fetchRealtimeWeatherReply(userMessage) {
    const raw = String(userMessage || '').trim();
    const norm = normalizeVietnamese(raw);
    let placeName = 'Hà Nội';
    let lat = 21.0285;
    let lon = 105.8542;

    const cityMatch = raw.match(/(?:o|tai|khu vuc|thanh pho|tinh)\s+([A-Za-zÀ-ỹ\s]{2,30}?)(?:\s+(?:hom nay|ngay mai|bay gio|the nao|ra sao)|\?|$)/i);
    const extractedCity = cityMatch && cityMatch[1] ? cityMatch[1].trim() : '';

    if (extractedCity && normalizeVietnamese(extractedCity) !== 'day') {
      try {
        const geoRes = await global.fetch('https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(extractedCity) + '&count=1&language=vi&format=json');
        if (geoRes.ok) {
          const geoData = await geoRes.json();
          if (geoData && geoData.results && geoData.results[0]) {
            lat = geoData.results[0].latitude;
            lon = geoData.results[0].longitude;
            placeName = geoData.results[0].name || extractedCity;
          }
        }
      } catch (_) {}
    } else if (typeof navigator !== 'undefined' && navigator.geolocation && norm.indexOf('ha noi') === -1) {
      try {
        const pos = await new Promise(function (resolve, reject) {
          const t = global.setTimeout(function () { reject(new Error('timeout')); }, 2500);
          navigator.geolocation.getCurrentPosition(function (p) {
            global.clearTimeout(t);
            resolve(p);
          }, function (err) {
            global.clearTimeout(t);
            reject(err);
          }, { timeout: 2500 });
        });
        if (pos && pos.coords) {
          lat = pos.coords.latitude;
          lon = pos.coords.longitude;
          placeName = 'Vị trí hiện tại của bạn';
        }
      } catch (_) {}
    }

    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FHo_Chi_Minh&forecast_days=1';
    const resp = await global.fetch(url);
    if (!resp.ok) throw new Error('Không lấy được dữ liệu thời tiết.');
    const data = await resp.json();
    const cur = data.current || {};
    const daily = data.daily || {};
    const tMax = daily.temperature_2m_max ? daily.temperature_2m_max[0] : '—';
    const tMin = daily.temperature_2m_min ? daily.temperature_2m_min[0] : '—';
    const rainProb = daily.precipitation_probability_max ? daily.precipitation_probability_max[0] : 0;

    return (
      'Thời tiết hiện tại tại ' + placeName + ':\n' +
      '• Trạng thái: ' + translateWeatherCode(cur.weather_code) + '\n' +
      '• Nhiệt độ: ' + cur.temperature_2m + '°C (Cảm giác như ' + cur.apparent_temperature + '°C) • Trong ngày: ' + tMin + '°C – ' + tMax + '°C\n' +
      '• Độ ẩm: ' + cur.relative_humidity_2m + '% • Gió: ' + cur.wind_speed_10m + ' km/h • Khả năng mưa: ' + rainProb + '%'
    );
  }

  async function buildUserAccountContext() {
    const auth = global.VanFlowAuth;
    const api = global.VanFlowAPI;
    const user = auth && typeof auth.getCurrentUser === 'function' ? auth.getCurrentUser() : null;
    if (!user) {
      return 'Dữ liệu tài khoản đang đăng nhập:\n- Vai trò: Khách (chưa đăng nhập).';
    }

    const safeAll = async function (col) {
      try {
        return api && typeof api.getAll === 'function' ? await api.getAll(col) : [];
      } catch (_) {
        return [];
      }
    };

    const role = String(user.role || 'student').toLowerCase();
    const classCodes = Array.isArray(user.classCodes) ? user.classCodes : [];
    const lines = [
      'Dữ liệu tài khoản đang đăng nhập (cập nhật thời gian thực):',
      '- Họ tên: ' + (user.name || user.username || 'Người dùng'),
      '- Email: ' + (user.email || 'Chưa cập nhật'),
      '- Vai trò: ' + (role === 'admin' ? 'Quản trị viên (Admin)' : role === 'teacher' ? 'Giáo viên' : 'Học sinh'),
      '- Lớp / Mã lớp: ' + (user.class || 'Chưa có') + ' (' + (classCodes.length ? classCodes.join(', ') : 'Chưa tham gia lớp nào') + ')'
    ];

    if (user.essayAvg != null) {
      lines.push('- Điểm viết trung bình hồ sơ: ' + user.essayAvg + '/10');
    }

    try {
      const notifs = await getUnifiedNotifications();
      const unreadCount = (notifs || []).filter(function (n) { return !n.isRead; }).length;
      lines.push('- Thông báo chưa đọc: ' + unreadCount + ' / ' + (notifs || []).length);
    } catch (_) {}

    const [tasks, submissions, outlines, quizResults, works] = await Promise.all([
      safeAll('writingTasks'),
      safeAll('essaySubmissions'),
      safeAll('outlines'),
      safeAll('quizResults'),
      safeAll('works')
    ]);

    const nowMs = Date.now();
    if (role === 'student') {
      const myTasks = (tasks || []).filter(function (t) {
        return auth && typeof auth.taskMatchesUserClasses === 'function'
          ? auth.taskMatchesUserClasses(t, user)
          : false;
      });
      const mySubs = (submissions || []).filter(function (s) { return s.studentId === user.id; });
      const myOutlines = (outlines || []).filter(function (o) { return o.createdBy === user.id; });
      const myQuizzes = (quizResults || []).filter(function (q) { return q.studentId === user.id; });

      lines.push('- Bài tập & Kiểm tra của lớp (' + myTasks.length + '):');
      if (myTasks.length === 0) {
        lines.push('  + Hiện chưa có bài tập hoặc đề kiểm tra nào trong lớp của bạn.');
      } else {
        myTasks.slice(0, 12).forEach(function (t) {
          const kind = (t.taskType === 'midterm' || t.taskType === 'final' || t.type === 'exam') ? 'Kiểm tra' : 'Luyện viết';
          const sub = mySubs.find(function (s) { return s.taskId === t.id; });
          let statusStr = '';
          if (sub && sub.status === 'graded' && sub.scores && sub.scores.total != null) {
            statusStr = 'Đã chấm (' + sub.scores.total + '/10' + (sub.teacherFeedback ? ' — Nhận xét: ' + sub.teacherFeedback : '') + ')';
          } else if (sub && sub.status !== 'draft') {
            statusStr = 'Đã nộp (chờ chấm)';
          } else {
            const dlMs = parseDeadlineMs(t.deadline);
            if (!Number.isNaN(dlMs)) {
              const diffH = Math.round((dlMs - nowMs) / 3600000);
              statusStr = diffH >= 0 ? ('Chưa nộp (còn ~' + diffH + ' giờ)') : 'Chưa nộp (đã quá hạn)';
            } else {
              statusStr = 'Chưa nộp';
            }
          }
          lines.push('  + [' + kind + '] ' + (t.title || 'Bài tập') + ' | Lớp: ' + (t.classCode || t.classTarget || 'Chung') + ' | Hạn: ' + formatDateTimeVN(t.deadline) + ' | ' + statusStr);
        });
      }

      lines.push('- Số dàn ý cá nhân đã lưu: ' + myOutlines.length + ' | Số lượt Quiz đã làm: ' + myQuizzes.length);

      const preloaded = { works: works, outlines: outlines, quizResults: quizResults, essaySubmissions: submissions, writingTasks: tasks };
      const activeReads = [];
      let completedWorksCount = 0;
      for (let i = 0; i < (works || []).length; i++) {
        const w = works[i];
        let sec = 0;
        let scr = 0;
        try {
          sec = Number(global.localStorage.getItem('vanflow_read_seconds_' + user.id + '_' + w.id) || 0);
          scr = Number(global.localStorage.getItem('vanflow_scroll_pct_' + user.id + '_' + w.id) || 0);
        } catch (_) {}
        const labP = getWorkLabProgress(user.id, w);
        const totalP = await calculateWorkProgress(user.id, w.id, preloaded);
        if (totalP.total >= 100) completedWorksCount++;
        if (sec > 0 || scr > 0 || labP.completedActions > 0 || totalP.total > 0) {
          activeReads.push(w.title + ': ' + totalP.total + '% (Đọc ' + sec + '/120s, Cuộn ' + scr + '%, Lab ' + labP.completedActions + '/' + labP.totalActions + ')');
        }
      }
      lines.push('- Tiến độ 14 tác phẩm: Đã hoàn thành ' + completedWorksCount + '/' + (works || []).length + ' tác phẩm.');
      if (activeReads.length) {
        lines.push('  + Đang học: ' + activeReads.slice(0, 6).join(' ; '));
      }
    } else if (role === 'teacher') {
      const teacherClasses = (auth && typeof auth.getTeacherClasses === 'function')
        ? await auth.getTeacherClasses(user.id)
        : [];
      const myCodes = teacherClasses.map(function (c) { return String(c.code || '').trim().toUpperCase(); }).filter(Boolean);
      const myTasks = (tasks || []).filter(function (t) {
        if (t.teacherId === user.id) return true;
        if (!myCodes.length || !t.classCode) return false;
        const tCodes = String(t.classCode).split(',').map(function (s) { return s.trim().toUpperCase(); }).filter(Boolean);
        return tCodes.some(function (tc) { return myCodes.indexOf(tc) !== -1; });
      });
      const myTaskIds = {};
      myTasks.forEach(function (t) { myTaskIds[t.id] = true; });
      const pendingSubs = (submissions || []).filter(function (s) {
        return s.status === 'submitted' && myTaskIds[s.taskId];
      });
      lines.push('- Số lớp phụ trách: ' + teacherClasses.length + ' | Số đề bài đã giao: ' + myTasks.length);
      lines.push('- Số bài nộp thuộc lớp phụ trách đang chờ chấm: ' + pendingSubs.length);
    } else if (role === 'admin') {
      const users = await safeAll('users');
      lines.push('- Tổng tài khoản hệ thống: ' + users.length);
      lines.push('- Tổng tác phẩm: ' + (works || []).length + ' | Tổng đề bài: ' + (tasks || []).length + ' | Tổng bài nộp: ' + (submissions || []).length);
    }

    return lines.join('\n');
  }

  async function askLiteratureAI(userMessage, onStreamToken) {
    syncAiSessionWithUser();
    const mode = getSelectedAIMode();
    const norm = normalizeVietnamese(userMessage);
    const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;

    // Tier 1: Instant 0ms local answers
    if (tryInstantRoute1Reply(userMessage)) {
      const instant = await buildDeterministicLiteratureReply(userMessage);
      aiChatHistory.push({ role: 'user', content: userMessage });
      aiChatHistory.push({ role: 'assistant', content: instant });
      if (aiChatHistory.length > 8) aiChatHistory.splice(0, aiChatHistory.length - 8);
      return instant;
    }

    // Tier 2: Realtime Weather via Open-Meteo (both modes when online)
    const weatherKeys = ['thoi tiet', 'nhiet do', 'troi mua', 'troi nang', 'du bao thoi tiet'];
    if (isOnline && weatherKeys.some(function (k) { return norm.indexOf(k) !== -1; })) {
      try {
        updateAIStatusText('Đang tra cứu thời tiết Open-Meteo...');
        const weatherReply = await fetchRealtimeWeatherReply(userMessage);
        updateAIStatusText(mode === 'offline-rag' ? 'Tra cứu chuẩn SGK' : 'AI Trợ lý • Sẵn sàng');
        aiChatHistory.push({ role: 'user', content: userMessage });
        aiChatHistory.push({ role: 'assistant', content: weatherReply });
        if (aiChatHistory.length > 8) aiChatHistory.splice(0, aiChatHistory.length - 8);
        return weatherReply;
      } catch (_) {}
    }

    aiChatHistory.push({ role: 'user', content: userMessage });
    if (aiChatHistory.length > 8) aiChatHistory.splice(0, aiChatHistory.length - 8);

    // Tier 3: Puter.js v2 Multi-model Fallback + Streaming
    if (mode === 'auto-hybrid' && isOnline) {
      try {
        updateAIStatusText('Đang tải Puter AI...');
        const puter = await ensurePuterSDK();
        syncPuterAuthButton();

        if (puter.auth && typeof puter.auth.isSignedIn === 'function' && !puter.auth.isSignedIn()) {
          updateAIStatusText('Đang mở cửa sổ đăng nhập Puter (chỉ cần 1 lần)...');
          try {
            await puter.auth.signIn();
            syncPuterAuthButton();
          } catch (_) {
            syncPuterAuthButton();
            updateAIStatusText('Chưa kết nối Puter AI');
            const authHint = 'Bạn đã đóng cửa sổ đăng nhập Puter. Khi cần dùng AI viết văn & giải đáp nâng cao, hãy bấm nút "Kết nối AI" trên thanh tiêu đề nhé (các tính năng tra cứu nhanh 0ms và thời tiết vẫn hoạt động bình thường).';
            aiChatHistory.push({ role: 'assistant', content: authHint });
            return authHint;
          }
          if (!puter.auth.isSignedIn()) {
            updateAIStatusText('Chưa kết nối Puter AI');
            const authHint2 = 'Bạn chưa hoàn tất đăng nhập Puter. Hãy bấm nút "Kết nối AI" ở góc trên để kích hoạt AI nâng cao, hoặc tiếp tục dùng tra cứu nhanh 0ms.';
            aiChatHistory.push({ role: 'assistant', content: authHint2 });
            return authHint2;
          }
        }

        const [rag, userCtx] = await Promise.all([
          findRelevantLiteratureData(userMessage),
          buildUserAccountContext()
        ]);
        const pageCtx = detectActivePageLiteraryContext();
        const ragText = formatDeepLiteratureContext(rag);
        const dtInfo = getCurrentVietnamDateTimeInfo();

        const systemInstruction =
          'Thời gian thực hiện tại: ' + dtInfo.fullText + '.\n' +
          'Bạn là Trợ lý AI thông minh trên nền tảng học Văn học VănFlow. ' +
          'Khi người dùng hỏi về Ngữ văn THPT, tác phẩm, tâm lý nhân vật, hoặc bài tập/tiến độ cá nhân, hãy phân tích sâu sắc, bám sát Dữ liệu phân tích chuyên sâu từ kho VănFlow và Dữ liệu tài khoản đang đăng nhập bên dưới. ' +
          'Khi người dùng hỏi các câu hỏi cơ bản ngoài việc học (kiến thức phổ thông, dịch thuật Anh-Việt, mẹo đời sống, công nghệ, trò chuyện thông thường), hãy trả lời tự nhiên, ngắn gọn, chính xác bằng tiếng Việt mà không từ chối máy móc.' +
          '\n\n' + userCtx +
          ragText +
          (pageCtx ? '\nNgữ cảnh trang đang mở:\n' + pageCtx : '');

        const messages = [{ role: 'system', content: systemInstruction }].concat(
          aiChatHistory.map(function (m) {
            return { role: m.role, content: m.content };
          })
        );

        for (let i = 0; i < PUTER_AI_MODELS.length; i++) {
          const modelName = PUTER_AI_MODELS[i];
          try {
            updateAIStatusText('Đang kết nối ' + modelName + '...');
            const response = await puter.ai.chat(messages, {
              model: modelName,
              stream: true
            });

            let fullText = '';
            if (response && typeof response[Symbol.asyncIterator] === 'function') {
              for await (const part of response) {
                const piece = (part && part.text) ? part.text : (typeof part === 'string' ? part : '');
                if (piece) {
                  fullText += piece;
                  if (typeof onStreamToken === 'function') onStreamToken(fullText);
                }
              }
            } else if (response && response.message && response.message.content) {
              fullText = String(response.message.content);
              if (fullText && typeof onStreamToken === 'function') onStreamToken(fullText);
            } else if (typeof response === 'string') {
              fullText = response;
              if (fullText && typeof onStreamToken === 'function') onStreamToken(fullText);
            }

            if (fullText.trim()) {
              updateAIStatusText(modelName + ' • Sẵn sàng');
              aiChatHistory.push({ role: 'assistant', content: fullText.trim() });
              return fullText.trim();
            }
          } catch (_) {
            // Try next fallback model
          }
        }
      } catch (_) {
        updateAIStatusText('Chế độ tra cứu ngữ liệu chuẩn');
      }
    }

    const fallbackReply = await buildDeterministicLiteratureReply(userMessage);
    aiChatHistory.push({ role: 'assistant', content: fallbackReply });
    return fallbackReply;
  }

  function getRoleAIChips(role) {
    if (role === 'teacher') {
      return [
        { label: 'Bài nộp chờ chấm của lớp', prompt: 'Bài nộp nào của lớp tôi đang chờ chấm điểm?' },
        { label: 'Thống kê tiến độ lớp phụ trách', prompt: 'Thống kê tiến độ học tập của lớp tôi đang phụ trách' },
        { label: 'Gợi ý câu hỏi thảo luận tác phẩm đang mở', prompt: 'Gợi ý 3 câu hỏi thảo luận chuyên sâu cho tác phẩm đang mở' },
        { label: 'Thời tiết hôm nay', prompt: 'Thời tiết hôm nay thế nào?' }
      ];
    }
    if (role === 'admin') {
      return [
        { label: 'Đề xuất cảnh đang chờ duyệt', prompt: 'Hiện có bao nhiêu đề xuất cảnh tương tác đang chờ QTV duyệt?' },
        { label: 'Tổng quan tài khoản & lớp học', prompt: 'Cho tôi báo cáo tổng quan tài khoản và lớp học trên VănFlow' },
        { label: 'Thời tiết hôm nay', prompt: 'Thời tiết hôm nay thế nào?' }
      ];
    }
    return [
      { label: 'Bài tập & hạn nộp của tôi', prompt: 'Bài tập và hạn nộp của tôi hiện tại thế nào?' },
      { label: 'Tiến độ đọc 14 tác phẩm', prompt: 'Tiến độ đọc 14 tác phẩm của tôi hiện tại ra sao?' },
      { label: 'Thời tiết hôm nay', prompt: 'Thời tiết hôm nay thế nào?' },
      { label: 'Phân tích tác phẩm đang mở', prompt: 'Phân tích sâu tác phẩm đang mở theo các lớp tâm lý' }
    ];
  }

  function renderAIChips(drawer) {
    const chipsBox = drawer ? drawer.querySelector('.vf-ai-chips') : document.querySelector('#vf-ai-drawer .vf-ai-chips');
    if (!chipsBox) return;
    const role = global.VanFlowAuth ? global.VanFlowAuth.getCurrentRole() : 'student';
    const chips = getRoleAIChips(role);
    chipsBox.innerHTML = chips.map(function (c) {
      return '<button type="button" class="vf-ai-chip" data-ai-prompt="' + escapeHtml(c.prompt) + '">' + escapeHtml(c.label) + '</button>';
    }).join('');
    chipsBox.querySelectorAll('[data-ai-prompt]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        const input = document.getElementById('vf-ai-input');
        if (!input) return;
        input.value = chip.getAttribute('data-ai-prompt');
        const form = document.getElementById('vf-ai-form');
        if (form) form.dispatchEvent(new Event('submit'));
      });
    });
  }

  function ensureAIDrawer() {
    let drawer = document.getElementById('vf-ai-drawer');
    if (drawer) {
      syncAiSessionWithUser();
      renderAIChips(drawer);
      return drawer;
    }

    lastActiveAiUserId = getActiveAiUserId();
    const currentMode = getSelectedAIMode();
    const modeOptionsHtml = Object.keys(AI_MODES).map(function (id) {
      return '<option value="' + escapeHtml(id) + '"' + (id === currentMode ? ' selected' : '') + '>' + escapeHtml(AI_MODES[id].label) + '</option>';
    }).join('');

    drawer = document.createElement('aside');
    drawer.id = 'vf-ai-drawer';
    drawer.className = 'vf-ai-drawer';
    drawer.setAttribute('aria-label', 'Trợ lý AI Ngữ văn');
    drawer.style.cssText = 'position:fixed;top:0;right:0;bottom:0;height:100dvh;max-height:100dvh;display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;z-index:1200;';

    drawer.innerHTML =
      '<div class="vf-ai-header" style="flex-shrink:0;padding:0.85rem 1rem;flex-direction:column;align-items:stretch;gap:0.45rem;">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">' +
          '<div style="min-width:0;">' +
            '<div class="vf-inline-btn-icon" style="font-weight:700;font-size:0.95rem;line-height:1.3;">' + iconSvg('sparkles') + ' Trợ lý AI Ngữ văn VănFlow</div>' +
            '<div style="font-size:0.72rem;opacity:0.92;" id="vf-local-ai-status">Sẵn sàng hỗ trợ 3 tuyến thông minh</div>' +
          '</div>' +
          '<button type="button" class="modal-close" id="vf-ai-close" style="color:#fff;flex-shrink:0;">&times;</button>' +
        '</div>' +
        '<div style="display:flex;gap:0.35rem;align-items:center;">' +
          '<select id="vf-local-ai-model-select" style="flex:1;min-width:0;padding:0.28rem 0.45rem;border-radius:6px;border:1px solid rgba(255,255,255,0.35);background:rgba(0,0,0,0.22);color:#fff;font-size:0.74rem;">' +
            modeOptionsHtml +
          '</select>' +
          '<button type="button" class="btn btn-outline btn-sm" id="vf-ai-auth-btn" style="color:#fff;border-color:rgba(255,255,255,0.45);font-size:0.72rem;padding:0.22rem 0.55rem;white-space:nowrap;">Kết nối AI</button>' +
          '<button type="button" class="btn btn-outline btn-sm" id="vf-local-ai-clear" style="color:#fff;border-color:rgba(255,255,255,0.45);font-size:0.72rem;padding:0.22rem 0.55rem;white-space:nowrap;">Làm mới</button>' +
        '</div>' +
      '</div>' +
      '<div class="vf-ai-messages" id="vf-ai-messages" style="flex:1;min-height:0;overflow-y:auto;">' +
        '<div class="vf-ai-msg is-bot">' + escapeHtml(buildAiGreetingText()) + '</div>' +
      '</div>' +
      '<div class="vf-ai-chips"></div>' +
      '<div id="vf-ai-validation-msg" class="vf-ai-validation" hidden></div>' +
      '<form class="vf-ai-form" id="vf-ai-form" novalidate>' +
        '<input type="text" class="form-control" id="vf-ai-input" placeholder="Nhập câu hỏi Văn học, bài tập, thời tiết hoặc kiến thức..." autocomplete="off" />' +
        '<button type="submit" class="btn btn-primary btn-sm vf-inline-btn-icon" id="vf-ai-send">' + iconSvg('send') + ' Gửi</button>' +
      '</form>';

    document.body.appendChild(drawer);

    document.getElementById('vf-ai-close').addEventListener('click', toggleAIDrawer);

    syncPuterAuthButton();
    const authBtn = document.getElementById('vf-ai-auth-btn');
    if (authBtn) {
      authBtn.addEventListener('click', async function () {
        try {
          updateAIStatusText('Đang mở cửa sổ đăng nhập Puter...');
          const puter = await ensurePuterSDK();
          if (puter.auth && typeof puter.auth.signIn === 'function' && !puter.auth.isSignedIn()) {
            await puter.auth.signIn();
          }
          syncPuterAuthButton();
          updateAIStatusText('AI đã kết nối • Sẵn sàng');
        } catch (_) {
          syncPuterAuthButton();
          updateAIStatusText('Chưa kết nối Puter AI');
        }
      });
    }

    document.getElementById('vf-local-ai-model-select').addEventListener('change', function (e) {
      setSelectedAIMode(e.target.value);
      updateAIStatusText(e.target.value === 'offline-rag' ? 'Tra cứu chuẩn SGK (0ms)' : 'Tự động: Siêu nhanh + AI Trợ lý');
    });

    document.getElementById('vf-local-ai-clear').addEventListener('click', function () {
      cancelActiveTyping();
      aiChatHistory.length = 0;
      const msgs = document.getElementById('vf-ai-messages');
      if (msgs) {
        msgs.innerHTML = '<div class="vf-ai-msg is-bot">Đã làm mới cuộc trò chuyện. Bạn muốn hỏi tiếp về tác phẩm hay đề bài nào?</div>';
      }
    });

    renderAIChips(drawer);

    function saveAiSnippetToUserNotes(contentToSave, promptQuestion) {
      const targetInput = document.getElementById('outline-body-input') || document.querySelector('main textarea:not([disabled]):not([readonly])');
      if (targetInput) {
        targetInput.value = (targetInput.value ? targetInput.value + '\n\n' : '') + contentToSave;
        targetInput.dispatchEvent(new Event('input'));
      }
      const auth = global.VanFlowAuth;
      const curUser = auth ? auth.getCurrentUser() : null;
      const roleKey = (curUser && curUser.role) ? curUser.role : 'guest';
      const uid = (curUser && curUser.id) ? curUser.id : 'guest';
      const notesStorageKey = 'vanflow_notes_' + roleKey + '_' + uid;
      try {
        const rawNotes = global.localStorage.getItem(notesStorageKey);
        const list = rawNotes ? JSON.parse(rawNotes) : [];
        const arr = Array.isArray(list) ? list : [];
        arr.unshift({
          id: 'ai-note-' + Date.now(),
          title: 'Gợi ý Trợ lý AI: ' + String(promptQuestion || '').slice(0, 48),
          content: contentToSave,
          createdAt: new Date().toISOString()
        });
        global.localStorage.setItem(notesStorageKey, JSON.stringify(arr.slice(0, 30)));
      } catch (_) {}
      toast(targetInput ? 'Đã chèn vào khung soạn thảo & lưu vào Sổ tay cá nhân!' : 'Đã lưu gợi ý AI vào Sổ tay cá nhân (Hồ sơ)!', 'success');
    }

    document.getElementById('vf-ai-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      const input = document.getElementById('vf-ai-input');
      const sendBtn = document.getElementById('vf-ai-send');
      const msgs = document.getElementById('vf-ai-messages');
      const valBox = document.getElementById('vf-ai-validation-msg');
      const q = input.value.trim();

      if (!q || q.length < 2) {
        if (valBox) {
          valBox.textContent = 'Vui lòng nhập câu hỏi hoặc chủ đề cụ thể (tối thiểu 2 ký tự).';
          valBox.hidden = false;
        }
        input.focus();
        return;
      }
      if (valBox) {
        valBox.textContent = '';
        valBox.hidden = true;
      }

      const userBubble = document.createElement('div');
      userBubble.className = 'vf-ai-msg is-user';
      userBubble.textContent = q;
      msgs.appendChild(userBubble);
      input.value = '';
      msgs.scrollTop = msgs.scrollHeight;

      const botBubble = document.createElement('div');
      botBubble.className = 'vf-ai-msg is-bot';
      botBubble.textContent = 'Đang kiểm tra & xử lý dữ liệu...';
      msgs.appendChild(botBubble);
      msgs.scrollTop = msgs.scrollHeight;
      sendBtn.disabled = true;

      try {
        let didStream = false;
        const reply = await askLiteratureAI(q, function (partialText) {
          didStream = true;
          botBubble.textContent = partialText;
          msgs.scrollTop = msgs.scrollHeight;
        });
        if (!didStream) {
          await animateBotReply(botBubble, reply, msgs);
        } else {
          botBubble.textContent = reply;
        }

        const trimmedReply = typeof reply === 'string' ? reply.trim() : '';
        const isErrorReply = /^(?:đã xảy ra lỗi|không thể kết nối|bạn đã đóng cửa sổ đăng nhập|bạn chưa hoàn tất đăng nhập)/i.test(trimmedReply);
        if (trimmedReply && !isErrorReply && document.body.contains(botBubble)) {
          const resultTextNode = document.createElement('div');
          resultTextNode.className = 'vf-ai-result-text';
          resultTextNode.textContent = reply;
          botBubble.textContent = '';
          botBubble.appendChild(resultTextNode);

          const explainBox = document.createElement('div');
          explainBox.className = 'vf-ai-explain-box';
          const modeLabel = getSelectedAIMode() === 'offline-rag' ? 'Kho ngữ liệu chuẩn VănFlow (Offline RAG)' : 'Đối chiếu ngữ liệu 14 tác phẩm, cảnh tâm lý & hồ sơ tài khoản';
          explainBox.innerHTML = '<strong>Giải thích cơ sở gợi ý:</strong> Tổng hợp từ ' + escapeHtml(modeLabel) + '. Bạn có thể chấp nhận lưu ngay, chỉnh sửa lại hoặc từ chối.';
          botBubble.appendChild(explainBox);

          const editArea = document.createElement('textarea');
          editArea.className = 'form-textarea vf-ai-edit-area';
          editArea.value = reply;
          editArea.hidden = true;
          botBubble.appendChild(editArea);

          const actionRow = document.createElement('div');
          actionRow.className = 'vf-ai-action-row';

          const acceptBtn = document.createElement('button');
          acceptBtn.type = 'button';
          acceptBtn.className = 'btn btn-primary btn-sm';
          acceptBtn.textContent = 'Chấp nhận & Lưu';

          const editBtn = document.createElement('button');
          editBtn.type = 'button';
          editBtn.className = 'btn btn-outline btn-sm';
          editBtn.textContent = 'Chỉnh sửa';

          const rejectBtn = document.createElement('button');
          rejectBtn.type = 'button';
          rejectBtn.className = 'btn btn-ghost btn-sm';
          rejectBtn.textContent = 'Từ chối';

          acceptBtn.addEventListener('click', function () {
            const finalContent = (!editArea.hidden ? editArea.value.trim() : reply) || reply;
            resultTextNode.textContent = finalContent;
            editArea.hidden = true;
            saveAiSnippetToUserNotes(finalContent, q);
            actionRow.innerHTML = '<span class="badge badge-graded">Đã chấp nhận &amp; lưu</span>';
          });

          editBtn.addEventListener('click', function () {
            const opening = editArea.hidden;
            editArea.hidden = !opening;
            editBtn.textContent = opening ? 'Thu gọn sửa' : 'Chỉnh sửa';
            if (opening) editArea.focus();
          });

          rejectBtn.addEventListener('click', function () {
            editArea.hidden = true;
            botBubble.classList.add('is-rejected');
            actionRow.innerHTML = '<span class="badge badge-empty">Đã từ chối gợi ý</span>';
            toast('Đã bỏ qua gợi ý từ AI.', 'info', 1600);
          });

          actionRow.appendChild(acceptBtn);
          actionRow.appendChild(editBtn);
          actionRow.appendChild(rejectBtn);
          botBubble.appendChild(actionRow);
        }
      } finally {
        sendBtn.disabled = false;
        msgs.scrollTop = msgs.scrollHeight;
      }
    });

    return drawer;
  }

  function toggleAIDrawer() {
    const drawer = ensureAIDrawer();
    const isOpen = drawer.classList.toggle('is-open');
    document.body.classList.toggle('is-ai-drawer-open', isOpen);
    if (isOpen) {
      const inp = document.getElementById('vf-ai-input');
      if (inp) inp.focus();
    }
  }

  function openAIDrawer() {
    const drawer = ensureAIDrawer();
    drawer.classList.add('is-open');
    document.body.classList.add('is-ai-drawer-open');
    const inp = document.getElementById('vf-ai-input');
    if (inp) inp.focus();
  }

  document.addEventListener('focusin', function (e) {
    if (global.innerWidth <= 768 && e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
      document.body.classList.add('is-mobile-input-focused');
    }
  });
  document.addEventListener('focusout', function (e) {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
      global.setTimeout(function () {
        const active = document.activeElement;
        if (!active || (active.tagName !== 'INPUT' && active.tagName !== 'TEXTAREA')) {
          document.body.classList.remove('is-mobile-input-focused');
        }
      }, 80);
    }
  });
  global.addEventListener('resize', function () {
    const si = document.getElementById('vf-genre-search-input');
    if (si) si.placeholder = global.innerWidth <= 640 ? 'Tìm kiếm...' : 'Tìm kiếm theo thể loại...';
  });

  global.toggleAIDrawer = toggleAIDrawer;
  global.openAIDrawer = openAIDrawer;

  document.addEventListener('click', function (e) {
    const btn = e.target.closest('button, a');
    if (!btn) return;
    if (
      btn.matches('[data-open-ai], [data-ai-trigger], #vf-hero-ai-btn, #hero-ai-btn') ||
      (btn.closest('.app-main') && btn.textContent.indexOf('Hỏi Trợ lý AI') !== -1)
    ) {
      e.preventDefault();
      openAIDrawer();
    }
  });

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
          '<p class="page-desc">' + escapeHtml(customMessage || 'Hệ thống đang đồng bộ dữ liệu từ máy chủ.') + '</p>' +
        '</div>'
      );
    }

    if (state === 'empty') {
      return (
        '<div class="state-panel state-empty" data-vf-state-overlay>' +
          '<div class="state-panel-icon" aria-hidden="true">' + iconSvg('bookOpen') + '</div>' +
          '<span class="badge badge-empty" style="margin-bottom:0.75rem;">Không có dữ liệu</span>' +
          '<h3>Chưa có dữ liệu hiển thị</h3>' +
          '<p class="page-desc">' + escapeHtml(customMessage || 'Hiện tại chưa có dữ liệu khớp với bộ lọc hiện tại.') + '</p>' +
          '<div style="margin-top:1.25rem;">' +
            '<button type="button" class="btn btn-outline btn-sm" data-vf-restore-normal>Khôi phục hiển thị</button>' +
          '</div>' +
        '</div>'
      );
    }

    return (
      '<div class="state-panel state-error" data-vf-state-overlay>' +
        '<div class="state-panel-icon" aria-hidden="true">' + iconSvg('alert') + '</div>' +
        '<span class="badge badge-error" style="margin-bottom:0.75rem;">Lỗi kết nối</span>' +
        '<h3>Không thể tải dữ liệu</h3>' +
        '<p class="page-desc">' + escapeHtml(customMessage || 'Đã xảy ra sự cố khi truy vấn dữ liệu.') + '</p>' +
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
    if (existingOverlay) existingOverlay.remove();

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
     Demo State Switcher (Floating Bottom Toolbar)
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
        '<span class="vf-inline-btn-icon">' + iconSvg('settings') + ' Demo Tools</span>' +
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
          clearRedirectState();
          toast(
            user
              ? 'Đã chuyển sang vai trò ' + global.VanFlowAuth.getRoleLabel(role) + ' (' + user.name + ').'
              : 'Đã chuyển về chế độ Khách.',
            'success'
          );
          global.location.href = getHomeIndexUrl();
        } catch (err) {
          toast(err.message, 'error');
        }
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
    if (badge) badge.textContent = roleLabel;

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
    if (!enforceDefaultLoginGate()) return;

    if (global.VanFlowAPI && typeof global.VanFlowAPI.detectServer === 'function') {
      await global.VanFlowAPI.detectServer();
    }
    await renderHeader();
    renderFooter();
    renderDemoSwitcher();
    await checkAndAnnounceUpdate();
  }

  global.addEventListener('vanflow:auth-changed', function () {
    renderHeader();
    renderFooter();
    syncSwitcherState();
    const drawer = document.getElementById('vf-ai-drawer');
    if (drawer) renderAIChips(drawer);
  });
  global.addEventListener('vanflow:notifications-updated', function () {
    renderHeader();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAppShell);
  } else {
    initAppShell();
  }

  function getWorkLabProgress(userId, work) {
    const scenes = (work && work.interactiveLab && Array.isArray(work.interactiveLab.scenes))
      ? work.interactiveLab.scenes
      : [];
    const expectedKeys = [];
    scenes.forEach(function (sc, sIdx) {
      const chars = Array.isArray(sc.characters) ? sc.characters : [];
      chars.forEach(function (_, cIdx) {
        expectedKeys.push('scene_' + sIdx + '_xray_' + cIdx);
      });
      if (sc.detailSwap) {
        expectedKeys.push('scene_' + sIdx + '_toggle_0');
      }
      if (sc.motifLink) {
        expectedKeys.push('scene_' + sIdx + '_motif_0');
      }
    });

    const totalActions = expectedKeys.length;
    if (!userId || !work || !work.id || totalActions === 0) {
      return { completedActions: 0, totalActions: totalActions, interactionRatio: 0 };
    }

    let actObj = {};
    try {
      const rawAct = global.localStorage.getItem('vanflow_lab_actions_' + userId + '_' + work.id);
      if (rawAct) actObj = JSON.parse(rawAct) || {};
    } catch (_) { }

    let completedActions = 0;
    expectedKeys.forEach(function (k) {
      if (actObj[k]) completedActions++;
    });

    const interactionRatio = Math.min(1, completedActions / totalActions);
    return {
      completedActions: completedActions,
      totalActions: totalActions,
      interactionRatio: interactionRatio
    };
  }

  async function calculateWorkProgress(userId, workId, preloaded) {
    if (!userId || !workId) {
      return { total: 0, readingPct: 0, labPct: 0, outlinePct: 0, assessmentPct: 0, readSeconds: 0, isTwoMinDone: false };
    }

    let readSeconds = 0;
    try {
      readSeconds = Math.max(0, Number(global.localStorage.getItem('vanflow_read_seconds_' + userId + '_' + workId) || 0));
    } catch (_) { }

    const isTwoMinDone = readSeconds >= 120;
    const readingPct = isTwoMinDone ? 20 : 0;

    let worksList = preloaded && preloaded.works;
    let outlines = preloaded && preloaded.outlines;
    let quizResults = preloaded && preloaded.quizResults;
    let essaySubmissions = preloaded && preloaded.essaySubmissions;
    let writingTasks = preloaded && preloaded.writingTasks;

    if (global.VanFlowAPI && typeof global.VanFlowAPI.getAll === 'function') {
      try {
        const fetches = await Promise.all([
          worksList ? Promise.resolve(worksList) : global.VanFlowAPI.getAll('works'),
          outlines ? Promise.resolve(outlines) : global.VanFlowAPI.getAll('outlines'),
          quizResults ? Promise.resolve(quizResults) : global.VanFlowAPI.getAll('quizResults'),
          essaySubmissions ? Promise.resolve(essaySubmissions) : global.VanFlowAPI.getAll('essaySubmissions'),
          writingTasks ? Promise.resolve(writingTasks) : global.VanFlowAPI.getAll('writingTasks')
        ]);
        worksList = fetches[0] || [];
        outlines = fetches[1] || [];
        quizResults = fetches[2] || [];
        essaySubmissions = fetches[3] || [];
        writingTasks = fetches[4] || [];
      } catch (_) {
        worksList = worksList || [];
        outlines = outlines || [];
        quizResults = quizResults || [];
        essaySubmissions = essaySubmissions || [];
        writingTasks = writingTasks || [];
      }
    }

    const workObj = (preloaded && preloaded.work) || (worksList || []).find(function (w) { return w.id === workId; }) || { id: workId };
    const labProg = getWorkLabProgress(userId, workObj);
    const labPct = isTwoMinDone ? Math.round(labProg.interactionRatio * 30) : 0;

    const hasOutline = (outlines || []).some(function (o) {
      return o.workId === workId && o.createdBy === userId;
    });
    const outlinePct = hasOutline ? 20 : 0;

    const hasQuiz = (quizResults || []).some(function (q) {
      return q.workId === workId && q.studentId === userId;
    });
    const taskWorkMap = {};
    (writingTasks || []).forEach(function (t) { taskWorkMap[t.id] = t.workId; });
    const hasEssay = (essaySubmissions || []).some(function (s) {
      return s.studentId === userId && s.status !== 'draft' && taskWorkMap[s.taskId] === workId;
    });
    const assessmentPct = (hasQuiz || hasEssay) ? 30 : 0;

    const total = Math.min(100, readingPct + labPct + outlinePct + assessmentPct);
    return {
      total: total,
      readingPct: readingPct,
      labPct: labPct,
      outlinePct: outlinePct,
      assessmentPct: assessmentPct,
      readSeconds: readSeconds,
      isTwoMinDone: isTwoMinDone
    };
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
    openChangelogModal: openChangelogModal,
    toggleAIDrawer: toggleAIDrawer,
    openAIDrawer: openAIDrawer,
    askLiteratureAI: askLiteratureAI,
    getUnifiedNotifications: getUnifiedNotifications,
    markNotificationAsRead: markNotificationAsRead,
    markAllNotificationsAsRead: markAllNotificationsAsRead,
    getNotificationPreferences: getNotificationPreferences,
    saveNotificationPreferences: saveNotificationPreferences,
    getWorkLabProgress: getWorkLabProgress,
    calculateWorkProgress: calculateWorkProgress,
    getSceneProposals: getSceneProposals,
    saveSceneProposals: saveSceneProposals,
    getApprovedScenesMap: getApprovedScenesMap,
    saveApprovedSceneOverride: saveApprovedSceneOverride,
    mergeApprovedScenesIntoWork: mergeApprovedScenesIntoWork,
    getPublicNotifications: getPublicNotifications,
    pushPublicNotification: pushPublicNotification,
    escapeHtml: escapeHtml
  };
})(window);