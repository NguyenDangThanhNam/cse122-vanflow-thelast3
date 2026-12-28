/**
 * VănFlow Stage 6 Module: System Administrator (js/modules/admin.js)
 * Requires role: ['admin']
 * Covers:
 *  1. pages/admin-dashboard.html
 *  2. pages/admin-user-management.html
 *  3. pages/admin-config.html
 */
(function (global) {
    'use strict';

    const CONFIG_STORAGE_KEY = 'vanflow_system_config';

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

    function formatDateTime(iso) {
        if (!iso) return '—';
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return '—';
        return d.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    /* ========================================================================
       1. ADMIN DASHBOARD (pages/admin-dashboard.html)
       ======================================================================== */
    async function initAdminDashboard() {
        if (!global.VanFlowAuth.requireRole(['admin'])) return;

        const statsHost = document.getElementById('vf-ad-stats');
        const activeBadge = document.getElementById('vf-ad-user-active-badge');
        const roleChartHost = document.getElementById('vf-ad-role-chart');
        const genreBadge = document.getElementById('vf-ad-genre-total-badge');
        const genreChartHost = document.getElementById('vf-ad-genre-chart');
        const activityBody = document.getElementById('vf-ad-activity-body');

        if (!statsHost || !roleChartHost || !genreChartHost || !activityBody) return;

        let users = [];
        let works = [];
        let genres = [];
        let subs = [];
        let tasks = [];
        let quizAttempts = [];

        try {
            const res = await Promise.all([
                global.VanFlowAPI.getAll('users'),
                global.VanFlowAPI.getAll('works'),
                global.VanFlowAPI.getAll('genres'),
                global.VanFlowAPI.getAll('essaySubmissions'),
                global.VanFlowAPI.getAll('writingTasks'),
                global.VanFlowAPI.getAll('quizAttempts').catch(function () { return []; })
            ]);
            users = res[0] || [];
            works = res[1] || [];
            genres = res[2] || [];
            subs = res[3] || [];
            tasks = res[4] || [];
            quizAttempts = res[5] || [];
        } catch (err) {
            activityBody.innerHTML = '<tr><td colspan="4">' + escapeHtml(err.message) + '</td></tr>';
            return;
        }

        const students = users.filter(function (u) { return u.role === 'student'; });
        const teachers = users.filter(function (u) { return u.role === 'teacher'; });
        const admins = users.filter(function (u) { return u.role === 'admin'; });
        const activeUsers = users.filter(function (u) { return u.status !== 'disabled'; });

        const publishedWorks = works.filter(function (w) { return w.status !== 'archived'; });
        const submittedEssays = subs.filter(function (s) { return s.status === 'submitted' || s.status === 'late' || s.status === 'graded'; });
        const gradedEssays = subs.filter(function (s) { return s.status === 'graded'; });

        statsHost.innerHTML =
            '<div class="stat-card">' +
            '<div class="stat-label">Tổng người dùng</div>' +
            '<div class="stat-value">' + users.length + '</div>' +
            '<div class="stat-meta">' + students.length + ' HS • ' + teachers.length + ' GV • ' + admins.length + ' Admin</div>' +
            '</div>' +
            '<div class="stat-card">' +
            '<div class="stat-label">Tổng tác phẩm</div>' +
            '<div class="stat-value">' + works.length + '</div>' +
            '<div class="stat-meta">' + publishedWorks.length + ' đang xuất bản • ' + (works.length - publishedWorks.length) + ' lưu trữ</div>' +
            '</div>' +
            '<div class="stat-card">' +
            '<div class="stat-label">Bài viết đã nộp</div>' +
            '<div class="stat-value" style="color:var(--accent-primary);">' + submittedEssays.length + '</div>' +
            '<div class="stat-meta">' + gradedEssays.length + ' đã chấm • ' + (submittedEssays.length - gradedEssays.length) + ' chờ chấm</div>' +
            '</div>' +
            '<div class="stat-card">' +
            '<div class="stat-label">Tổng lượt làm Quiz</div>' +
            '<div class="stat-value" style="color:var(--accent-secondary);">' + quizAttempts.length + '</div>' +
            '<div class="stat-meta">Hệ thống trắc nghiệm tác phẩm</div>' +
            '</div>';

        if (activeBadge) activeBadge.textContent = activeUsers.length + '/' + users.length + ' hoạt động';
        if (genreBadge) genreBadge.textContent = genres.length + ' thể loại';

        // 1. User Role Distribution Chart
        const totalU = Math.max(1, users.length);
        const roleSeries = [
            { label: 'Học sinh (Student)', count: students.length, color: 'var(--status-info)' },
            { label: 'Giáo viên (Teacher)', count: teachers.length, color: 'var(--accent-secondary)' },
            { label: 'Quản trị viên (Admin)', count: admins.length, color: 'var(--accent-primary)' }
        ];

        roleChartHost.innerHTML =
            roleSeries.map(function (r) {
                const pct = Math.round((r.count / totalU) * 100);
                return (
                    '<div class="bar-chart-row">' +
                    '<div class="bar-chart-meta"><span>' + escapeHtml(r.label) + '</span><span>' + r.count + ' (' + pct + '%)</span></div>' +
                    '<div class="bar-chart-track"><div class="bar-chart-fill" style="width:' + pct + '%;background:' + r.color + ';"></div></div>' +
                    '</div>'
                );
            }).join('') +
            '<div class="role-split-grid">' +
            roleSeries.map(function (r) {
                return (
                    '<div class="role-split-pill">' +
                    '<div style="font-size:1.25rem;font-weight:700;font-family:var(--font-serif);">' + r.count + '</div>' +
                    '<div style="font-size:0.72rem;color:var(--text-muted);">' + escapeHtml(r.label.split(' ')[0] + ' ' + (r.label.split(' ')[1] || '')) + '</div>' +
                    '</div>'
                );
            }).join('') +
            '</div>';

        // 2. Works by Genre Chart
        const totalW = Math.max(1, works.length);
        if (genres.length === 0) {
            genreChartHost.innerHTML = '<p class="page-desc">Chưa có danh mục thể loại.</p>';
        } else {
            genreChartHost.innerHTML = genres.map(function (g, idx) {
                const count = works.filter(function (w) { return w.genreId === g.id; }).length;
                const pct = Math.round((count / totalW) * 100);
                const palette = ['var(--accent-primary)', 'var(--accent-secondary)', 'var(--status-info)', '#B45309'];
                const barColor = palette[idx % palette.length];
                return (
                    '<div class="bar-chart-row">' +
                    '<div class="bar-chart-meta"><span>' + escapeHtml(g.name) + '</span><span>' + count + ' tác phẩm (' + pct + '%)</span></div>' +
                    '<div class="bar-chart-track"><div class="bar-chart-fill" style="width:' + pct + '%;background:' + barColor + ';"></div></div>' +
                    '</div>'
                );
            }).join('');
        }

        // 3. System Activity Log
        const userMap = {};
        users.forEach(function (u) { userMap[u.id] = u; });

        const taskMap = {};
        tasks.forEach(function (t) { taskMap[t.id] = t; });

        const workMap = {};
        works.forEach(function (w) { workMap[w.id] = w; });

        const logs = [];

        subs.forEach(function (s) {
            const st = userMap[s.studentId];
            const tsk = taskMap[s.taskId];
            if (s.submittedAt) {
                logs.push({
                    time: s.submittedAt,
                    badge: '<span class="badge badge-submitted">Nộp bài viết</span>',
                    actor: st ? st.name + ' (' + (st.class || 'HS') + ')' : s.studentId,
                    detail: 'Nộp bài nghị luận cho đề “' + (tsk ? tsk.title : s.taskId) + '” (' + (s.wordCount || 0) + ' từ).'
                });
            }
            if (s.status === 'graded' && s.gradedAt) {
                const gv = userMap[s.gradedBy];
                logs.push({
                    time: s.gradedAt,
                    badge: '<span class="badge badge-graded">Công bố điểm</span>',
                    actor: gv ? gv.name : 'Giáo viên',
                    detail: 'Chấm điểm ' + (s.scores ? s.scores.total : '—') + '/10 cho Học sinh ' + (st ? st.name : s.studentId) + '.'
                });
            }
        });

        quizAttempts.forEach(function (q) {
            const st = userMap[q.studentId];
            const w = workMap[q.workId];
            if (q.completedAt || q.submittedAt) {
                logs.push({
                    time: q.completedAt || q.submittedAt,
                    badge: '<span class="badge badge-info">Luyện Quiz</span>',
                    actor: st ? st.name : q.studentId,
                    detail: 'Hoàn thành trắc nghiệm tác phẩm “' + (w ? w.title : q.workId) + '” — Đạt ' + (q.score != null ? q.score : '—') + ' điểm.'
                });
            }
        });

        tasks.forEach(function (t) {
            if (t.createdAt) {
                const gv = userMap[t.teacherId];
                logs.push({
                    time: t.createdAt,
                    badge: '<span class="badge badge-teacher">Giao đề bài</span>',
                    actor: gv ? gv.name : 'Giáo viên',
                    detail: 'Tạo bài tập “' + t.title + '” cho lớp ' + t.classTarget + '.'
                });
            }
        });

        logs.sort(function (a, b) {
            return new Date(b.time || 0) - new Date(a.time || 0);
        });

        const recentLogs = logs.slice(0, 12);
        if (recentLogs.length === 0) {
            activityBody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:1.5rem;color:var(--text-muted);">Chưa ghi nhận hoạt động hệ thống nào.</td></tr>';
        } else {
            activityBody.innerHTML = recentLogs.map(function (item) {
                return (
                    '<tr>' +
                    '<td style="white-space:nowrap;">' + formatDateTime(item.time) + '</td>' +
                    '<td>' + item.badge + '</td>' +
                    '<td><strong>' + escapeHtml(item.actor) + '</strong></td>' +
                    '<td>' + escapeHtml(item.detail) + '</td>' +
                    '</tr>'
                );
            }).join('');
        }
    }

    /* ========================================================================
       1B. ADMIN SCENE MODERATION (pages/admin-moderation.html)
       ======================================================================== */
    function initAdminModeration() {
        if (!global.VanFlowAuth.requireRole(['admin'])) return;

        let activeFilter = 'all';
        const filterBtns = document.querySelectorAll('[data-mod-filter]');

        function renderModerationQueue() {
            const listHost = document.getElementById('vf-ad-moderation-list');
            const modBadge = document.getElementById('vf-ad-mod-badge');
            const navBadge = document.getElementById('vf-ad-mod-nav-badge');
            if (!listHost || !global.VanFlowUI || typeof global.VanFlowUI.getSceneProposals !== 'function') return;

            const allProposals = global.VanFlowUI.getSceneProposals().slice().sort(function (a, b) {
                if (a.status === 'pending' && b.status !== 'pending') return -1;
                if (a.status !== 'pending' && b.status === 'pending') return 1;
                return new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0);
            });
            const pendingCount = allProposals.filter(function (p) { return p.status === 'pending'; }).length;

            [modBadge, navBadge].forEach(function (b) {
                if (!b) return;
                b.textContent = String(pendingCount);
                b.hidden = pendingCount === 0;
            });

            const filtered = activeFilter === 'all'
                ? allProposals
                : allProposals.filter(function (p) { return p.status === activeFilter; });

            if (filtered.length === 0) {
                listHost.innerHTML = '<div style="text-align:center;padding:1.5rem;color:var(--text-muted);">Không có đề xuất nào khớp bộ lọc hiện tại.</div>';
                return;
            }

            listHost.innerHTML = filtered.map(function (p) {
                const statusBadge = p.status === 'pending'
                    ? '<span class="badge badge-submitted">Chờ QTV duyệt</span>'
                    : (p.status === 'approved'
                        ? '<span class="badge badge-graded">Đã duyệt &amp; xuất bản</span>'
                        : '<span class="badge badge-error">Đã từ chối</span>');
                const prev = p.previousData || {};
                const next = p.proposedData || {};
                const prevSwap = prev.detailSwap || {};
                const nextSwap = next.detailSwap || {};
                const prevMotif = prev.motifLink || {};
                const nextMotif = next.motifLink || {};
                const prevChar = (prev.characters && prev.characters[0]) || {};
                const nextChar = (next.characters && next.characters[0]) || {};

                return (
                    '<article class="vf-proposal-card" data-proposal-id="' + escapeHtml(p.id) + '">' +
                    '<div class="vf-proposal-head">' +
                    '<div>' +
                    '<strong>' + escapeHtml(p.workTitle || p.workId) + '</strong> • ' + escapeHtml(next.title || p.sceneId) + ' ' +
                    '<span class="badge badge-info">' + (p.action === 'create' ? 'Tạo mới' : 'Chỉnh sửa') + '</span> ' + statusBadge +
                    '<div class="form-hint" style="margin:0.25rem 0 0;">Người gửi: <strong>' + escapeHtml(p.submittedByName || 'Giáo viên') + '</strong> • ' + formatDateTime(p.submittedAt) + (p.changeSummary ? ' • Tóm tắt: ' + escapeHtml(p.changeSummary) : '') + '</div>' +
                    '</div>' +
                    '</div>' +
                    '<div class="vf-proposal-diff">' +
                    '<div class="vf-proposal-col is-before">' +
                    '<div class="vf-proposal-col-title">Trước (bản hiện tại)</div>' +
                    (p.action === 'create'
                        ? '<div class="form-hint">Cảnh mới (chưa có trong bản công khai).</div>'
                        : '<div><strong>Cụm neo:</strong> ' + escapeHtml(prev.excerptAnchorText || '—') + '</div>' +
                          '<div><strong>Vỏ bọc:</strong> ' + escapeHtml(prevChar.surfaceText || '—') + '</div>' +
                          '<div><strong>Lõi tâm lý:</strong> ' + escapeHtml(prevChar.innerText || '—') + '</div>' +
                          '<div><strong>Công tắc:</strong> ' + escapeHtml(prevSwap.originalLabel || '—') + ' ↔ ' + escapeHtml(prevSwap.alteredLabel || '—') + '</div>' +
                          '<div><strong>Motif:</strong> ' + escapeHtml((prevMotif.startPoint && prevMotif.startPoint.label) || '—') + ' → ' + escapeHtml((prevMotif.endPoint && prevMotif.endPoint.label) || '—') + '</div>') +
                    '</div>' +
                    '<div class="vf-proposal-col is-after">' +
                    '<div class="vf-proposal-col-title">Sau (đề xuất của GV)</div>' +
                    '<div><strong>Cụm neo:</strong> ' + escapeHtml(next.excerptAnchorText || '—') + '</div>' +
                    '<div><strong>Vỏ bọc:</strong> ' + escapeHtml(nextChar.surfaceText || '—') + '</div>' +
                    '<div><strong>Lõi tâm lý:</strong> ' + escapeHtml(nextChar.innerText || '—') + '</div>' +
                    '<div><strong>Công tắc:</strong> ' + escapeHtml(nextSwap.originalLabel || '—') + ' ↔ ' + escapeHtml(nextSwap.alteredLabel || '—') + '</div>' +
                    '<div><strong>Motif:</strong> ' + escapeHtml((nextMotif.startPoint && nextMotif.startPoint.label) || '—') + ' → ' + escapeHtml((nextMotif.endPoint && nextMotif.endPoint.label) || '—') + '</div>' +
                    '</div>' +
                    '</div>' +
                    (p.status === 'pending'
                        ? '<div class="vf-proposal-actions">' +
                          '<input type="text" class="form-control vf-reject-input" data-reject-reason="' + escapeHtml(p.id) + '" placeholder="Lý do từ chối (nếu từ chối)...">' +
                          '<button type="button" class="btn btn-danger btn-sm" data-reject-btn="' + escapeHtml(p.id) + '">Từ chối</button>' +
                          '<button type="button" class="btn btn-primary btn-sm" data-approve-btn="' + escapeHtml(p.id) + '">Duyệt &amp; Xuất bản công khai</button>' +
                          '</div>'
                        : (p.status === 'rejected' && p.rejectReason
                            ? '<div class="form-hint" style="margin-top:0.5rem;color:var(--status-danger);">Lý do từ chối: ' + escapeHtml(p.rejectReason) + '</div>'
                            : '')) +
                    '</article>'
                );
            }).join('');

            listHost.querySelectorAll('[data-approve-btn]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const pid = btn.getAttribute('data-approve-btn');
                    const list = global.VanFlowUI.getSceneProposals();
                    const prop = list.find(function (item) { return item.id === pid; });
                    if (!prop || !prop.proposedData) return;

                    prop.status = 'approved';
                    prop.reviewedAt = new Date().toISOString();
                    global.VanFlowUI.saveApprovedSceneOverride(prop.workId, prop.proposedData);
                    global.VanFlowUI.saveSceneProposals(list);
                    global.VanFlowUI.pushPublicNotification({
                        id: 'pub-scene-' + prop.id,
                        userId: 'all',
                        targetRole: 'all',
                        type: 'system',
                        title: 'Cập nhật cảnh tương tác: ' + (prop.workTitle || prop.workId),
                        message: 'QTV đã duyệt đề xuất của ' + (prop.submittedByName || 'Giáo viên') + ' cho "' + (prop.proposedData.title || prop.sceneId) + '"' + (prop.changeSummary ? ' (' + prop.changeSummary + ')' : '') + '.',
                        link: 'pages/student-work-view.html?workId=' + encodeURIComponent(prop.workId),
                        isRead: false,
                        createdAt: new Date().toISOString()
                    });
                    notify('Đã duyệt và xuất bản công khai cảnh tương tác!', 'success');
                    renderModerationQueue();
                });
            });

            listHost.querySelectorAll('[data-reject-btn]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const pid = btn.getAttribute('data-reject-btn');
                    const reasonEl = listHost.querySelector('[data-reject-reason="' + pid + '"]');
                    const reason = reasonEl ? reasonEl.value.trim() : '';
                    if (!reason) {
                        notify('Vui lòng nhập lý do từ chối để Giáo viên chỉnh sửa lại.', 'warning');
                        if (reasonEl) reasonEl.focus();
                        return;
                    }
                    const list = global.VanFlowUI.getSceneProposals();
                    const prop = list.find(function (item) { return item.id === pid; });
                    if (!prop) return;

                    prop.status = 'rejected';
                    prop.rejectReason = reason;
                    prop.reviewedAt = new Date().toISOString();
                    global.VanFlowUI.saveSceneProposals(list);
                    global.VanFlowUI.pushPublicNotification({
                        id: 'pub-reject-' + prop.id,
                        targetUserId: prop.submittedById,
                        type: 'system',
                        title: 'Đề xuất cảnh bị từ chối: ' + (prop.workTitle || prop.workId),
                        message: 'Cảnh "' + ((prop.proposedData && prop.proposedData.title) || prop.sceneId) + '" chưa được duyệt. Lý do: ' + reason,
                        link: 'pages/teacher-work-manage.html?workId=' + encodeURIComponent(prop.workId),
                        isRead: false,
                        createdAt: new Date().toISOString()
                    });
                    notify('Đã từ chối đề xuất và gửi phản hồi cho Giáo viên.', 'info');
                    renderModerationQueue();
                });
            });
        }

        filterBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                activeFilter = btn.getAttribute('data-mod-filter') || 'all';
                filterBtns.forEach(function (b) {
                    const isAct = b === btn;
                    b.classList.toggle('btn-primary', isAct);
                    b.classList.toggle('btn-outline', !isAct);
                });
                renderModerationQueue();
            });
        });

        renderModerationQueue();
        global.addEventListener('vanflow:proposals-updated', renderModerationQueue);
    }

    /* ========================================================================
       2. ADMIN USER MANAGEMENT (pages/admin-user-management.html)
       ======================================================================== */
    async function initAdminUserManagement() {
        if (!global.VanFlowAuth.requireRole(['admin'])) return;

        const currentAdmin = global.VanFlowAuth.getCurrentUser();
        const addBtn = document.getElementById('vf-au-add-btn');
        const countBadge = document.getElementById('vf-au-count-badge');
        const searchInput = document.getElementById('vf-au-search');
        const roleFilter = document.getElementById('vf-au-role-filter');
        const statusFilter = document.getElementById('vf-au-status-filter');
        const usersBody = document.getElementById('vf-au-users-body');

        // User Create/Edit Modal
        const userModal = document.getElementById('vf-user-modal');
        const userModalTitle = document.getElementById('vf-user-modal-title');
        const userForm = document.getElementById('vf-user-form');
        const auId = document.getElementById('au-id');
        const auName = document.getElementById('au-name');
        const auEmail = document.getElementById('au-email');
        const auPassword = document.getElementById('au-password');
        const auRole = document.getElementById('au-role');
        const auClass = document.getElementById('au-class');

        // Confirm Disable/Activate Modal
        const confirmModal = document.getElementById('vf-confirm-user-modal');
        const confirmTitle = document.getElementById('vf-confirm-user-title');
        const confirmMsg = document.getElementById('vf-confirm-user-msg');
        const confirmExecBtn = document.getElementById('vf-confirm-user-exec');

        if (!usersBody || !userModal) return;

        let users = [];
        let pendingToggleUser = null;

        try {
            users = (await global.VanFlowAPI.getAll('users')) || [];
        } catch (err) {
            usersBody.innerHTML = '<tr><td colspan="6">' + escapeHtml(err.message) + '</td></tr>';
            return;
        }

        function roleBadgeHtml(role) {
            if (role === 'admin') return '<span class="badge badge-admin">Quản trị viên</span>';
            if (role === 'teacher') return '<span class="badge badge-teacher">Giáo viên</span>';
            return '<span class="badge badge-student">Học sinh</span>';
        }

        function renderUsersTable() {
            const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
            const rFilter = roleFilter ? roleFilter.value : '';
            const sFilter = statusFilter ? statusFilter.value : '';

            const filtered = users.filter(function (u) {
                const matchQ = !q ||
                    String(u.name || '').toLowerCase().indexOf(q) !== -1 ||
                    String(u.email || '').toLowerCase().indexOf(q) !== -1;
                const matchR = !rFilter || u.role === rFilter;
                const st = u.status || 'active';
                const matchS = !sFilter || st === sFilter;
                return matchQ && matchR && matchS;
            });

            if (countBadge) countBadge.textContent = filtered.length + ' tài khoản';

            if (filtered.length === 0) {
                usersBody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:1.5rem;color:var(--text-muted);">Không tìm thấy tài khoản phù hợp.</td></tr>';
                return;
            }

            usersBody.innerHTML = filtered.map(function (u) {
                const isDisabled = u.status === 'disabled';
                const isSelf = currentAdmin && currentAdmin.id === u.id;

                return (
                    '<tr>' +
                    '<td><strong>' + escapeHtml(u.name) + '</strong>' + (isSelf ? ' <span class="badge badge-info">Bạn</span>' : '') + '</td>' +
                    '<td>' + escapeHtml(u.email) + '</td>' +
                    '<td>' + roleBadgeHtml(u.role) + '</td>' +
                    '<td>' + escapeHtml((u.role !== 'admin' && (!Array.isArray(u.classCodes) || !u.classCodes.length)) ? 'Chưa có' : (u.class || 'Chưa có')) + '</td>' +
                    '<td><span class="badge ' + (isDisabled ? 'badge-disabled' : 'badge-active') + '">' + (isDisabled ? 'Vô hiệu hóa' : 'Hoạt động') + '</span></td>' +
                    '<td>' +
                    '<div style="display:flex;gap:0.35rem;flex-wrap:wrap;">' +
                    '<button type="button" class="btn btn-outline btn-sm" data-edit-user="' + escapeHtml(u.id) + '">Sửa</button>' +
                    (isSelf
                        ? ''
                        : '<button type="button" class="btn ' + (isDisabled ? 'btn-secondary' : 'btn-danger') + ' btn-sm" data-toggle-user="' + escapeHtml(u.id) + '">' +
                        (isDisabled ? 'Kích hoạt lại' : 'Vô hiệu hóa') +
                        '</button>') +
                    '</div>' +
                    '</td>' +
                    '</tr>'
                );
            }).join('');

            usersBody.querySelectorAll('[data-edit-user]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    openUserModal(btn.getAttribute('data-edit-user'));
                });
            });

            usersBody.querySelectorAll('[data-toggle-user]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const target = users.find(function (u) { return u.id === btn.getAttribute('data-toggle-user'); });
                    if (!target) return;
                    pendingToggleUser = target;
                    const willDisable = target.status !== 'disabled';
                    confirmTitle.textContent = willDisable ? 'Xác nhận vô hiệu hóa tài khoản' : 'Xác nhận kích hoạt lại tài khoản';
                    confirmMsg.innerHTML = willDisable
                        ? 'Bạn có chắc muốn <strong>vô hiệu hóa</strong> tài khoản <strong>' + escapeHtml(target.name) + '</strong> (' + escapeHtml(target.email) + ')? Người dùng này sẽ không thể đăng nhập cho tới khi được kích hoạt lại.'
                        : 'Khôi phục quyền truy cập cho tài khoản <strong>' + escapeHtml(target.name) + '</strong> (' + escapeHtml(target.email) + ')?';
                    confirmExecBtn.className = 'btn ' + (willDisable ? 'btn-danger' : 'btn-secondary');
                    confirmExecBtn.textContent = willDisable ? 'Vô hiệu hóa ngay' : 'Kích hoạt lại';
                    confirmModal.classList.add('is-open');
                });
            });
        }

        function openUserModal(userId) {
            ['err-au-name', 'err-au-email', 'err-au-password'].forEach(function (id) {
                const el = document.getElementById(id);
                if (el) el.textContent = '';
            });

            const user = userId ? users.find(function (u) { return u.id === userId; }) : null;
            if (user) {
                userModalTitle.textContent = 'Chỉnh sửa thông tin tài khoản';
                auId.value = user.id;
                auName.value = user.name || '';
                auEmail.value = user.email || '';
                auPassword.value = user.password || '';
                auRole.value = user.role || 'student';
                auClass.value = user.class || '';
            } else {
                userModalTitle.textContent = 'Tạo tài khoản người dùng mới';
                auId.value = '';
                auName.value = '';
                auEmail.value = '';
                auPassword.value = '123456';
                auRole.value = 'student';
                auClass.value = '12A1';
            }
            userModal.classList.add('is-open');
        }

        function closeUserModal() {
            userModal.classList.remove('is-open');
        }

        function closeConfirmModal() {
            confirmModal.classList.remove('is-open');
            pendingToggleUser = null;
        }

        userModal.querySelectorAll('[data-close-user-modal]').forEach(function (b) {
            b.addEventListener('click', closeUserModal);
        });
        confirmModal.querySelectorAll('[data-close-confirm-modal]').forEach(function (b) {
            b.addEventListener('click', closeConfirmModal);
        });

        if (confirmExecBtn) {
            confirmExecBtn.addEventListener('click', async function () {
                if (!pendingToggleUser) return;
                const nextStatus = pendingToggleUser.status === 'disabled' ? 'active' : 'disabled';
                try {
                    const updated = await global.VanFlowAPI.update('users', pendingToggleUser.id, { status: nextStatus });
                    const idx = users.findIndex(function (u) { return u.id === pendingToggleUser.id; });
                    if (idx !== -1) users[idx] = updated;
                    closeConfirmModal();
                    renderUsersTable();
                    notify(nextStatus === 'disabled' ? 'Đã vô hiệu hóa tài khoản.' : 'Đã kích hoạt lại tài khoản.', 'success');
                } catch (err) {
                    notify(err.message, 'error');
                }
            });
        }

        userForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const nameVal = auName.value.trim();
            const emailVal = auEmail.value.trim();
            const passVal = auPassword.value.trim();
            let ok = true;

            if (!nameVal) {
                document.getElementById('err-au-name').textContent = 'Vui lòng nhập họ và tên.';
                ok = false;
            } else {
                document.getElementById('err-au-name').textContent = '';
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailVal || !emailRegex.test(emailVal)) {
                document.getElementById('err-au-email').textContent = 'Vui lòng nhập địa chỉ email hợp lệ.';
                ok = false;
            } else if (users.some(function (u) { return u.email.toLowerCase() === emailVal.toLowerCase() && u.id !== auId.value; })) {
                document.getElementById('err-au-email').textContent = 'Email này đã tồn tại trong hệ thống.';
                ok = false;
            } else {
                document.getElementById('err-au-email').textContent = '';
            }

            if (!passVal || passVal.length < 4) {
                document.getElementById('err-au-password').textContent = 'Mật khẩu tối thiểu 4 ký tự.';
                ok = false;
            } else {
                document.getElementById('err-au-password').textContent = '';
            }

            if (!ok) return;

            const payload = {
                name: nameVal,
                email: emailVal,
                password: passVal,
                role: auRole.value,
                class: auRole.value === 'admin' ? '' : auClass.value.trim()
            };

            try {
                if (auId.value) {
                    const updated = await global.VanFlowAPI.update('users', auId.value, payload);
                    const idx = users.findIndex(function (u) { return u.id === auId.value; });
                    if (idx !== -1) users[idx] = updated;
                    notify('Đã cập nhật thông tin tài khoản!', 'success');
                } else {
                    payload.status = 'active';
                    if (payload.role === 'student') payload.essayAvg = 0;
                    const created = await global.VanFlowAPI.create('users', payload);
                    users.push(created);
                    notify('Đã tạo tài khoản mới thành công!', 'success');
                }
                renderUsersTable();
                closeUserModal();
            } catch (err) {
                notify(err.message, 'error');
            }
        });

        if (addBtn) addBtn.addEventListener('click', function () { openUserModal(null); });
        if (searchInput) searchInput.addEventListener('input', renderUsersTable);
        if (roleFilter) roleFilter.addEventListener('change', renderUsersTable);
        if (statusFilter) statusFilter.addEventListener('change', renderUsersTable);

        renderUsersTable();
    }

    /* ========================================================================
       3. ADMIN CONFIG & GENRES CRUD (pages/admin-config.html)
       ======================================================================== */
    async function initAdminConfig() {
        if (!global.VanFlowAuth.requireRole(['admin'])) return;

        const addGenreBtn = document.getElementById('vf-gn-add-btn');
        const genreCountBadge = document.getElementById('vf-gn-count');
        const genreBody = document.getElementById('vf-gn-body');

        const genreModal = document.getElementById('vf-genre-modal');
        const genreModalTitle = document.getElementById('vf-genre-modal-title');
        const genreForm = document.getElementById('vf-genre-form');
        const gnId = document.getElementById('gn-id');
        const gnName = document.getElementById('gn-name');
        const gnDesc = document.getElementById('gn-desc');

        // System Config Form (localStorage)
        const cfgForm = document.getElementById('vf-sys-cfg-form');
        const cfgMinWords = document.getElementById('cfg-min-words');
        const cfgMaxScore = document.getElementById('cfg-max-score');
        const cfgAiEnabled = document.getElementById('cfg-ai-enabled');
        const cfgAiGrading = document.getElementById('cfg-ai-grading');
        const cfgSavedAt = document.getElementById('vf-cfg-saved-at');
        const cfgResetBtn = document.getElementById('vf-cfg-reset-btn');

        if (!genreBody || !cfgForm) return;

        let genres = [];
        let works = [];

        try {
            const res = await Promise.all([
                global.VanFlowAPI.getAll('genres'),
                global.VanFlowAPI.getAll('works')
            ]);
            genres = res[0] || [];
            works = res[1] || [];
        } catch (err) {
            genreBody.innerHTML = '<tr><td colspan="5">' + escapeHtml(err.message) + '</td></tr>';
            return;
        }

        function renderGenresTable() {
            if (genreCountBadge) genreCountBadge.textContent = genres.length + ' thể loại';

            if (genres.length === 0) {
                genreBody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:1.5rem;color:var(--text-muted);">Chưa có danh mục thể loại nào.</td></tr>';
                return;
            }

            genreBody.innerHTML = genres.map(function (g) {
                const workCount = works.filter(function (w) { return w.genreId === g.id; }).length;
                const isArchived = g.status === 'archived';

                return (
                    '<tr>' +
                    '<td><strong>' + escapeHtml(g.name) + '</strong></td>' +
                    '<td>' + escapeHtml(g.description || '—') + '</td>' +
                    '<td><strong>' + workCount + '</strong> tác phẩm</td>' +
                    '<td><span class="badge ' + (isArchived ? 'badge-archived' : 'badge-active') + '">' + (isArchived ? 'Đã lưu trữ' : 'Kích hoạt') + '</span></td>' +
                    '<td>' +
                    '<div style="display:flex;gap:0.35rem;flex-wrap:wrap;">' +
                    '<button type="button" class="btn btn-outline btn-sm" data-edit-genre="' + escapeHtml(g.id) + '">Sửa</button>' +
                    '<button type="button" class="btn btn-ghost btn-sm" data-toggle-genre="' + escapeHtml(g.id) + '">' + (isArchived ? 'Kích hoạt' : 'Lưu trữ') + '</button>' +
                    '</div>' +
                    '</td>' +
                    '</tr>'
                );
            }).join('');

            genreBody.querySelectorAll('[data-edit-genre]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    openGenreModal(btn.getAttribute('data-edit-genre'));
                });
            });

            genreBody.querySelectorAll('[data-toggle-genre]').forEach(function (btn) {
                btn.addEventListener('click', async function () {
                    const id = btn.getAttribute('data-toggle-genre');
                    const g = genres.find(function (item) { return item.id === id; });
                    if (!g) return;
                    const nextStatus = g.status === 'archived' ? 'active' : 'archived';
                    try {
                        const updated = await global.VanFlowAPI.update('genres', id, { status: nextStatus });
                        const idx = genres.findIndex(function (item) { return item.id === id; });
                        if (idx !== -1) genres[idx] = updated;
                        renderGenresTable();
                        notify(nextStatus === 'archived' ? 'Đã lưu trữ thể loại.' : 'Đã kích hoạt thể loại.', 'success');
                    } catch (err) {
                        notify(err.message, 'error');
                    }
                });
            });
        }

        function openGenreModal(genreId) {
            document.getElementById('err-gn-name').textContent = '';
            const g = genreId ? genres.find(function (item) { return item.id === genreId; }) : null;
            if (g) {
                genreModalTitle.textContent = 'Chỉnh sửa thể loại văn học';
                gnId.value = g.id;
                gnName.value = g.name || '';
                gnDesc.value = g.description || '';
            } else {
                genreModalTitle.textContent = 'Thêm thể loại văn học mới';
                gnId.value = '';
                gnName.value = '';
                gnDesc.value = '';
            }
            genreModal.classList.add('is-open');
        }

        function closeGenreModal() {
            genreModal.classList.remove('is-open');
        }

        genreModal.querySelectorAll('[data-close-genre-modal]').forEach(function (b) {
            b.addEventListener('click', closeGenreModal);
        });

        genreForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const nameVal = gnName.value.trim();
            if (!nameVal) {
                document.getElementById('err-gn-name').textContent = 'Vui lòng nhập tên thể loại.';
                return;
            }
            document.getElementById('err-gn-name').textContent = '';

            const payload = {
                name: nameVal,
                description: gnDesc.value.trim()
            };

            try {
                if (gnId.value) {
                    const updated = await global.VanFlowAPI.update('genres', gnId.value, payload);
                    const idx = genres.findIndex(function (item) { return item.id === gnId.value; });
                    if (idx !== -1) genres[idx] = updated;
                    notify('Đã cập nhật thể loại!', 'success');
                } else {
                    payload.status = 'active';
                    const created = await global.VanFlowAPI.create('genres', payload);
                    genres.push(created);
                    notify('Đã thêm thể loại mới!', 'success');
                }
                renderGenresTable();
                closeGenreModal();
            } catch (err) {
                notify(err.message, 'error');
            }
        });

        if (addGenreBtn) addGenreBtn.addEventListener('click', function () { openGenreModal(null); });

        // System Configuration (localStorage)
        function loadSystemConfig() {
            const defaults = {
                minWordCount: 300,
                defaultMaxScore: 10,
                aiEnabled: true,
                aiGradingEnabled: true,
                updatedAt: ''
            };
            let cfg = defaults;
            try {
                const raw = global.localStorage.getItem(CONFIG_STORAGE_KEY);
                if (raw) cfg = Object.assign({}, defaults, JSON.parse(raw));
            } catch (e) {
                cfg = defaults;
            }

            cfgMinWords.value = cfg.minWordCount;
            cfgMaxScore.value = String(cfg.defaultMaxScore);
            cfgAiEnabled.checked = Boolean(cfg.aiEnabled);
            cfgAiGrading.checked = Boolean(cfg.aiGradingEnabled);
            cfgSavedAt.textContent = cfg.updatedAt
                ? 'Lần cập nhật cuối: ' + formatDateTime(cfg.updatedAt)
                : 'Đang dùng cấu hình mặc định.';
        }

        cfgForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const wordsVal = Number(cfgMinWords.value);
            if (Number.isNaN(wordsVal) || wordsVal < 50 || wordsVal > 5000) {
                document.getElementById('err-cfg-words').textContent = 'Số từ tối thiểu phải từ 50 đến 5000.';
                return;
            }
            document.getElementById('err-cfg-words').textContent = '';

            const nextCfg = {
                minWordCount: wordsVal,
                defaultMaxScore: Number(cfgMaxScore.value) || 10,
                aiEnabled: cfgAiEnabled.checked,
                aiGradingEnabled: cfgAiGrading.checked,
                updatedAt: new Date().toISOString()
            };

            global.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(nextCfg));
            cfgSavedAt.textContent = 'Lần cập nhật cuối: ' + formatDateTime(nextCfg.updatedAt);
            notify('Đã lưu tham số cấu hình hệ thống vào localStorage!', 'success');
        });

        if (cfgResetBtn) {
            cfgResetBtn.addEventListener('click', function () {
                global.localStorage.removeItem(CONFIG_STORAGE_KEY);
                loadSystemConfig();
                notify('Đã khôi phục cấu hình mặc định.', 'info');
            });
        }

        renderGenresTable();
        loadSystemConfig();

        // Admin SVG Knowledge Map Audit Panel
        const auditSelect = document.getElementById('vf-admin-svg-work-select');
        const auditMount = document.getElementById('vf-admin-svg-mount');
        const auditEditLink = document.getElementById('vf-admin-svg-edit-link');
        const auditViewLink = document.getElementById('vf-admin-svg-view-link');
        if (auditSelect && auditMount && global.VanFlowSvgMap && works.length) {
            auditSelect.innerHTML = works.map(function (w) {
                return '<option value="' + escapeHtml(w.id) + '">' + escapeHtml(w.title) + ' — ' + escapeHtml(w.author) + '</option>';
            }).join('');
            const updateAuditLinks = function (wid) {
                if (auditEditLink) auditEditLink.href = './teacher-work-manage.html?workId=' + encodeURIComponent(wid);
                if (auditViewLink) auditViewLink.href = './student-work-view.html?workId=' + encodeURIComponent(wid);
            };
            const firstWid = works[0].id;
            updateAuditLinks(firstWid);
            const auditMap = global.VanFlowSvgMap.mount(auditMount, {
                workId: firstWid,
                role: 'admin',
                auditMode: true,
                readOnly: true
            });
            auditSelect.addEventListener('change', function () {
                const wid = auditSelect.value;
                updateAuditLinks(wid);
                if (auditMap) auditMap.setWork(wid);
            });
        }
    }

    /* ========================================================================
       BOOTSTRAP
       ======================================================================== */
    function init() {
        const page = getPageType();
        if (page === 'admin-dashboard') initAdminDashboard();
        else if (page === 'admin-moderation') initAdminModeration();
        else if (page === 'admin-user-management') initAdminUserManagement();
        else if (page === 'admin-config') initAdminConfig();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(window);