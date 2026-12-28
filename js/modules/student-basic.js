/**
 * VănFlow Stage 3 Module: Student Basic, Profile, Settings, Notifications & Quiz
 * (js/modules/student-basic.js)
 */
(function (global) {
  'use strict';

  const SETTINGS_KEY = 'vanflow_user_settings';
  const READ_NOTIF_KEY = 'vanflow_read_notifications';

  function getPageType() {
    return (document.body && document.body.dataset && document.body.dataset.page) || '';
  }

  function escapeHtml(str) {
    if (global.VanFlowUI && typeof global.VanFlowUI.escapeHtml === 'function') {
      return global.VanFlowUI.escapeHtml(str);
    }
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function notify(msg, type) {
    if (global.VanFlowUI && typeof global.VanFlowUI.toast === 'function') {
      global.VanFlowUI.toast(msg, type || 'info');
    }
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function getSettingsKey() {
    const user = global.VanFlowAuth && typeof global.VanFlowAuth.getCurrentUser === 'function'
      ? global.VanFlowAuth.getCurrentUser()
      : null;
    return SETTINGS_KEY + '_' + (user && user.id ? user.id : 'guest');
  }

  function loadSettings() {
    try {
      const raw = global.localStorage.getItem(getSettingsKey());
      if (raw) return JSON.parse(raw);
    } catch (_) { }
    return { fontSize: 'medium', deadlineReminder: true };
  }

  function saveSettings(next) {
    try {
      global.localStorage.setItem(getSettingsKey(), JSON.stringify(next));
    } catch (_) { }
  }

  function applyStoredFontSize() {
    const current = loadSettings();
    const sizeMap = { small: '0.95rem', medium: '1.125rem', large: '1.3rem' };
    const pxValue = sizeMap[current.fontSize] || '1.125rem';
    document.querySelectorAll('.literary-excerpt').forEach(function (el) {
      el.style.fontSize = pxValue;
    });
  }

  /* ------------------------------------------------------------------------
     1. Profile Page (pages/profile.html)
     ------------------------------------------------------------------------ */
  async function initProfilePage() {
    if (!global.VanFlowAuth.requireRole(['student', 'teacher', 'admin'])) return;

    const sessionUser = global.VanFlowAuth.getCurrentUser();
    const form = document.getElementById('vf-profile-form');
    const nameInput = document.getElementById('prof-name');
    const emailInput = document.getElementById('prof-email');
    const classInput = document.getElementById('prof-class');
    const roleBadge = document.getElementById('prof-role-badge');
    const newPassInput = document.getElementById('prof-new-pass');
    const confirmPassInput = document.getElementById('prof-confirm-pass');
    const errName = document.getElementById('err-prof-name');
    const errPass = document.getElementById('err-prof-pass');
    const errConfirm = document.getElementById('err-prof-confirm');

    if (!form || !sessionUser) return;

    let fullUser = sessionUser;
    try {
      fullUser = await global.VanFlowAPI.getById('users', sessionUser.id);
    } catch (_) {
      fullUser = sessionUser;
    }

    nameInput.value = fullUser.name || '';
    emailInput.value = fullUser.email || '';
    classInput.value = fullUser.class || '';
    if (classInput) {
      classInput.readOnly = true;
      classInput.title = 'Vào mục Lớp học để tham gia hoặc rời lớp bằng mã mời.';
    }
    if (roleBadge) {
      roleBadge.textContent = global.VanFlowAuth.getRoleLabel(fullUser.role);
      roleBadge.className = 'badge badge-' + fullUser.role;
    }

    function validateProfileFields() {
      let valid = true;

      const nextName = nameInput.value.trim();
      if (nextName.length < 3) {
        errName.textContent = 'Họ tên phải có ít nhất 3 ký tự.';
        nameInput.classList.add('is-invalid');
        valid = false;
      } else {
        errName.textContent = '';
        nameInput.classList.remove('is-invalid');
      }

      const nextPass = newPassInput.value;
      const confirmPass = confirmPassInput.value;
      if (nextPass || confirmPass) {
        if (nextPass.length < 6) {
          errPass.textContent = 'Mật khẩu mới phải có ít nhất 6 ký tự.';
          newPassInput.classList.add('is-invalid');
          valid = false;
        } else {
          errPass.textContent = '';
          newPassInput.classList.remove('is-invalid');
        }
        if (nextPass !== confirmPass) {
          errConfirm.textContent = 'Mật khẩu xác nhận không khớp.';
          confirmPassInput.classList.add('is-invalid');
          valid = false;
        } else {
          errConfirm.textContent = '';
          confirmPassInput.classList.remove('is-invalid');
        }
      } else {
        errPass.textContent = '';
        errConfirm.textContent = '';
        newPassInput.classList.remove('is-invalid');
        confirmPassInput.classList.remove('is-invalid');
      }

      return valid;
    }

    nameInput.addEventListener('input', validateProfileFields);
    newPassInput.addEventListener('input', validateProfileFields);
    confirmPassInput.addEventListener('input', validateProfileFields);

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!validateProfileFields()) {
        notify('Vui lòng kiểm tra lại thông tin.', 'error');
        return;
      }

      const patch = {
        name: nameInput.value.trim()
      };
      if (newPassInput.value) {
        patch.password = newPassInput.value;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      try {
        const updated = await global.VanFlowAPI.update('users', fullUser.id, patch);
        global.VanFlowAuth.setCurrentUser(updated);
        const _dn = document.getElementById('prof-display-name'); if (_dn) _dn.textContent = updated.name || nameInput.value.trim();
        newPassInput.value = '';
        confirmPassInput.value = '';
        notify('Đã cập nhật hồ sơ cá nhân thành công.', 'success');
      } catch (err) {
        notify(err.message || 'Không thể cập nhật hồ sơ.', 'error');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Settings Page (pages/settings.html)
     ------------------------------------------------------------------------ */
  function initSettingsPage() {
    const themeSelect = document.getElementById('set-theme');
    const fontSelect = document.getElementById('set-font-size');
    const reminderCheck = document.getElementById('set-deadline-reminder');
    const previewBox = document.getElementById('set-font-preview');
    const saveBtn = document.getElementById('vf-save-settings');

    if (!themeSelect || !fontSelect) return;

    const current = loadSettings();
    themeSelect.value = global.VanFlowUI ? global.VanFlowUI.getTheme() : 'light';
    fontSelect.value = current.fontSize || 'medium';
    if (reminderCheck) reminderCheck.checked = current.deadlineReminder !== false;

    function applyPreview() {
      if (!previewBox) return;
      const sizeMap = { small: '0.95rem', medium: '1.125rem', large: '1.3rem' };
      previewBox.style.fontSize = sizeMap[fontSelect.value] || '1.125rem';
    }

    applyPreview();

    themeSelect.addEventListener('change', function () {
      if (global.VanFlowUI) global.VanFlowUI.setTheme(themeSelect.value);
    });
    fontSelect.addEventListener('change', applyPreview);

    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        saveSettings({
          fontSize: fontSelect.value,
          deadlineReminder: reminderCheck ? reminderCheck.checked : true
        });
        if (global.VanFlowUI) global.VanFlowUI.setTheme(themeSelect.value);
        notify('Đã lưu tùy chọn cài đặt.', 'success');
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. Notifications Page (pages/notifications.html)
     ------------------------------------------------------------------------ */
  function getReadIds(userId) {
    try {
      const raw = global.localStorage.getItem(READ_NOTIF_KEY + '_' + (userId || 'guest'));
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveReadIds(userId, ids) {
    try {
      global.localStorage.setItem(READ_NOTIF_KEY + '_' + (userId || 'guest'), JSON.stringify(ids));
    } catch (_) { }
  }

  async function initNotificationsPage() {
    if (!global.VanFlowAuth.requireRole(['student', 'teacher', 'admin'])) return;

    const listEl = document.getElementById('vf-notif-list');
    const filterAllBtn = document.getElementById('notif-filter-all');
    const filterUnreadBtn = document.getElementById('notif-filter-unread');
    const markAllBtn = document.getElementById('notif-mark-all');
    if (!listEl) return;

    const user = global.VanFlowAuth.getCurrentUser();
    let tasks = [];
    let subs = [];
    try {
      const res = await Promise.all([
        global.VanFlowAPI.getAll('writingTasks'),
        global.VanFlowAPI.getAll('essaySubmissions')
      ]);
      tasks = res[0] || [];
      subs = res[1] || [];
    } catch (err) {
      listEl.innerHTML = '<div class="state-panel state-error"><p>' + escapeHtml(err.message) + '</p></div>';
      return;
    }

    const notifications = [];
    if (user.role === 'student') {
      tasks.forEach(function (t) {
        if (t.status === 'open' && global.VanFlowAuth.taskMatchesUserClasses(t, user)) {
          notifications.push({
            id: 'notif-task-' + t.id,
            kind: 'Bài tập mới',
            badge: 'badge-submitted',
            title: t.title,
            detail: 'Lớp áp dụng: ' + t.classTarget + ' • Hạn nộp: ' + formatDate(t.deadline),
            href: './student-writing.html?taskId=' + encodeURIComponent(t.id) + '&workId=' + encodeURIComponent(t.workId)
          });
        }
      });

      subs.forEach(function (s) {
        if (s.status === 'graded' && s.studentId === user.id) {
          const scoreText = s.scores && s.scores.total != null ? s.scores.total + '/10' : 'Đã chấm';
          notifications.push({
            id: 'notif-sub-' + s.id,
            kind: 'Đã chấm điểm',
            badge: 'badge-graded',
            title: 'Bài viết đã có điểm: ' + scoreText,
            detail: s.teacherFeedback || 'Giáo viên đã nhận xét bài viết của bạn.',
            href: './student-writing.html?taskId=' + encodeURIComponent(s.taskId)
          });
        }
      });
    } else if (user.role === 'teacher') {
      const myTaskIds = {};
      tasks.forEach(function (t) {
        if (t.teacherId === user.id) myTaskIds[t.id] = true;
      });
      subs.forEach(function (s) {
        if ((s.status === 'submitted' || s.status === 'late') && myTaskIds[s.taskId]) {
          notifications.push({
            id: 'notif-submit-' + s.id,
            kind: 'Bài nộp mới',
            badge: 'badge-submitted',
            title: 'Học sinh đã nộp bài (' + (s.wordCount || 0) + ' từ)',
            detail: 'Mã bài nộp: ' + s.id + ' • Đang chờ Giáo viên chấm điểm.',
            href: './teacher-grading.html?submissionId=' + encodeURIComponent(s.id)
          });
        }
      });
    } else if (user.role === 'admin') {
      notifications.push({
        id: 'notif-admin-summary',
        kind: 'Hệ thống',
        badge: 'badge-info',
        title: 'Tổng quan hoạt động VănFlow',
        detail: 'Hiện có ' + tasks.length + ' đề bài nghị luận và ' + subs.length + ' bài làm trên hệ thống.',
        href: './admin-dashboard.html'
      });
    }

    let filterMode = 'all';

    function render() {
      const readIds = getReadIds(user.id);
      const visible = notifications.filter(function (n) {
        return filterMode === 'all' || readIds.indexOf(n.id) === -1;
      });

      if (visible.length === 0) {
        listEl.innerHTML =
          '<div class="state-panel state-empty">' +
          '<span class="badge badge-empty" style="margin-bottom:0.5rem;">Trống</span>' +
          '<h3>Không có thông báo nào</h3>' +
          '<p class="page-desc">Bạn đã xem hết tất cả thông báo hiện tại.</p>' +
          '</div>';
        return;
      }

      listEl.innerHTML = visible.map(function (n) {
        const isRead = readIds.indexOf(n.id) !== -1;
        return (
          '<article class="card" style="opacity:' + (isRead ? '0.72' : '1') + ';">' +
          '<div class="card-body" style="display:flex;align-items:flex-start;justify-content:space-between;gap:1rem;flex-wrap:wrap;">' +
          '<div>' +
          '<div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.35rem;">' +
          '<span class="badge ' + n.badge + '">' + escapeHtml(n.kind) + '</span>' +
          (isRead ? '<span class="badge badge-empty">Đã đọc</span>' : '<span class="badge badge-warning">Mới</span>') +
          '</div>' +
          '<h3 style="margin-bottom:0.25rem;font-size:1.05rem;">' + escapeHtml(n.title) + '</h3>' +
          '<p style="margin:0;font-size:0.9rem;color:var(--text-secondary);">' + escapeHtml(n.detail) + '</p>' +
          '</div>' +
          '<div style="display:flex;gap:0.5rem;align-items:center;">' +
          (!isRead ? '<button type="button" class="btn btn-outline btn-sm" data-mark-read="' + escapeHtml(n.id) + '">Đánh dấu đã đọc</button>' : '') +
          '<a class="btn btn-primary btn-sm" href="' + escapeHtml(n.href) + '">Xem</a>' +
          '</div>' +
          '</div>' +
          '</article>'
        );
      }).join('');

      listEl.querySelectorAll('[data-mark-read]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = btn.getAttribute('data-mark-read');
          const ids = getReadIds(user.id);
          if (ids.indexOf(id) === -1) ids.push(id);
          saveReadIds(user.id, ids);
          render();
        });
      });
    }

    if (filterAllBtn) {
      filterAllBtn.addEventListener('click', function () {
        filterMode = 'all';
        filterAllBtn.classList.add('is-active');
        if (filterUnreadBtn) filterUnreadBtn.classList.remove('is-active');
        render();
      });
    }
    if (filterUnreadBtn) {
      filterUnreadBtn.addEventListener('click', function () {
        filterMode = 'unread';
        filterUnreadBtn.classList.add('is-active');
        if (filterAllBtn) filterAllBtn.classList.remove('is-active');
        render();
      });
    }
    if (markAllBtn) {
      markAllBtn.addEventListener('click', function () {
        saveReadIds(user.id, notifications.map(function (n) { return n.id; }));
        notify('Đã đánh dấu tất cả thông báo là đã đọc.', 'success');
        render();
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     4. Student Dashboard (pages/student-dashboard.html)
     ------------------------------------------------------------------------ */
  async function initStudentDashboard() {
    if (!global.VanFlowAuth.requireRole(['student'])) return;

    const user = global.VanFlowAuth.getCurrentUser();
    const statsGrid = document.getElementById('vf-student-stats');
    const tasksBody = document.getElementById('vf-student-tasks-body');
    const chartBox = document.getElementById('vf-score-chart');
    const taskSearchInput = document.getElementById('vf-sd-task-search');
    const statusFilterSelect = document.getElementById('vf-sd-status-filter');
    if (!statsGrid || !tasksBody || !user) return;

    let works = [];
    let tasks = [];
    let subs = [];
    let quizzes = [];

    try {
      const res = await Promise.all([
        global.VanFlowAPI.getAll('works'),
        global.VanFlowAPI.getAll('writingTasks'),
        global.VanFlowAPI.getAll('essaySubmissions', { studentId: user.id }),
        global.VanFlowAPI.getAll('quizResults', { studentId: user.id })
      ]);
      works = res[0] || [];
      tasks = (res[1] || []).filter(function (t) {
        return global.VanFlowAuth.taskMatchesUserClasses(t, user);
      });
      subs = res[2] || [];
      quizzes = res[3] || [];
    } catch (err) {
      const msg = escapeHtml(err.message || 'Không thể tải dữ liệu tổng quan học tập.');
      statsGrid.innerHTML =
        '<div class="state-panel state-error"><p>' + msg + '</p>' +
        '<button type="button" class="btn btn-primary btn-sm" id="vf-sd-retry-btn">Thử tải lại</button></div>';
      tasksBody.innerHTML = '<tr><td colspan="4">' + msg + '</td></tr>';
      if (chartBox) chartBox.innerHTML = '<p class="page-desc">' + msg + '</p>';
      const retryBtn = document.getElementById('vf-sd-retry-btn');
      if (retryBtn) retryBtn.addEventListener('click', initStudentDashboard);
      return;
    }

    const subByTask = {};
    subs.forEach(function (s) { subByTask[s.taskId] = s; });

    const submittedCount = subs.filter(function (s) {
      return s.status === 'submitted' || s.status === 'late' || s.status === 'graded';
    }).length;

    const gradedSubs = subs.filter(function (s) {
      return s.status === 'graded' && s.scores && s.scores.total != null;
    });
    const avgEssay = gradedSubs.length
      ? (gradedSubs.reduce(function (acc, s) { return acc + Number(s.scores.total); }, 0) / gradedSubs.length).toFixed(2)
      : (user.essayAvg != null ? user.essayAvg : '—');

    const avgQuiz = quizzes.length
      ? (quizzes.reduce(function (acc, q) { return acc + Number(q.score); }, 0) / quizzes.length).toFixed(1) + '/10'
      : '—';

    statsGrid.innerHTML =
      '<div class="stat-card"><div class="stat-label">Tác phẩm hiện có</div><div class="stat-value">' + works.length + '</div><div class="stat-meta">Kho ngữ liệu Văn học</div></div>' +
      '<div class="stat-card"><div class="stat-label">Bài viết đã nộp</div><div class="stat-value">' + submittedCount + '</div><div class="stat-meta">Tổng ' + tasks.length + ' bài được giao</div></div>' +
      '<div class="stat-card"><div class="stat-label">Điểm viết TB</div><div class="stat-value">' + escapeHtml(avgEssay) + '</div><div class="stat-meta">Thang điểm 10</div></div>' +
      '<div class="stat-card"><div class="stat-label">Điểm Quiz TB</div><div class="stat-value">' + escapeHtml(avgQuiz) + '</div><div class="stat-meta">' + quizzes.length + ' lượt làm bài</div></div>';

    function renderFilteredTasks() {
      if (tasks.length === 0) {
        tasksBody.innerHTML =
          '<tr><td colspan="4"><div class="state-panel state-empty">' +
          '<p class="page-desc">Lớp ' + escapeHtml(user.class || 'hiện tại') + ' chưa có bài tập nghị luận nào.</p>' +
          '<a class="btn btn-primary btn-sm" href="./student-classes.html">Quản lý lớp học &amp; mã mời &rarr;</a>' +
          '</div></td></tr>';
        return;
      }

      const q = (taskSearchInput ? taskSearchInput.value : '').trim().toLowerCase();
      const stFilter = statusFilterSelect ? statusFilterSelect.value : 'all';

      const filtered = tasks.filter(function (t) {
        const sub = subByTask[t.id];
        const curStatus = sub ? sub.status : 'todo';
        if (stFilter === 'todo' && curStatus !== 'todo') return false;
        if (stFilter === 'draft' && curStatus !== 'draft') return false;
        if (stFilter === 'submitted' && curStatus !== 'submitted' && curStatus !== 'late') return false;
        if (stFilter === 'graded' && curStatus !== 'graded') return false;
        if (q) {
          const hay = (String(t.title || '') + ' ' + String(t.classTarget || '') + ' ' + String(t.classCode || '')).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (filtered.length === 0) {
        tasksBody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:1.25rem;">Không có bài tập nào khớp điều kiện tìm kiếm / bộ lọc.</td></tr>';
        return;
      }

      tasksBody.innerHTML = filtered.map(function (t) {
        const sub = subByTask[t.id];
        let badgeHtml = '<span class="badge badge-empty">Chưa làm</span>';
        let actionLabel = 'Viết bài';
        if (sub) {
          if (sub.status === 'draft') {
            badgeHtml = '<span class="badge badge-draft">Bản nháp</span>';
            actionLabel = 'Viết tiếp';
          } else if (sub.status === 'late') {
            badgeHtml = '<span class="badge badge-warning">Nộp muộn</span>';
            actionLabel = 'Xem bài';
          } else if (sub.status === 'submitted') {
            badgeHtml = sub.isLate
              ? '<span class="badge badge-warning">Nộp muộn</span>'
              : '<span class="badge badge-submitted">Chờ chấm</span>';
            actionLabel = 'Xem bài';
          } else if (sub.status === 'graded') {
            badgeHtml = '<span class="badge badge-graded">Đã chấm (' + (sub.scores ? Number(sub.scores.total).toFixed(2) + ' / 10' : '—') + ')</span>';
            actionLabel = 'Xem nhận xét';
          }
        }
        return (
          '<tr>' +
          '<td><strong>' + escapeHtml(t.title) + '</strong><br><span class="form-hint">Lớp ' + escapeHtml(t.classTarget) + '</span></td>' +
          '<td>' + formatDate(t.deadline) + '</td>' +
          '<td>' + badgeHtml + '</td>' +
          '<td><a class="btn btn-outline btn-sm" href="./student-writing.html?taskId=' + encodeURIComponent(t.id) + '&workId=' + encodeURIComponent(t.workId) + '">' + escapeHtml(actionLabel) + '</a></td>' +
          '</tr>'
        );
      }).join('');
    }

    if (taskSearchInput) taskSearchInput.addEventListener('input', renderFilteredTasks);
    if (statusFilterSelect) statusFilterSelect.addEventListener('change', renderFilteredTasks);
    renderFilteredTasks();

    if (chartBox) {
      if (gradedSubs.length === 0) {
        chartBox.innerHTML = '<p class="page-desc">Chưa có bài viết nào được chấm điểm để hiển thị biểu đồ.</p>';
      } else {
        chartBox.innerHTML =
          '<div style="display:flex;align-items:flex-end;gap:1.25rem;height:190px;padding:1rem 0.5rem 0;border-bottom:1px solid var(--border-strong);">' +
          gradedSubs.map(function (s, idx) {
            const score = Number(s.scores.total || 0);
            const pct = Math.max(10, Math.min(100, score * 10));
            return (
              '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:0.4rem;height:100%;justify-content:flex-end;">' +
              '<span style="font-size:0.8rem;font-weight:700;color:var(--accent-primary);">' + score + '</span>' +
              '<div style="width:100%;max-width:56px;height:' + pct + '%;background:linear-gradient(180deg,var(--accent-primary),#EA580C);border-radius:6px 6px 0 0;"></div>' +
              '<span style="font-size:0.75rem;color:var(--text-muted);">Bài ' + (idx + 1) + '</span>' +
              '</div>'
            );
          }).join('') +
          '</div>';
      }
    }
  }

  /* ------------------------------------------------------------------------
     5. Student Quiz (pages/student-quiz.html)
     ------------------------------------------------------------------------ */
  const QUIZ_BANK = {
    'wk-1': [
      {
        q: 'Chi tiết nào đánh thức sức sống tiềm tàng của Mị trong đêm tình mùa xuân ở Hồng Ngài?',
        options: ['Tiếng khóc của A Phủ', 'Tiếng sáo gọi bạn đầu làng', 'Ánh đèn dầu leo lét', 'Lời quát của thống lý Pá Tra'],
        answer: 1,
        skill: 'character',
        hintQuote: 'Tai Mị văng vẳng tiếng sáo gọi bạn đầu làng thiết tha bổi hổi.',
        hintKeywords: 'Âm thanh tiếng sáo • Hồi ức thanh xuân • Thức tỉnh tâm hồn',
        explain: 'Tiếng sáo gọi bạn đầu làng là tín hiệu nghệ thuật khơi dậy ký ức tuổi trẻ và khát vọng tự do của Mị.'
      },
      {
        q: 'Hành động Mị cắt dây mây cởi trói cho A Phủ thể hiện điều gì sâu sắc nhất?',
        options: ['Sự sợ hãi trước ma rừng', 'Tình thương đồng loại và tinh thần tự giải phóng', 'Sự trả thù cá nhân với A Sử', 'Mong muốn được thống lý khen thưởng'],
        answer: 1,
        skill: 'reading',
        hintQuote: 'Mị rút con dao nhỏ cắt lúa, cắt nút dây mây cởi trói cho A Phủ.',
        hintKeywords: 'Đồng cảm giai cấp • Tự phát sang tự giác • Khát vọng sống',
        explain: 'Cứu A Phủ cũng chính là bước ngoặt Mị tự giải phóng cuộc đời mình khỏi ách nô lệ.'
      },
      {
        q: 'Hình ảnh "Mị lùi lũi như con rùa nuôi trong xó cửa" sử dụng biện pháp tu từ nào?',
        options: ['Nhân hóa', 'So sánh', 'Hoán dụ', 'Nói quá'],
        answer: 1,
        skill: 'artDevice',
        hintQuote: 'Mỗi ngày Mị càng không nói, lùi lũi như con rùa nuôi trong xó cửa.',
        hintKeywords: 'Từ so sánh "như" • Thân phận bị giam cầm • Tê liệt tinh thần',
        explain: 'Phép so sánh ngang bằng khắc họa sự câm lặng, thu mình đến tội nghiệp của Mị.'
      },
      {
        q: 'Chi tiết nào trực tiếp khiến Mị bừng tỉnh trong đêm mùa đông trên núi cao?',
        options: ['Dòng nước mắt lấp lánh của A Phủ', 'Tiếng trống báo hiệu ngày Tết', 'Cơn gió rét buốt thổi qua vách', 'Tiếng bước chân của A Sử'],
        answer: 0,
        skill: 'reading',
        hintQuote: 'Một dòng nước mắt lấp lánh bò xuống hai hõm má đã xám đen lại.',
        hintKeywords: 'Giọt nước mắt • Nỗi đau thân phận • Ánh lửa bập bùng',
        explain: 'Dòng nước mắt của người đàn ông gan góc A Phủ gợi lại nỗi đau bị trói đứng năm xưa của chính Mị.'
      },
      {
        q: 'Tác phẩm "Vợ chồng A Phủ" được Tô Hoài sáng tác từ chuyến đi thực tế ở đâu?',
        options: ['Chiến khu Việt Bắc', 'Vùng núi Tây Bắc', 'Đồng bằng sông Cửu Long', 'Duyên hải miền Trung'],
        answer: 1,
        skill: 'reading',
        hintQuote: 'Tập Truyện Tây Bắc (1953) là kết quả chuyến đi thực tế cùng bộ đội giải phóng.',
        hintKeywords: 'Tây Bắc • 1952 • Hiện thực miền núi',
        explain: 'Tô Hoài gắn bó với đồng bào các dân tộc Tây Bắc trong chiến dịch giải phóng 1952.'
      }
    ],
    'wk-2': [
      {
        q: 'Phát hiện thứ nhất của nghệ sĩ Phùng trên bãi biển là gì?',
        options: ['Cảnh người chồng đánh vợ tàn nhẫn', 'Bức tranh mực tàu toàn bích của chiếc thuyền trong sương sớm', 'Phiên tòa án huyện xử ly hôn', 'Đứa bé Phác chạy ra bảo vệ mẹ'],
        answer: 1,
        skill: 'reading',
        hintQuote: 'Mũi thuyền in một nét mơ hồ lòe nhòe vào bầu sương mù trắng như sữa.',
        hintKeywords: 'Cảnh đắt trời cho • Vẻ đẹp toàn bích • Nghệ thuật',
        explain: 'Phùng bắt gặp khoảnh khắc thiên nhiên và con thuyền đẹp như một bức tranh mực tàu cổ điển.'
      },
      {
        q: 'Vì sao người đàn bà hàng chài nhất quyết không chịu bỏ chồng tại tòa án huyện?',
        options: ['Vì chị sợ bị hàng xóm chê cười', 'Vì trên thuyền cần có người đàn ông chèo chống khi biển động để nuôi con', 'Vì chị vẫn còn rất yêu người chồng', 'Vì chánh án Đẩu không đồng ý'],
        answer: 1,
        skill: 'character',
        hintQuote: 'Đàn bà ở thuyền chúng tôi cần phải có người đàn ông để chèo chống lúc phong ba.',
        hintKeywords: 'Tình mẫu tử • Lẽ đời sâu sắc • Thấu cảm',
        explain: 'Chị chấp nhận nỗi đau riêng để giữ điểm tựa mưu sinh cho đàn con trên biển.'
      },
      {
        q: 'Thông điệp nghệ thuật cốt lõi của Nguyễn Minh Châu qua "Chiếc thuyền ngoài xa" là gì?',
        options: ['Nghệ thuật chỉ cần đi tìm cái đẹp thuần túy', 'Không thể nhìn cuộc đời và con người một cách đơn giản, phiến diện', 'Nhiếp ảnh quan trọng hơn hội họa', 'Cuộc sống vùng biển luôn bình yên'],
        answer: 1,
        skill: 'reading',
        hintQuote: 'Bản thân cái đẹp chính là đạo đức, nhưng cuộc đời không đơn giản xuôi chiều.',
        hintKeywords: 'Cái nhìn đa diện • Nghệ thuật & cuộc đời • Văn học đổi mới',
        explain: 'Tác phẩm nhắc nhở người nghệ sĩ phải nhìn sâu vào hiện thực và nỗi đau con người.'
      },
      {
        q: 'Cụm từ "bầu sương mù trắng như sữa có pha đôi chút màu hồng" sử dụng biện pháp nào?',
        options: ['So sánh kết hợp gợi tả màu sắc', 'Điệp ngữ', 'Chơi chữ', 'Liệt kê'],
        answer: 0,
        skill: 'artDevice',
        hintQuote: 'Bầu sương mù trắng như sữa có pha đôi chút màu hồng hồng do ánh mặt trời chiếu vào.',
        hintKeywords: 'So sánh "như sữa" • Thị giác • Bút pháp tạo hình',
        explain: 'Phép so sánh giúp màn sương trở nên mềm mại, huyền ảo và giàu chất hội họa.'
      },
      {
        q: 'Nhân vật nghệ sĩ Phùng giữ vai trò gì trong cấu trúc truyện?',
        options: ['Người kể chuyện ngôi thứ nhất chứng kiến và nhận thức lại', 'Nhân vật phản diện', 'Người dẫn đường địa phương', 'Thẩm phán tòa án'],
        answer: 0,
        skill: 'character',
        hintQuote: 'Phùng là người trực tiếp bấm máy và lắng nghe câu chuyện tại tòa án huyện.',
        hintKeywords: 'Ngôi thứ nhất • Điểm nhìn trần thuật • Nhận thức',
        explain: 'Qua điểm nhìn của Phùng, người đọc cùng trải qua hai phát hiện đối lập.'
      }
    ],
    'wk-3': [
      {
        q: 'Hai câu thơ "Dốc lên khúc khuỷu dốc thăm thẳm / Heo hút cồn mây súng ngửi trời" sử dụng biện pháp nổi bật nào?',
        options: ['Điệp từ, nhân hóa và nhiều thanh trắc', 'Ẩn dụ chuyển đổi cảm giác', 'Chơi chữ dân gian', 'Nói giảm nói tránh'],
        answer: 0,
        skill: 'artDevice',
        hintQuote: 'Dốc lên khúc khuỷu dốc thăm thẳm / Heo hút cồn mây súng ngửi trời.',
        hintKeywords: 'Điệp từ "dốc" • Nhân hóa "súng ngửi trời" • Thanh trắc',
        explain: 'Thanh trắc gợi độ cao hiểm trở, còn "súng ngửi trời" mang nét tinh nghịch, lạc quan của người lính.'
      },
      {
        q: 'Cảm hứng chủ đạo xuyên suốt bài thơ "Tây Tiến" của Quang Dũng là gì?',
        options: ['Lãng mạn và bi tráng', 'Châm biếm và hài hước', 'Bi quan và tuyệt vọng', 'Triết lý khô khan'],
        answer: 0,
        skill: 'reading',
        hintQuote: 'Tây Tiến đoàn binh không mọc tóc / Quân xanh màu lá dữ oai hùm.',
        hintKeywords: 'Lãng mạn • Bi tráng • Hào hoa',
        explain: 'Bài thơ vừa phản ánh gian khổ, hy sinh vừa ngời sáng khí phách anh hùng và tâm hồn mơ mộng.'
      },
      {
        q: 'Hình ảnh "Đêm mơ Hà Nội dáng kiều thơm" cho thấy nét đẹp nào của người lính Tây Tiến?',
        options: ['Sự yếu đuối', 'Tâm hồn hào hoa, lãng mạn của thanh niên trí thức Hà thành', 'Nỗi sợ chiến trường', 'Thói quen xa hoa'],
        answer: 1,
        skill: 'character',
        hintQuote: 'Mắt trừng gửi mộng qua biên giới / Đêm mơ Hà Nội dáng kiều thơm.',
        hintKeywords: 'Hào hoa • Mộng mơ • Trí thức Hà Nội',
        explain: 'Giữa chiến trường ác liệt, người lính vẫn giữ nguyên trái tim trẻ trung, lãng mạn.'
      },
      {
        q: 'Câu thơ "Áo bào thay chiếu anh về đất" sử dụng biện pháp tu từ nào để nói về sự hy sinh?',
        options: ['Nói giảm nói tránh & Mỹ lệ hóa', 'Phóng đại', 'Đảo ngữ', 'Câu hỏi tu từ'],
        answer: 0,
        skill: 'artDevice',
        hintQuote: 'Rải rác biên cương mồ viễn xứ / Chiến trường đi chẳng tiếc đời xanh / Áo bào thay chiếu anh về đất.',
        hintKeywords: 'Nói giảm "về đất" • Mỹ lệ hóa "áo bào" • Bi tráng',
        explain: 'Cách nói thanh thản, trang trọng biến cái chết thành sự trở về vĩnh hằng.'
      },
      {
        q: 'Địa danh mở đầu nỗi nhớ trong "Tây Tiến" là dòng sông nào?',
        options: ['Sông Hồng', 'Sông Mã', 'Sông Đà', 'Sông Hương'],
        answer: 1,
        skill: 'reading',
        hintQuote: 'Sông Mã xa rồi Tây Tiến ơi! Nhớ về rừng núi nhớ chơi vơi.',
        hintKeywords: 'Sông Mã • Nỗi nhớ chơi vơi • Mở đầu',
        explain: 'Sông Mã là chứng nhân lịch sử gắn bó mật thiết với bước chân đoàn quân Tây Tiến.'
      }
    ],
    'wk-4': [
      {
        q: 'Hình tượng "Sóng" trong bài thơ cùng tên của Xuân Quỳnh song hành với hình tượng nào?',
        options: ['Cái tôi trữ tình "em"', 'Người lính biên cương', 'Dòng sông quê hương', 'Cánh buồm trắng'],
        answer: 0,
        skill: 'character',
        hintQuote: 'Sông không hiểu nổi mình / Sóng tìm ra tận bể.',
        hintKeywords: 'Sóng đôi • Cái tôi "em" • Ẩn dụ tình yêu',
        explain: 'Sóng và em tuy hai mà một, cùng diễn tả những cung bậc tâm trạng khi yêu.'
      },
      {
        q: 'Hai câu "Dữ dội và dịu êm / Ồn ào và lặng lẽ" sử dụng biện pháp nghệ thuật nào?',
        options: ['Tiểu đối các trạng thái tương phản', 'So sánh ngang bằng', 'Hoán dụ', 'Nói quá'],
        answer: 0,
        skill: 'artDevice',
        hintQuote: 'Dữ dội và dịu êm / Ồn ào và lặng lẽ.',
        hintKeywords: 'Đối cực • Nhịp 2/3 • Tâm lý phức tạp',
        explain: 'Cặp tính từ đối lập khắc họa những trạng thái thất thường nhưng rất đỗi chân thật của tình yêu.'
      },
      {
        q: 'Hành trình "Sóng tìm ra tận bể" mang ý nghĩa gì về người phụ nữ trong tình yêu?',
        options: ['Sự thụ động chờ đợi', 'Khát vọng chủ động tìm đến tình yêu rộng lớn, đích thực', 'Sự trốn tránh thực tại', 'Nỗi buồn chia ly'],
        answer: 1,
        skill: 'reading',
        hintQuote: 'Sông không hiểu nổi mình / Sóng tìm ra tận bể.',
        hintKeywords: 'Chủ động • Vượt giới hạn chật hẹp • Hiện đại',
        explain: 'Người phụ nữ dám từ bỏ cái chật hẹp, tầm thường để vươn tới tình yêu bao dung.'
      },
      {
        q: 'Khổ cuối "Làm sao được tan ra / Thành trăm con sóng nhỏ" thể hiện khát vọng gì?',
        options: ['Muốn được bất tử hóa tình yêu cá nhân vào tình yêu muôn đời', 'Muốn đi du lịch biển', 'Muốn quên đi quá khứ', 'Muốn sống cô độc'],
        answer: 0,
        skill: 'reading',
        hintQuote: 'Làm sao được tan ra / Thành trăm con sóng nhỏ / Giữa biển lớn tình yêu / Để ngàn năm còn vỗ.',
        hintKeywords: 'Hòa nhập • Vĩnh cửu • Biển lớn tình yêu',
        explain: 'Xuân Quỳnh khao khát vượt qua giới hạn hữu hạn của đời người để tình yêu còn mãi.'
      },
      {
        q: 'Thể thơ nào được sử dụng trong bài "Sóng" để tạo nhịp điệu dập dìu như sóng vỗ?',
        options: ['Thơ năm chữ', 'Thơ lục bát', 'Thơ thất ngôn bát cú', 'Thơ tự do hoàn toàn'],
        answer: 0,
        skill: 'artDevice',
        hintQuote: 'Dữ dội và dịu êm (5 chữ) / Ồn ào và lặng lẽ (5 chữ).',
        hintKeywords: 'Thể 5 chữ • Ngắt nhịp linh hoạt • Âm hưởng sóng',
        explain: 'Thể thơ năm chữ đều đặn, uyển chuyển mô phỏng nhịp sóng biển vỗ bờ không dứt.'
      }
    ],
    'wk-14': [
      {
        q: 'Tiếng chửi mở đầu truyện ngắn "Chí Phèo" thể hiện bi kịch gì sâu sắc nhất của nhân vật?',
        options: ['Sự ngông nghênh coi thường pháp luật', 'Nỗi cô độc tuyệt đối khi bị gạt ra ngoài xã hội loài người', 'Mâu thuẫn đất đai với hàng xóm', 'Thói quen uống rượu giải sầu'],
        answer: 1,
        skill: 'character',
        hintQuote: 'Hắn vừa đi vừa chửi... Nhưng cũng không ai ra điều.',
        hintKeywords: 'Tiếng chửi • Im lặng tuyệt đối • Bị cự tuyệt quyền làm người',
        explain: 'Chửi mà không ai thèm đáp lại chứng tỏ Chí Phèo bị cả làng Vũ Đại coi như không tồn tại trong cộng đồng người.'
      },
      {
        q: 'Chi tiết "bát cháo hành" của Thị Nở mang ý nghĩa nghệ thuật nổi bật nào?',
        options: ['Biểu tượng của tình người mộc mạc đánh thức bản tính lương thiện trong Chí Phèo', 'Món ăn quý hiếm ở làng Vũ Đại', 'Sự thương hại bề trên', 'Kế hoạch của Bá Kiến'],
        answer: 0,
        skill: 'artDevice',
        hintQuote: 'Đời hắn chưa bao giờ được săn sóc bởi một bàn tay đàn bà; bát cháo hành ăn rất ngon làm lòng hắn thành trẻ con.',
        hintKeywords: 'Bát cháo hành • Tình thương • Thức tỉnh nhân tính',
        explain: 'Hương vị cháo hành là hơi ấm tình người đầu tiên giúp Chí Phèo khao khát làm hòa với mọi người.'
      },
      {
        q: 'Câu hỏi tuyệt vọng "Ai cho tao lương thiện?" kết tinh giá trị tư tưởng nào của Nam Cao?',
        options: ['Giá trị hiện thực phê phán và chủ nghĩa nhân đạo sâu sắc', 'Tinh thần lạc quan lãng mạn', 'Nghệ thuật miêu tả thiên nhiên', 'Khuynh hướng sử thi'],
        answer: 0,
        skill: 'reading',
        hintQuote: 'Tao muốn làm người lương thiện! Không được! Ai cho tao lương thiện?',
        hintKeywords: 'Bi kịch bị cự tuyệt • Tố cáo xã hội thực dân phong kiến • Nhân đạo',
        explain: 'Câu hỏi vừa tố cáo xã hội bế tắc đẩy con người vào đường cùng, vừa khẳng định khát vọng lương thiện bất diệt.'
      }
    ]
  };

  async function initStudentQuiz() {
    if (!global.VanFlowAuth.requireRole(['student'])) return;

    const workSelect = document.getElementById('vf-quiz-work-select');
    const skillFilter = document.getElementById('vf-quiz-skill-filter');
    const questionsWrap = document.getElementById('vf-quiz-questions');
    const submitBtn = document.getElementById('vf-quiz-submit');
    const resultPanel = document.getElementById('vf-quiz-result');
    const historyBody = document.getElementById('vf-quiz-history-body');
    const historyCount = document.getElementById('vf-quiz-history-count');
    if (!workSelect || !questionsWrap || !submitBtn) return;

    let works = [];
    let activeQuestions = [];
    let isSubmitted = false;

    try {
      works = await global.VanFlowAPI.getAll('works');
    } catch (err) {
      questionsWrap.innerHTML =
        '<div class="state-panel state-error"><p>' + escapeHtml(err.message) + '</p>' +
        '<button type="button" class="btn btn-primary btn-sm" id="vf-quiz-retry-btn">Thử tải lại</button></div>';
      const retryBtn = document.getElementById('vf-quiz-retry-btn');
      if (retryBtn) retryBtn.addEventListener('click', initStudentQuiz);
      return;
    }

    const workMap = {};
    works.forEach(function (w) { workMap[w.id] = w; });

    const availableWorks = works.filter(function (w) { return Boolean(QUIZ_BANK[w.id]); });
    workSelect.innerHTML = availableWorks.map(function (w) {
      return '<option value="' + escapeHtml(w.id) + '">' + escapeHtml(w.title) + ' — ' + escapeHtml(w.author) + '</option>';
    }).join('');

    async function renderQuizHistory() {
      if (!historyBody) return;
      const curUser = global.VanFlowAuth.getCurrentUser();
      if (!curUser) return;
      try {
        const list = await global.VanFlowAPI.getAll('quizResults', { studentId: curUser.id });
        const sorted = (list || []).slice().sort(function (a, b) {
          return new Date(b.completedAt || 0) - new Date(a.completedAt || 0);
        });
        if (historyCount) historyCount.textContent = sorted.length + ' lượt';
        if (!sorted.length) {
          historyBody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:1.25rem;">Chưa có lịch sử làm bài trắc nghiệm nào.</td></tr>';
          return;
        }
        historyBody.innerHTML = sorted.slice(0, 8).map(function (r) {
          const w = workMap[r.workId];
          const corr = r.correctCount != null ? r.correctCount : Math.round(((Number(r.score) || 0) / 10) * (Number(r.totalQuestions) || 5));
          return (
            '<tr>' +
            '<td><strong>' + escapeHtml(w ? w.title : r.workId) + '</strong></td>' +
            '<td><span class="badge badge-graded">' + escapeHtml(r.score) + '/10 điểm</span> (' + corr + '/' + escapeHtml(r.totalQuestions || 5) + ' câu)</td>' +
            '<td>' + formatDate(r.completedAt) + '</td>' +
            '<td><button type="button" class="btn btn-ghost btn-sm" data-del-quiz="' + escapeHtml(r.id) + '">Xóa</button></td>' +
            '</tr>'
          );
        }).join('');
        historyBody.querySelectorAll('[data-del-quiz]').forEach(function (btn) {
          btn.addEventListener('click', async function () {
            const qid = btn.getAttribute('data-del-quiz');
            try {
              await global.VanFlowAPI.remove('quizResults', qid);
              notify('Đã xóa lượt làm trắc nghiệm khỏi lịch sử.', 'info');
              renderQuizHistory();
            } catch (e) {
              notify(e.message, 'error');
            }
          });
        });
      } catch (_) {}
    }

    function renderQuiz(workId) {
      const rawQuestions = QUIZ_BANK[workId] || [];
      const selectedSkill = skillFilter ? skillFilter.value : 'all';
      activeQuestions = selectedSkill === 'all'
        ? rawQuestions
        : rawQuestions.filter(function (item) { return item.skill === selectedSkill; });
      const questions = activeQuestions;
      isSubmitted = false;
      submitBtn.textContent = 'Nộp bài & Chấm điểm';
      submitBtn.disabled = questions.length === 0;
      if (resultPanel) resultPanel.hidden = true;

      if (questions.length === 0) {
        questionsWrap.innerHTML = '<div class="state-panel state-empty"><p class="page-desc">Không có câu hỏi nào thuộc nhóm kỹ năng đang lọc ở tác phẩm này.</p></div>';
        return;
      }

      questionsWrap.innerHTML = questions.map(function (item, idx) {
        const optsHtml = item.options.map(function (opt, oIdx) {
          return (
            '<label class="vf-quiz-opt-label">' +
            '<input type="radio" name="quiz-q-' + idx + '" value="' + oIdx + '"> ' +
            '<span>' + escapeHtml(opt) + '</span>' +
            '</label>'
          );
        }).join('');

        return (
          '<article class="card" data-q-index="' + idx + '">' +
          '<div class="card-header">' +
          '<strong>Câu ' + (idx + 1) + '/' + questions.length + '</strong>' +
          '<button type="button" class="btn btn-outline btn-sm" data-toggle-hint="' + idx + '">Gợi ý soi ngữ cảnh</button>' +
          '</div>' +
          '<div class="card-body">' +
          '<p><strong>' + escapeHtml(item.q) + '</strong></p>' +
          '<div class="grid">' + optsHtml + '</div>' +
          '<div id="quiz-hint-' + idx + '" class="vf-quiz-hint-box" hidden>' +
          '<div><strong>NGỮ CẢNH NGUYÊN VĂN</strong></div>' +
          '<div>“' + escapeHtml(item.hintQuote) + '”</div>' +
          '<div class="form-hint">Từ khóa: ' + escapeHtml(item.hintKeywords) + '</div>' +
          '</div>' +
          '<div id="quiz-explain-' + idx + '" hidden></div>' +
          '</div>' +
          '</article>'
        );
      }).join('');

      questionsWrap.querySelectorAll('[data-toggle-hint]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const i = btn.getAttribute('data-toggle-hint');
          const box = document.getElementById('quiz-hint-' + i);
          if (box) box.hidden = !box.hidden;
        });
      });
    }

    workSelect.addEventListener('change', function () {
      renderQuiz(workSelect.value);
    });
    if (skillFilter) {
      skillFilter.addEventListener('change', function () {
        renderQuiz(workSelect.value);
      });
    }

    submitBtn.addEventListener('click', async function () {
      const workId = workSelect.value;
      const questions = activeQuestions || [];
      if (!questions.length) return;

      if (isSubmitted) {
        renderQuiz(workId);
        return;
      }

      const unansweredCount = questions.filter(function (_, idx) {
        return !questionsWrap.querySelector('input[name="quiz-q-' + idx + '"]:checked');
      }).length;

      if (unansweredCount > 0) {
        notify('Vui lòng chọn đáp án cho tất cả ' + questions.length + ' câu trước khi nộp (còn ' + unansweredCount + ' câu trống).', 'warning');
        return;
      }

      isSubmitted = true;
      submitBtn.disabled = true;

      let correctCount = 0;
      const skillTotals = { reading: 0, character: 0, artDevice: 0 };
      const skillCorrect = { reading: 0, character: 0, artDevice: 0 };

      questions.forEach(function (item, idx) {
        const chosen = questionsWrap.querySelector('input[name="quiz-q-' + idx + '"]:checked');
        const chosenIdx = chosen ? Number(chosen.value) : -1;
        const isCorrect = chosenIdx === item.answer;

        questionsWrap.querySelectorAll('input[name="quiz-q-' + idx + '"]').forEach(function (inp) {
          inp.disabled = true;
        });

        skillTotals[item.skill] = (skillTotals[item.skill] || 0) + 1;
        if (isCorrect) {
          correctCount += 1;
          skillCorrect[item.skill] = (skillCorrect[item.skill] || 0) + 1;
        }

        const expBox = document.getElementById('quiz-explain-' + idx);
        if (expBox) {
          expBox.hidden = false;
          expBox.innerHTML =
            '<span class="badge ' + (isCorrect ? 'badge-graded' : 'badge-error') + '" style="margin-bottom:0.35rem;">' +
            (isCorrect ? 'Chính xác' : 'Chưa đúng • Đáp án: ' + escapeHtml(item.options[item.answer])) +
            '</span>' +
            '<p style="margin:0;font-size:0.88rem;color:var(--text-secondary);">' + escapeHtml(item.explain) + '</p>';
        }
      });

      const pctReading = skillTotals.reading ? Math.round((skillCorrect.reading / skillTotals.reading) * 100) : null;
      const pctChar = skillTotals.character ? Math.round((skillCorrect.character / skillTotals.character) * 100) : null;
      const pctArt = skillTotals.artDevice ? Math.round((skillCorrect.artDevice / skillTotals.artDevice) * 100) : null;
      const score10 = Math.round((correctCount / questions.length) * 10);

      if (resultPanel) {
        resultPanel.hidden = false;
        resultPanel.innerHTML =
          '<div class="card-header"><h2 class="card-title">Kết quả trắc nghiệm</h2><span class="badge badge-graded">' + score10 + '/10 điểm (' + correctCount + '/' + questions.length + ' câu)</span></div>' +
          '<div class="card-body">' +
          '<p style="margin-bottom:1rem;">Phân tích tỷ lệ chính xác theo 3 kỹ năng Văn học:</p>' +
          renderSkillBar('Đọc hiểu nội dung', pctReading, 'var(--accent-primary)') +
          renderSkillBar('Phân tích nhân vật', pctChar, 'var(--accent-secondary)') +
          renderSkillBar('Biện pháp nghệ thuật', pctArt, '#B45309') +
          '</div>';
        resultPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      const user = global.VanFlowAuth.getCurrentUser();
      if (user) {
        try {
          await global.VanFlowAPI.create('quizResults', {
            workId: workId,
            studentId: user.id,
            score: score10,
            correctCount: correctCount,
            totalQuestions: questions.length,
            skillBreakdown: {
              reading: pctReading,
              character: pctChar,
              artDevice: pctArt
            },
            completedAt: new Date().toISOString()
          });
          notify('Đã lưu kết quả trắc nghiệm (' + score10 + '/10)!', 'success');
          renderQuizHistory();
        } catch (err) {
          notify('Chấm xong nhưng chưa lưu được: ' + err.message, 'warning');
        }
      }

      submitBtn.textContent = 'Làm lại bài này';
      submitBtn.disabled = false;
    });

    if (availableWorks[0]) {
      renderQuiz(availableWorks[0].id);
    }
    renderQuizHistory();
  }

  function renderSkillBar(label, pct, color) {
    if (pct === null || pct === undefined) return '<div style="margin-bottom:0.85rem;color:var(--text-muted);font-size:0.85rem;display:flex;justify-content:space-between;"><span>' + escapeHtml(label) + '</span><span>— (không thuộc bộ lọc)</span></div>';
    return (
      '<div style="margin-bottom:0.85rem;">' +
      '<div style="display:flex;justify-content:space-between;font-size:0.85rem;font-weight:600;margin-bottom:0.25rem;">' +
      '<span>' + escapeHtml(label) + '</span><span>' + pct + '%</span>' +
      '</div>' +
      '<div style="height:10px;background:var(--bg-inset);border-radius:var(--radius-full);overflow:hidden;">' +
      '<div style="height:100%;width:' + pct + '%;background:' + color + ';border-radius:var(--radius-full);"></div>' +
      '</div>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  function init() {
    applyStoredFontSize();
    const page = getPageType();
    if (page === 'profile') initProfilePage();
    else if (page === 'settings') initSettingsPage();
    else if (page === 'notifications') initNotificationsPage();
    else if (page === 'student-dashboard') initStudentDashboard();
    else if (page === 'student-quiz') initStudentQuiz();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);