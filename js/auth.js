/**
 * VănFlow Authentication & RBAC Layer (js/auth.js)
 * Manages currentUser in localStorage, role-based access guards,
 * and 1-click quick login for Guest, Student, Teacher, and Admin.
 */
(function (global) {
  'use strict';

  const AUTH_STORAGE_KEY = 'vanflow_current_user';

  const ROLE_LABELS = {
    guest: 'Khách',
    student: 'Học sinh',
    teacher: 'Giáo viên',
    admin: 'Quản trị viên'
  };

  function getBasePath() {
    if (document.body && document.body.dataset && document.body.dataset.basePath) {
      return document.body.dataset.basePath.replace(/\/+$/, '');
    }
    return '.';
  }

  function resolvePath(relativePath) {
    const base = getBasePath();
    const cleanTarget = String(relativePath || '').replace(/^\/+/, '');
    return base + '/' + cleanTarget;
  }

  function sanitizeUser(user) {
    if (!user) return null;
    const copy = Object.assign({}, user);
    delete copy.password;
    return copy;
  }

  function getCurrentUser() {
    try {
      const raw = global.localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.id ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function setCurrentUser(user) {
    const safeUser = sanitizeUser(user);
    try {
      if (safeUser) {
        global.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(safeUser));
      } else {
        global.localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch (err) {
      console.warn('[VanFlowAuth] Cannot persist user session:', err);
    }
    global.dispatchEvent(new CustomEvent('vanflow:auth-changed', { detail: { user: safeUser } }));
    return safeUser;
  }

  async function login(email, password) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '');

    if (!cleanEmail || !cleanPass) {
      throw new Error('Vui lòng nhập đầy đủ email và mật khẩu.');
    }

    const users = await global.VanFlowAPI.getAll('users');
    const matched = users.find(function (u) {
      return String(u.email || '').toLowerCase() === cleanEmail;
    });

    if (!matched || String(matched.password) !== cleanPass) {
      throw new Error('Email hoặc mật khẩu không chính xác.');
    }

    if (matched.status === 'disabled') {
      throw new Error('Tài khoản của bạn đã bị vô hiệu hóa. Vui lòng liên hệ Quản trị viên.');
    }

    return setCurrentUser(matched);
  }

  function logout() {
    return setCurrentUser(null);
  }

  async function quickLogin(role) {
    const targetRole = String(role || 'guest').toLowerCase();
    if (targetRole === 'guest') {
      logout();
      return null;
    }

    let users = [];
    if (global.VanFlowAPI && typeof global.VanFlowAPI.getAll === 'function') {
      users = await global.VanFlowAPI.getAll('users');
    }

    const found = users.find(function (u) {
      return u.role === targetRole && u.status !== 'disabled';
    });

    if (!found) {
      throw new Error('Không tìm thấy tài khoản mẫu đang hoạt động cho vai trò: ' + targetRole);
    }

    return setCurrentUser(found);
  }

  function getCurrentRole() {
    const user = getCurrentUser();
    return user && user.role ? user.role : 'guest';
  }

  function getRoleLabel(role) {
    return ROLE_LABELS[role || getCurrentRole()] || 'Khách';
  }

  function hasRole(allowedRoles) {
    if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) {
      return true;
    }
    const user = getCurrentUser();
    if (user && user.status === 'disabled') {
      return false;
    }
    const currentRole = user ? user.role : 'guest';
    return allowedRoles.indexOf(currentRole) !== -1;
  }

  /**
   * Guards the current page. Redirects to pages/403.html when role does not match.
   * Usage: VanFlowAuth.requireRole(['student'])
   */
  function requireRole(allowedRoles, options) {
    const opts = options || {};
    const user = getCurrentUser();

    if (user && user.status === 'disabled') {
      logout();
      if (!opts.silent) {
        global.location.href = resolvePath('pages/403.html?reason=disabled');
      }
      return false;
    }

    if (!hasRole(allowedRoles)) {
      if (!opts.silent) {
        const target = opts.redirectTo || resolvePath('pages/403.html');
        global.location.href = target;
      }
      return false;
    }

    return true;
  }

  global.VanFlowAuth = {
    AUTH_STORAGE_KEY: AUTH_STORAGE_KEY,
    ROLE_LABELS: ROLE_LABELS,
    getBasePath: getBasePath,
    resolvePath: resolvePath,
    getCurrentUser: getCurrentUser,
    setCurrentUser: setCurrentUser,
    getCurrentRole: getCurrentRole,
    getRoleLabel: getRoleLabel,
    login: login,
    logout: logout,
    quickLogin: quickLogin,
    hasRole: hasRole,
    requireRole: requireRole
  };
})(window);
