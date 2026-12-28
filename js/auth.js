/**
 * VănFlow Authentication, Profile & Classroom RBAC Layer (js/auth.js)
 * Preserves all existing endpoints/paths while adding:
 * - 2-letter avatar initials from last two words (e.g., Nguyễn Minh Anh -> MA)
 * - Online/Busy/Offline presence tracking & account metadata
 * - Profile updates (avatar upload, bio, password, saved quotes)
 * - Class invite code joining & teacher classroom isolation
 * - Default login gate enforcement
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

  const PRESENCE_LABELS = {
    online: 'Trực tuyến',
    busy: 'Đang bận học/chấm bài',
    offline: 'Ngoại tuyến'
  };

  const AVATAR_PALETTE = [
    '#C2410C', '#0F766E', '#1D4ED8', '#7C3AED',
    '#B45309', '#BE123C', '#047857', '#334155'
  ];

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

  /**
   * Takes the first letter of the LAST TWO WORDS in a Vietnamese name.
   * Example: "Nguyễn Minh Anh" -> "MA", "Nguyễn Đăng Thành Nam" -> "TN"
   */
  function getAvatarInitials(fullName) {
    const clean = String(fullName || '').trim().replace(/\s+/g, ' ');
    if (!clean) return 'VF';
    const parts = clean.split(' ');
    if (parts.length === 1) {
      return parts[0].slice(0, 2).toUpperCase();
    }
    const secondLast = parts[parts.length - 2];
    const last = parts[parts.length - 1];
    return (secondLast.charAt(0) + last.charAt(0)).toUpperCase();
  }

  function getAvatarColor(fullName) {
    const str = String(fullName || 'VanFlow');
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
  }

  function renderAvatarHTML(user, sizePx) {
    const size = sizePx || 36;
    const name = (user && user.name) || 'Khách';
    const initials = getAvatarInitials(name);
    const bg = getAvatarColor(name);
    const presence = (user && user.presence) || (user ? 'online' : 'offline');

    if (user && user.avatar) {
      return (
        '<span class="vf-avatar-wrap" style="position:relative;display:inline-flex;width:' + size + 'px;height:' + size + 'px;">' +
          '<img src="' + user.avatar + '" alt="' + name + '" style="width:100%;height:100%;border-radius:50%;object-fit:cover;border:1px solid var(--border-subtle);" />' +
          '<span class="vf-presence-dot vf-presence-' + presence + '" title="' + (PRESENCE_LABELS[presence] || '') + '"></span>' +
        '</span>'
      );
    }

    return (
      '<span class="vf-avatar-wrap" style="position:relative;display:inline-flex;align-items:center;justify-content:center;width:' + size + 'px;height:' + size + 'px;border-radius:50%;background:' + bg + ';color:#fff;font-weight:700;font-size:' + Math.round(size * 0.38) + 'px;letter-spacing:0.5px;flex-shrink:0;">' +
        initials +
        '<span class="vf-presence-dot vf-presence-' + presence + '" title="' + (PRESENCE_LABELS[presence] || '') + '"></span>' +
      '</span>'
    );
  }

  function normalizeUserSession(parsed) {
    if (!parsed || !parsed.id) return null;
    const norm = (global.VanFlowAPI && typeof global.VanFlowAPI.normalizeClassText === 'function')
      ? global.VanFlowAPI.normalizeClassText
      : function (s) {
          return String(s || '')
            .replace(/VF-12A1/g, 'VF-12A1').replace(/VF-12A2/g, 'VF-12A2').replace(/VF-12A3/g, 'VF-12A3').replace(/VF-11A1/g, 'VF-11A1')
            .replace(/\b12A1\b/g, '12A1').replace(/\b12A2\b/g, '12A2').replace(/\b12A3\b/g, '12A3').replace(/\b11A1\b/g, '11A1');
        };
    let changed = false;
    if (typeof parsed.class === 'string') {
      const nc = norm(parsed.class);
      if (nc !== parsed.class) { parsed.class = nc; changed = true; }
    }
    if (Array.isArray(parsed.classCodes)) {
      const nArr = parsed.classCodes.map(norm);
      if (nArr.join(',') !== parsed.classCodes.join(',')) { parsed.classCodes = nArr; changed = true; }
    }
    if (changed) {
      try { global.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(parsed)); } catch (_) {}
    }
    return parsed;
  }

  function getCurrentUser() {
    try {
      const raw = global.localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return normalizeUserSession(parsed);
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

  async function syncUserRecord(userId, patch) {
    if (!global.VanFlowAPI || typeof global.VanFlowAPI.update !== 'function') return null;
    try {
      const updated = await global.VanFlowAPI.update('users', userId, patch);
      const current = getCurrentUser();
      if (current && current.id === userId && updated) {
        setCurrentUser(updated);
      }
      return updated;
    } catch (err) {
      console.warn('[VanFlowAuth] Sync user record skipped:', err);
      return null;
    }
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

    const nowIso = new Date().toISOString();
    const updated = await syncUserRecord(matched.id, {
      presence: 'online',
      lastLoginAt: nowIso
    });

    return setCurrentUser(updated || Object.assign({}, matched, { presence: 'online', lastLoginAt: nowIso }));
  }

  function logout() {
    const current = getCurrentUser();
    if (current && current.id) {
      syncUserRecord(current.id, { presence: 'offline' });
    }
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

    const nowIso = new Date().toISOString();
    const updated = await syncUserRecord(found.id, {
      presence: 'online',
      lastLoginAt: nowIso
    });

    return setCurrentUser(updated || Object.assign({}, found, { presence: 'online', lastLoginAt: nowIso }));
  }

  async function setPresence(presenceStatus) {
    const valid = ['online', 'busy', 'offline'];
    const nextStatus = valid.indexOf(presenceStatus) !== -1 ? presenceStatus : 'online';
    const current = getCurrentUser();
    if (!current) return null;
    const updated = await syncUserRecord(current.id, { presence: nextStatus });
    if (!updated) {
      current.presence = nextStatus;
      return setCurrentUser(current);
    }
    return sanitizeUser(updated);
  }

  async function updateUserProfile(userId, updates) {
    const users = await global.VanFlowAPI.getAll('users');
    const target = users.find(function (u) { return u.id === userId; });
    if (!target) {
      throw new Error('Không tìm thấy hồ sơ người dùng.');
    }

    const cleanPatch = Object.assign({}, updates);
    if (cleanPatch.newPassword) {
      if (cleanPatch.oldPassword && String(target.password) !== String(cleanPatch.oldPassword)) {
        throw new Error('Mật khẩu hiện tại không chính xác.');
      }
      cleanPatch.password = String(cleanPatch.newPassword);
    }
    delete cleanPatch.oldPassword;
    delete cleanPatch.newPassword;

    const updated = await global.VanFlowAPI.update('users', userId, cleanPatch);
    const current = getCurrentUser();
    if (current && current.id === userId) {
      setCurrentUser(updated);
    }
    return sanitizeUser(updated);
  }

  /**
   * Format user.class label from user.classCodes and classes list
   */
  async function computeClassLabelFromCodes(classCodes, role) {
    if (role === 'admin') return 'Ban Quản Trị';
    const codes = Array.isArray(classCodes) ? classCodes.filter(Boolean) : [];
    if (!codes.length) return 'Chưa có';
    try {
      const classes = await global.VanFlowAPI.getAll('classes');
      const names = codes.map(function (code) {
        const up = String(code).trim().toUpperCase();
        const cls = classes.find(function (c) { return String(c.code || '').toUpperCase() === up; });
        return cls ? (cls.name || up.replace(/^VF-/, '')) : up.replace(/^VF-/, '');
      });
      return names.join(', ');
    } catch (_) {
      return codes.map(function (c) { return String(c).replace(/^VF-/, ''); }).join(', ');
    }
  }

  /**
   * Strict classroom matcher: compares user.classCodes array against comma-separated task.classCode.
   * Never compares user.class string.
   */
  function taskMatchesUserClasses(task, user) {
    if (!task || !user) return false;
    const userCodes = Array.isArray(user.classCodes)
      ? user.classCodes.map(function (c) { return String(c || '').trim().toUpperCase(); }).filter(Boolean)
      : [];
    if (!userCodes.length) return false;
    const taskCodes = String(task.classCode || '')
      .split(',')
      .map(function (s) { return s.trim().toUpperCase(); })
      .filter(Boolean);
    return taskCodes.some(function (tc) { return userCodes.indexOf(tc) !== -1; });
  }

  function clearStudentExamSessions(userId) {
    try {
      const keysToRemove = [];
      for (let i = 0; i < global.localStorage.length; i++) {
        const k = global.localStorage.key(i);
        if (k && (k.indexOf('vanflow_exam_' + userId) === 0 || k === 'vanflow_active_exam_' + userId)) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach(function (k) { global.localStorage.removeItem(k); });
    } catch (_) { /* ignore */ }
  }

  /**
   * Student joins a teacher's class using an invite code (e.g., VF-12A1)
   */
  async function joinClassByCode(inviteCode) {
    const code = String(inviteCode || '').trim().toUpperCase();
    if (!code) {
      throw new Error('Vui lòng nhập mã lớp do Giáo viên cung cấp.');
    }

    const current = getCurrentUser();
    if (!current || current.role !== 'student') {
      throw new Error('Chỉ tài khoản Học sinh mới có thể tham gia lớp bằng mã mời.');
    }

    const classes = await global.VanFlowAPI.getAll('classes');
    const matchedClass = classes.find(function (c) {
      return String(c.code || '').toUpperCase() === code && c.status !== 'archived' && c.status !== 'locked';
    });

    if (!matchedClass) {
      throw new Error('Mã lớp "' + code + '" không tồn tại, đã khóa hoặc đã đóng.');
    }

    const users = await global.VanFlowAPI.getAll('users');
    const fullUser = users.find(function (u) { return u.id === current.id; }) || current;
    const existingCodes = Array.isArray(fullUser.classCodes) ? fullUser.classCodes.slice() : [];

    if (existingCodes.indexOf(code) !== -1) {
      throw new Error('Bạn đã tham gia lớp ' + matchedClass.name + ' rồi.');
    }

    existingCodes.push(code);
    const updatedClassText = await computeClassLabelFromCodes(existingCodes, fullUser.role);

    const updatedUser = await global.VanFlowAPI.update('users', current.id, {
      classCodes: existingCodes,
      class: updatedClassText
    });

    setCurrentUser(updatedUser);
    return matchedClass;
  }

  /**
   * Student leaves a class (or Admin removes student from class).
   * Updates classCodes, resets class to "Chưa có" if empty, clears active exam sessions, preserves essaySubmissions.
   */
  async function leaveClassByCode(inviteCode, targetUserId) {
    const code = String(inviteCode || '').trim().toUpperCase();
    const current = getCurrentUser();
    const uid = targetUserId || (current && current.id);
    if (!uid || !code) throw new Error('Thiếu thông tin lớp hoặc tài khoản.');

    const users = await global.VanFlowAPI.getAll('users');
    const fullUser = users.find(function (u) { return u.id === uid; });
    if (!fullUser) throw new Error('Không tìm thấy tài khoản.');

    const nextCodes = (Array.isArray(fullUser.classCodes) ? fullUser.classCodes : [])
      .filter(function (c) { return String(c || '').trim().toUpperCase() !== code; });
    const nextClass = await computeClassLabelFromCodes(nextCodes, fullUser.role);

    const updatedUser = await global.VanFlowAPI.update('users', uid, {
      classCodes: nextCodes,
      class: nextClass
    });

    clearStudentExamSessions(uid);
    if (current && current.id === uid) {
      setCurrentUser(updatedUser);
    }
    return sanitizeUser(updatedUser);
  }

  /**
   * Returns only classes managed by the given teacher
   */
  async function getTeacherClasses(teacherId) {
    const classes = await global.VanFlowAPI.getAll('classes');
    return classes.filter(function (c) {
      return c.teacherId === teacherId;
    });
  }

  /**
   * Classroom isolation: Teacher only sees students enrolled in their own classes
   */
  async function getStudentsForTeacher(teacherId) {
    const myClasses = await getTeacherClasses(teacherId);
    const myCodes = myClasses.map(function (c) { return String(c.code || '').toUpperCase(); });
    const users = await global.VanFlowAPI.getAll('users');

    return users.filter(function (u) {
      if (u.role !== 'student') return false;
      const studentCodes = Array.isArray(u.classCodes) ? u.classCodes : [];
      return studentCodes.some(function (code) {
        return myCodes.indexOf(String(code).toUpperCase()) !== -1;
      });
    }).map(sanitizeUser);
  }

  function getCurrentRole() {
    const user = getCurrentUser();
    return user && user.role ? user.role : 'guest';
  }

  function getRoleLabel(role) {
    return ROLE_LABELS[role || getCurrentRole()] || 'Khách';
  }

  function getPresenceLabel(presence) {
    return PRESENCE_LABELS[presence || 'offline'] || 'Ngoại tuyến';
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
   * Default login gate: redirects unauthenticated visitors to login.html
   */
  function requireAuth(options) {
    const opts = options || {};
    const user = getCurrentUser();
    if (!user || user.status === 'disabled') {
      if (user && user.status === 'disabled') logout();
      if (!opts.silent) {
        global.location.href = opts.redirectTo || resolvePath('pages/login.html');
      }
      return false;
    }
    return true;
  }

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
    PRESENCE_LABELS: PRESENCE_LABELS,
    getBasePath: getBasePath,
    resolvePath: resolvePath,
    getAvatarInitials: getAvatarInitials,
    getAvatarColor: getAvatarColor,
    renderAvatarHTML: renderAvatarHTML,
    getCurrentUser: getCurrentUser,
    setCurrentUser: setCurrentUser,
    getCurrentRole: getCurrentRole,
    getRoleLabel: getRoleLabel,
    getPresenceLabel: getPresenceLabel,
    login: login,
    logout: logout,
    quickLogin: quickLogin,
    setPresence: setPresence,
    updateUserProfile: updateUserProfile,
    joinClassByCode: joinClassByCode,
    leaveClassByCode: leaveClassByCode,
    computeClassLabelFromCodes: computeClassLabelFromCodes,
    taskMatchesUserClasses: taskMatchesUserClasses,
    clearStudentExamSessions: clearStudentExamSessions,
    getTeacherClasses: getTeacherClasses,
    getStudentsForTeacher: getStudentsForTeacher,
    hasRole: hasRole,
    requireAuth: requireAuth,
    requireRole: requireRole
  };
})(window);