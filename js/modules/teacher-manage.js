/**
 * VănFlow Stage 5 Module: Teacher Management & Content Builder (js/modules/teacher-manage.js)
 * Requires role: ['teacher']
 * Covers:
 *  1. pages/teacher-dashboard.html
 *  2. pages/teacher-work-manage.html (Works CRUD + Interactive SVG Node & Connection Builder)
 *  3. pages/teacher-outline-build.html (Sample Outlines CRUD)
 *  4. pages/teacher-assignment.html (Writing Tasks CRUD + Class Submission Tracker)
 */
(function (global) {
    'use strict';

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

    function notify(msg, type, duration) {
        if (global.VanFlowUI && typeof global.VanFlowUI.toast === 'function') {
            global.VanFlowUI.toast(msg, type || 'info', duration);
        }
    }

    function parseClasses(classStr) {
        return String(classStr || '')
            .split(',')
            .map(function (c) { return c.trim(); })
            .filter(Boolean);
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

    function formatDateOnly(iso) {
        if (!iso) return '—';
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return '—';
        return d.toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    }

    function toLocalDatetimeInputValue(iso) {
        const d = iso ? new Date(iso) : new Date(Date.now() + 7 * 24 * 3600 * 1000);
        if (Number.isNaN(d.getTime())) return '';
        const pad = function (n) { return String(n).padStart(2, '0'); };
        return (
            d.getFullYear() + '-' +
            pad(d.getMonth() + 1) + '-' +
            pad(d.getDate()) + 'T' +
            pad(d.getHours()) + ':' +
            pad(d.getMinutes())
        );
    }

    /* ========================================================================
       1. TEACHER DASHBOARD (pages/teacher-dashboard.html)
       ======================================================================== */
    async function initTeacherDashboard() {
        if (!global.VanFlowAuth.requireRole(['teacher'])) return;

        const teacher = global.VanFlowAuth.getCurrentUser();
        const subtitleEl = document.getElementById('vf-td-subtitle');
        const statsGrid = document.getElementById('vf-td-stats');
        const pendingBadge = document.getElementById('vf-td-pending-count');
        const pendingBody = document.getElementById('vf-td-pending-body');
        const progressBody = document.getElementById('vf-td-progress-body');

        if (!statsGrid || !pendingBody || !progressBody || !teacher) return;

        let users = [];
        let works = [];
        let tasks = [];
        let subs = [];
        let myClasses = [];
        let students = [];

        try {
            const res = await Promise.all([
                global.VanFlowAPI.getAll('users'),
                global.VanFlowAPI.getAll('works'),
                global.VanFlowAPI.getAll('writingTasks'),
                global.VanFlowAPI.getAll('essaySubmissions'),
                global.VanFlowAuth.getTeacherClasses(teacher.id),
                global.VanFlowAuth.getStudentsForTeacher(teacher.id)
            ]);
            users = res[0] || [];
            works = res[1] || [];
            tasks = res[2] || [];
            subs = res[3] || [];
            myClasses = res[4] || [];
            students = (res[5] || []).filter(function (u) { return u.status !== 'disabled'; });

            const classNames = myClasses.map(function (c) { return c.name || c.code; }).filter(Boolean);
            const classDisplay = classNames.length ? classNames.join(', ') : 'Chưa có lớp';

            if (subtitleEl) {
                subtitleEl.textContent = 'Phụ trách lớp: ' + classDisplay + ' • Theo dõi bài nộp và chấm điểm.';
            }

            const myClassCodes = myClasses.map(function (c) { return String(c.code || '').trim().toUpperCase(); }).filter(Boolean);
            const myTasks = tasks.filter(function (t) {
                if (t.teacherId === teacher.id) return true;
                if (!myClassCodes.length || !t.classCode) return false;
                const tCodes = String(t.classCode).split(',').map(function (s) { return s.trim().toUpperCase(); }).filter(Boolean);
                return tCodes.some(function (tc) { return myClassCodes.indexOf(tc) !== -1; });
            });

            const myTaskIds = {};
            myTasks.forEach(function (t) { myTaskIds[t.id] = t; });

            const userMap = {};
            users.forEach(function (u) { userMap[u.id] = u; });

            const relevantSubs = subs.filter(function (s) { return Boolean(myTaskIds[s.taskId]); });
            const pendingSubs = relevantSubs
                .filter(function (s) { return s.status === 'submitted'; })
                .sort(function (a, b) {
                    return new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0);
                });

            const gradedSubs = relevantSubs.filter(function (s) {
                return s.status === 'graded' && s.scores && s.scores.total != null;
            });

            const classAvg = gradedSubs.length
                ? (gradedSubs.reduce(function (sum, s) { return sum + Number(s.scores.total); }, 0) / gradedSubs.length).toFixed(2)
                : (students.length
                    ? (students.reduce(function (sum, st) { return sum + Number(st.essayAvg || 0); }, 0) / students.length).toFixed(2)
                    : '—');

            const openTasksCount = myTasks.filter(function (t) { return t.status === 'open'; }).length;

            statsGrid.innerHTML =
                '<div class="stat-card"><div class="stat-label">Tổng số Học sinh</div><div class="stat-value">' + students.length + '</div><div class="stat-meta">Lớp: ' + escapeHtml(classDisplay) + '</div></div>' +
                '<div class="stat-card"><div class="stat-label">Bài tập đang mở</div><div class="stat-value">' + openTasksCount + '</div><div class="stat-meta">Tổng ' + myTasks.length + ' đề đã giao</div></div>' +
                '<div class="stat-card"><div class="stat-label">Bài viết chờ chấm</div><div class="stat-value" style="color:var(--accent-primary);">' + pendingSubs.length + '</div><div class="stat-meta">Cần phản hồi điểm</div></div>' +
                '<div class="stat-card"><div class="stat-label">Điểm trung bình lớp</div><div class="stat-value" style="color:var(--accent-secondary);">' + escapeHtml(classAvg) + '</div><div class="stat-meta">Thang điểm 10 (' + gradedSubs.length + ' bài đã chấm)</div></div>';

            if (pendingBadge) {
                pendingBadge.textContent = pendingSubs.length + ' bài chờ chấm';
            }

            if (pendingSubs.length === 0) {
                pendingBody.innerHTML =
                    '<tr><td colspan="4" style="text-align:center;padding:1.5rem;color:var(--text-muted);">' +
                    'Hiện không có bài viết mới nào đang chờ chấm.' +
                    '</td></tr>';
            } else {
                pendingBody.innerHTML = pendingSubs.map(function (s) {
                    const st = userMap[s.studentId];
                    const tsk = myTaskIds[s.taskId];
                    return (
                        '<tr>' +
                        '<td><strong>' + escapeHtml(st ? st.name : s.studentId) + '</strong><br><span class="badge badge-info">Lớp ' + escapeHtml(st ? st.class : '—') + '</span></td>' +
                        '<td>' + escapeHtml(tsk ? tsk.title : s.taskId) + '</td>' +
                        '<td><strong>' + escapeHtml(s.wordCount || 0) + ' từ</strong><br><span style="font-size:0.75rem;color:var(--text-muted);">' + formatDateTime(s.submittedAt) + '</span></td>' +
                        '<td><a class="btn btn-primary btn-sm" href="./teacher-grading.html?submissionId=' + encodeURIComponent(s.id) + '">Chấm bài</a></td>' +
                        '</tr>'
                    );
                }).join('');
            }

            if (myTasks.length === 0) {
                progressBody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:1.5rem;color:var(--text-muted);">Chưa có bài tập nào được giao.</td></tr>';
            } else {
                progressBody.innerHTML = myTasks.map(function (t) {
                    const targetClasses = parseClasses(t.classTarget);
                    const classStudents = students.filter(function (u) {
                        return targetClasses.length === 0 || targetClasses.indexOf(String(u.class || '').trim()) !== -1;
                    });
                    const totalSt = Math.max(1, classStudents.length);
                    const taskSubs = subs.filter(function (s) {
                        return s.taskId === t.id && (s.status === 'submitted' || s.status === 'graded');
                    });
                    const taskGraded = taskSubs.filter(function (s) { return s.status === 'graded' && s.scores && s.scores.total != null; });
                    const pct = Math.min(100, Math.round((taskSubs.length / totalSt) * 100));
                    const avgTask = taskGraded.length
                        ? (taskGraded.reduce(function (sum, s) { return sum + Number(s.scores.total); }, 0) / taskGraded.length).toFixed(1) + '/10'
                        : '—';

                    return (
                        '<tr>' +
                        '<td>' +
                        '<a href="./teacher-assignment.html?taskId=' + encodeURIComponent(t.id) + '" style="font-weight:700;">' + escapeHtml(t.title) + '</a><br>' +
                        '<span style="font-size:0.75rem;color:var(--text-muted);">Lớp ' + escapeHtml(t.classTarget || t.classCode || '—') + ' • ' + (t.status === 'open' ? 'Đang mở' : 'Đã đóng') + '</span>' +
                        '</td>' +
                        '<td>' + formatDateOnly(t.deadline) + '</td>' +
                        '<td style="min-width:130px;">' +
                        '<div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:600;">' +
                        '<span>' + taskSubs.length + '/' + classStudents.length + ' HS</span><span>' + pct + '%</span>' +
                        '</div>' +
                        '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +
                        '</td>' +
                        '<td><strong>' + escapeHtml(avgTask) + '</strong></td>' +
                        '</tr>'
                    );
                }).join('');
            }
        } catch (err) {
            const msg = escapeHtml((err && err.message) || 'Không thể tải dữ liệu bảng điều khiển.');
            statsGrid.innerHTML =
                '<div class="stat-card" style="grid-column:1 / -1;text-align:center;">' +
                '<div class="stat-label">Lỗi tải dữ liệu</div>' +
                '<p style="margin:0.5rem 0;color:var(--text-secondary);">' + msg + '</p>' +
                '<button type="button" class="btn btn-primary btn-sm" id="vf-td-retry-btn">Thử tải lại</button>' +
                '</div>';
            pendingBody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:1.25rem;color:var(--text-muted);">Không thể tải danh sách bài chờ chấm.</td></tr>';
            progressBody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:1.25rem;color:var(--text-muted);">Không thể tải tiến độ bài tập.</td></tr>';
            const retryBtn = document.getElementById('vf-td-retry-btn');
            if (retryBtn) {
                retryBtn.addEventListener('click', function () {
                    initTeacherDashboard();
                });
            }
        } finally {
            if (statsGrid.querySelector('.skeleton')) {
                statsGrid.innerHTML = '<div class="stat-card"><div class="stat-label">Tổng số Học sinh</div><div class="stat-value">0</div></div>';
            }
        }
    }

    /* ========================================================================
       2. TEACHER WORK MANAGE & SVG BUILDER (pages/teacher-work-manage.html)
       ======================================================================== */
    async function initTeacherWorkManage() {
        if (!global.VanFlowAuth.requireRole(['teacher', 'admin'])) return;

        const currentUser = global.VanFlowAuth.getCurrentUser();
        const isAdmin = currentUser && currentUser.role === 'admin';
        const modQuickLink = document.getElementById('vf-admin-mod-quicklink');
        if (modQuickLink) modQuickLink.hidden = !isAdmin;

        const searchInput = document.getElementById('vf-wm-search');
        const genreFilter = document.getElementById('vf-wm-genre-filter');
        const statusFilter = document.getElementById('vf-wm-status-filter');
        const addWorkBtn = document.getElementById('vf-wm-add-btn');
        const worksBody = document.getElementById('vf-wm-works-body');

        // Work Modal elements
        const workModal = document.getElementById('vf-work-modal');
        const workModalTitle = document.getElementById('vf-work-modal-title');
        const workForm = document.getElementById('vf-work-form');
        const wmId = document.getElementById('wm-work-id');
        const wmTitle = document.getElementById('wm-work-title');
        const wmAuthor = document.getElementById('wm-work-author');
        const wmGenre = document.getElementById('wm-work-genre');
        const wmPeriod = document.getElementById('wm-work-period');
        const wmSummary = document.getElementById('wm-work-summary');
        const wmTheme = document.getElementById('wm-work-theme');
        const wmFullTextUrl = document.getElementById('wm-work-fulltext-url');
        const wmContent = document.getElementById('wm-work-content');
        const anchorSelect = document.getElementById('vf-insert-anchor-select');
        const anchorBtn = document.getElementById('vf-insert-anchor-btn');

        // Interactive Scene Editor elements
        const mapWorkSelect = document.getElementById('vf-map-work-select');
        const newSceneBtn = document.getElementById('vf-se-new-scene-btn');
        const previewLink = document.getElementById('vf-se-preview-link');
        const roleBanner = document.getElementById('vf-se-role-banner');
        const pendingCountBadge = document.getElementById('vf-se-pending-count');
        const excerptBox = document.getElementById('vf-se-excerpt-box');
        const selectionFab = document.getElementById('vf-selection-fab');
        const scenePillsEl = document.getElementById('vf-se-scene-pills');
        const livePreviewEl = document.getElementById('vf-se-live-preview');
        const seForm = document.getElementById('vf-se-form');
        const seSceneId = document.getElementById('se-scene-id');
        const seOccurrence = document.getElementById('se-occurrence-index');
        const seTitle = document.getElementById('se-title');
        const seHighlight = document.getElementById('se-highlight');
        const seAddCharBtn = document.getElementById('vf-se-add-char-btn');
        const seCharsList = document.getElementById('vf-se-chars-list');
        const seSwapOrig = document.getElementById('se-swap-orig');
        const seSwapAlt = document.getElementById('se-swap-alt');
        const seSwapOrigCons = document.getElementById('se-swap-orig-cons');
        const seSwapAltCons = document.getElementById('se-swap-alt-cons');
        const seMotifStart = document.getElementById('se-motif-start');
        const seMotifEnd = document.getElementById('se-motif-end');
        const seMotifInsight = document.getElementById('se-motif-insight');
        const seChangeSummary = document.getElementById('se-change-summary');
        const seSubmitBtn = document.getElementById('vf-se-submit-btn');

        if (!worksBody || !excerptBox || !seForm) return;

        if (roleBanner) {
            roleBanner.textContent = isAdmin
                ? 'Chế độ QTV: Xuất bản trực tiếp lên kho công khai'
                : 'Chế độ Giáo viên: Lưu & gửi đề xuất chờ QTV duyệt';
        }
        if (seSubmitBtn) {
            seSubmitBtn.textContent = isAdmin ? 'Xuất bản trực tiếp' : 'Lưu & gửi QTV duyệt';
        }

        let genres = [];
        let works = [];
        let allNodes = [];
        const urlParams = new URLSearchParams(global.location.search);
        let currentWorkId = urlParams.get('workId') || '';
        let activeSceneId = null;
        let editingChars = [];
        let pendingFabText = '';
        let pendingFabOccurrence = 0;

        try {
            const res = await Promise.all([
                global.VanFlowAPI.getAll('genres'),
                global.VanFlowAPI.getAll('works'),
                global.VanFlowAPI.getAll('workNodes')
            ]);
            genres = res[0] || [];
            works = (res[1] || []).map(function (w) {
                return (global.VanFlowUI && typeof global.VanFlowUI.mergeApprovedScenesIntoWork === 'function')
                    ? global.VanFlowUI.mergeApprovedScenesIntoWork(w)
                    : w;
            });
            allNodes = res[2] || [];
        } catch (err) {
            worksBody.innerHTML = '<tr><td colspan="6">' + escapeHtml(err.message) + '</td></tr>';
            return;
        }

        const genreMap = {};
        genres.forEach(function (g) { genreMap[g.id] = g.name; });

        function getCurrentWork() {
            return works.find(function (w) { return w.id === currentWorkId; }) || works[0] || null;
        }

        function getWorkScenes(work) {
            if (!work) return [];
            return (work.interactiveLab && Array.isArray(work.interactiveLab.scenes))
                ? work.interactiveLab.scenes.slice()
                : [];
        }

        function getVisiblePendingProposals(workId) {
            if (!global.VanFlowUI || typeof global.VanFlowUI.getSceneProposals !== 'function') return [];
            return global.VanFlowUI.getSceneProposals().filter(function (p) {
                if (!p || p.status !== 'pending' || p.workId !== workId) return false;
                return isAdmin || p.submittedById === (currentUser && currentUser.id);
            });
        }

        function populateGenreDropdowns() {
            const opts = genres.map(function (g) {
                return '<option value="' + escapeHtml(g.id) + '">' + escapeHtml(g.name) + '</option>';
            }).join('');
            if (genreFilter) genreFilter.innerHTML = '<option value="">Tất cả thể loại</option>' + opts;
            if (wmGenre) wmGenre.innerHTML = opts;
        }

        function populateMapWorkDropdown() {
            if (!mapWorkSelect) return;
            mapWorkSelect.innerHTML = works.map(function (w) {
                return '<option value="' + escapeHtml(w.id) + '">' + escapeHtml(w.title) + ' — ' + escapeHtml(w.author) + '</option>';
            }).join('');
            if (!currentWorkId || !works.some(function (w) { return w.id === currentWorkId; })) {
                currentWorkId = works[0] ? works[0].id : '';
            }
            mapWorkSelect.value = currentWorkId;
            if (previewLink && currentWorkId) {
                previewLink.href = './student-work-view.html?workId=' + encodeURIComponent(currentWorkId);
            }
        }

        function renderWorksTable() {
            const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
            const gId = genreFilter ? genreFilter.value : '';
            const st = statusFilter ? statusFilter.value : '';

            const filtered = works.filter(function (w) {
                const matchQ = !q ||
                    String(w.title || '').toLowerCase().indexOf(q) !== -1 ||
                    String(w.author || '').toLowerCase().indexOf(q) !== -1;
                const matchG = !gId || w.genreId === gId;
                const matchSt = !st || w.status === st;
                return matchQ && matchG && matchSt;
            });

            if (filtered.length === 0) {
                worksBody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:1.5rem;color:var(--text-muted);">Không tìm thấy tác phẩm phù hợp.</td></tr>';
                return;
            }

            worksBody.innerHTML = filtered.map(function (w) {
                const sceneCount = getWorkScenes(w).length;
                const isArchived = w.status === 'archived';
                const isSelected = w.id === currentWorkId;
                const ftUrl = /^https?:\/\/.+/i.test(String(w.fullTextUrl || '').trim()) ? String(w.fullTextUrl).trim() : '';
                const extIcon = (global.VanFlowIcons && global.VanFlowIcons.renderIcon) ? global.VanFlowIcons.renderIcon('externalLink') : '';
                const ftHtml = ftUrl
                    ? '<div style="margin-top:0.2rem;"><a class="vf-inline-btn-icon" style="font-size:0.75rem;color:var(--accent-secondary);" href="' + escapeHtml(ftUrl) + '" target="_blank" rel="noopener noreferrer">' + extIcon + ' Đọc toàn văn</a></div>'
                    : '<div style="margin-top:0.2rem;font-size:0.73rem;color:var(--text-muted);">Chưa gắn link toàn văn</div>';
                return (
                    '<tr' + (isSelected ? ' style="background:var(--bg-surface-alt);"' : '') + '>' +
                    '<td><strong>' + escapeHtml(w.title) + '</strong><br><span style="font-size:0.78rem;color:var(--text-muted);">' + escapeHtml(w.author) + '</span>' + ftHtml + '</td>' +
                    '<td><span class="badge badge-info">' + escapeHtml(genreMap[w.genreId] || 'Văn học') + '</span></td>' +
                    '<td>' + escapeHtml(w.period || '—') + '</td>' +
                    '<td><strong>' + sceneCount + '</strong> cảnh</td>' +
                    '<td><span class="badge ' + (isArchived ? 'badge-archived' : 'badge-published') + '">' + (isArchived ? 'Đã lưu trữ' : 'Đang xuất bản') + '</span></td>' +
                    '<td>' +
                    '<div style="display:flex;gap:0.35rem;flex-wrap:wrap;">' +
                    '<button type="button" class="btn btn-outline btn-sm" data-edit-work="' + escapeHtml(w.id) + '">Sửa</button>' +
                    '<button type="button" class="btn ' + (isSelected ? 'btn-primary' : 'btn-secondary') + ' btn-sm" data-map-work="' + escapeHtml(w.id) + '">Biên tập cảnh</button>' +
                    '<button type="button" class="btn btn-ghost btn-sm" data-toggle-archive="' + escapeHtml(w.id) + '">' + (isArchived ? 'Khôi phục' : 'Lưu trữ') + '</button>' +
                    '</div>' +
                    '</td>' +
                    '</tr>'
                );
            }).join('');

            worksBody.querySelectorAll('[data-edit-work]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    openWorkModal(btn.getAttribute('data-edit-work'));
                });
            });

            worksBody.querySelectorAll('[data-map-work]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    currentWorkId = btn.getAttribute('data-map-work');
                    activeSceneId = null;
                    if (mapWorkSelect) mapWorkSelect.value = currentWorkId;
                    if (previewLink) previewLink.href = './student-work-view.html?workId=' + encodeURIComponent(currentWorkId);
                    renderWorksTable();
                    renderSceneEditor();
                    const sec = document.getElementById('vf-scene-editor-section');
                    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
            });

            worksBody.querySelectorAll('[data-toggle-archive]').forEach(function (btn) {
                btn.addEventListener('click', async function () {
                    const id = btn.getAttribute('data-toggle-archive');
                    const target = works.find(function (w) { return w.id === id; });
                    if (!target) return;
                    const nextStatus = target.status === 'archived' ? 'published' : 'archived';
                    try {
                        const updated = nextStatus === 'archived'
                            ? await global.VanFlowAPI.archive('works', id, 'archived')
                            : await global.VanFlowAPI.update('works', id, { status: 'published' });
                        const idx = works.findIndex(function (w) { return w.id === id; });
                        if (idx !== -1) works[idx] = updated;
                        renderWorksTable();
                        notify(nextStatus === 'archived' ? 'Đã lưu trữ tác phẩm.' : 'Đã khôi phục xuất bản tác phẩm.', 'success');
                    } catch (err) {
                        notify(err.message, 'error');
                    }
                });
            });
        }

        function openWorkModal(workId) {
            if (!workModal) return;
            document.getElementById('err-wm-title').textContent = '';
            document.getElementById('err-wm-author').textContent = '';
            document.getElementById('err-wm-genre').textContent = '';
            const errFt = document.getElementById('err-wm-fulltext-url');
            if (errFt) errFt.textContent = '';

            const work = workId ? works.find(function (w) { return w.id === workId; }) : null;
            if (work) {
                workModalTitle.textContent = 'Chỉnh sửa tác phẩm';
                wmId.value = work.id;
                wmTitle.value = work.title || '';
                wmAuthor.value = work.author || '';
                wmGenre.value = work.genreId || (genres[0] && genres[0].id) || '';
                wmPeriod.value = work.period || '';
                wmSummary.value = work.summary || '';
                wmTheme.value = work.theme || '';
                if (wmFullTextUrl) wmFullTextUrl.value = work.fullTextUrl || '';
                wmContent.value = work.content || '';
            } else {
                workModalTitle.textContent = 'Thêm tác phẩm mới';
                wmId.value = '';
                wmTitle.value = '';
                wmAuthor.value = '';
                wmGenre.value = (genres[0] && genres[0].id) || '';
                wmPeriod.value = '';
                wmSummary.value = '';
                wmTheme.value = '';
                if (wmFullTextUrl) wmFullTextUrl.value = '';
                wmContent.value = '';
            }

            if (anchorSelect) {
                const wNodes = work ? allNodes.filter(function (n) { return n.workId === work.id; }) : [];
                anchorSelect.innerHTML = wNodes.length
                    ? wNodes.map(function (n) {
                        return '<option value="' + escapeHtml(n.id) + '">Node: ' + escapeHtml(n.label) + '</option>';
                    }).join('')
                    : '<option value="">Chưa có node SVG</option>';
            }

            workModal.classList.add('is-open');
        }

        function closeWorkModal() {
            if (workModal) workModal.classList.remove('is-open');
        }

        if (workModal) {
            workModal.querySelectorAll('[data-close-work-modal]').forEach(function (b) {
                b.addEventListener('click', closeWorkModal);
            });
        }

        if (anchorBtn && anchorSelect && wmContent) {
            anchorBtn.addEventListener('click', function () {
                const nodeId = anchorSelect.value;
                if (!nodeId) {
                    notify('Tác phẩm chưa có node SVG nào để gắn thẻ.', 'warning');
                    return;
                }
                const start = wmContent.selectionStart;
                const end = wmContent.selectionEnd;
                const raw = wmContent.value;
                const selectedText = raw.substring(start, end).trim() || 'cụm từ dẫn chứng';
                const wrapped = '<span class="literary-anchor" data-node-id="' + nodeId + '">' + selectedText + '</span>';
                wmContent.value = raw.substring(0, start) + wrapped + raw.substring(end);
                notify('Đã gắn liên kết tới node ' + nodeId + '.', 'info', 2000);
            });
        }

        if (workForm) {
            workForm.addEventListener('submit', async function (e) {
                e.preventDefault();
                const titleVal = wmTitle.value.trim();
                const authorVal = wmAuthor.value.trim();
                const genreVal = wmGenre.value;
                let ok = true;

                if (!titleVal) {
                    document.getElementById('err-wm-title').textContent = 'Vui lòng nhập tên tác phẩm.';
                    ok = false;
                } else {
                    document.getElementById('err-wm-title').textContent = '';
                }

                if (!authorVal) {
                    document.getElementById('err-wm-author').textContent = 'Vui lòng nhập tên tác giả.';
                    ok = false;
                } else {
                    document.getElementById('err-wm-author').textContent = '';
                }

                if (!genreVal) {
                    document.getElementById('err-wm-genre').textContent = 'Vui lòng chọn thể loại.';
                    ok = false;
                } else {
                    document.getElementById('err-wm-genre').textContent = '';
                }

                const fullTextVal = wmFullTextUrl ? wmFullTextUrl.value.trim() : '';
                const errFtEl = document.getElementById('err-wm-fulltext-url');
                if (fullTextVal && !/^https?:\/\/.+/i.test(fullTextVal)) {
                    if (errFtEl) errFtEl.textContent = 'Link phải bắt đầu bằng http:// hoặc https:// (hoặc để trống).';
                    ok = false;
                } else if (errFtEl) {
                    errFtEl.textContent = '';
                }

                if (!ok) return;

                const payload = {
                    title: titleVal,
                    author: authorVal,
                    genreId: genreVal,
                    period: wmPeriod.value.trim(),
                    summary: wmSummary.value.trim(),
                    theme: wmTheme.value.trim(),
                    fullTextUrl: fullTextVal,
                    content: wmContent.value.trim() || '<p>' + escapeHtml(wmSummary.value.trim()) + '</p>',
                    status: 'published'
                };

                try {
                    if (wmId.value) {
                        const existing = works.find(function (w) { return w.id === wmId.value; });
                        payload.status = existing ? existing.status : 'published';
                        const updated = await global.VanFlowAPI.update('works', wmId.value, payload);
                        const idx = works.findIndex(function (w) { return w.id === wmId.value; });
                        if (idx !== -1) works[idx] = updated;
                        notify('Đã cập nhật tác phẩm thành công!', 'success');
                    } else {
                        const created = await global.VanFlowAPI.create('works', payload);
                        works.push(created);
                        currentWorkId = created.id;
                        notify('Đã thêm tác phẩm mới vào kho ngữ liệu!', 'success');
                    }
                    populateMapWorkDropdown();
                    renderWorksTable();
                    renderSceneEditor();
                    closeWorkModal();
                } catch (err) {
                    notify(err.message, 'error');
                }
            });
        }

        if (addWorkBtn) addWorkBtn.addEventListener('click', function () { openWorkModal(null); });
        if (searchInput) searchInput.addEventListener('input', renderWorksTable);
        if (genreFilter) genreFilter.addEventListener('change', renderWorksTable);
        if (statusFilter) statusFilter.addEventListener('change', renderWorksTable);

        /* ----------------------------------------------------------------------
           Interactive Scene Editor (2-column, Teacher Proposal / Admin Publish)
           ---------------------------------------------------------------------- */
        function createEmptyChar() {
            return {
                id: 'char_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
                name: '',
                roleTag: '',
                surfaceText: 'Vỏ bọc: ',
                innerText: 'Lõi tâm lý: ',
                emotionMetric: 80,
                povMonologue: '',
                povAtmosphere: 'warm'
            };
        }

        function renderLivePreview() {
            if (!livePreviewEl) return;
            const titleVal = seTitle ? seTitle.value.trim() : '';
            const firstChar = editingChars[0] || {};
            const origLabel = seSwapOrig ? seSwapOrig.value.trim() : '';
            const altLabel = seSwapAlt ? seSwapAlt.value.trim() : '';
            const mStart = seMotifStart ? seMotifStart.value.trim() : '';
            const mEnd = seMotifEnd ? seMotifEnd.value.trim() : '';
            livePreviewEl.innerHTML =
                '<div class="card-body" style="padding:0.75rem 0.9rem;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.4rem;flex-wrap:wrap;">' +
                '<strong style="font-size:0.86rem;">Xem trước: ' + escapeHtml(titleVal || 'Cảnh chưa đặt tên') + '</strong>' +
                '<span class="badge badge-info">' + editingChars.length + ' nhân vật</span>' +
                '</div>' +
                '<div style="font-size:0.8rem;color:var(--text-secondary);line-height:1.45;">' +
                '<div><strong>Thẻ tiêu biểu:</strong> ' + escapeHtml(firstChar.name || '—') + (firstChar.roleTag ? ' (' + escapeHtml(firstChar.roleTag) + ')' : '') + '</div>' +
                '<div><strong>Vỏ bọc &rarr; Lõi:</strong> ' + escapeHtml(firstChar.surfaceText || '—') + ' &rarr; ' + escapeHtml(firstChar.innerText || '—') + '</div>' +
                '<div><strong>Công tắc:</strong> ' + escapeHtml(origLabel || '—') + ' &harr; ' + escapeHtml(altLabel || '—') + '</div>' +
                '<div><strong>Motif:</strong> ' + escapeHtml(mStart || '—') + ' &rarr; ' + escapeHtml(mEnd || '—') + '</div>' +
                '</div>' +
                '</div>';
        }

        function renderCharsEditor() {
            if (!seCharsList) return;
            if (!editingChars.length) editingChars = [createEmptyChar()];
            seCharsList.innerHTML = editingChars.map(function (c, idx) {
                return (
                    '<div class="vf-char-editor-card" data-char-idx="' + idx + '">' +
                    '<div class="vf-char-editor-head">' +
                    '<strong>Nhân vật #' + (idx + 1) + '</strong>' +
                    (editingChars.length > 1
                        ? '<button type="button" class="btn btn-danger btn-sm" data-rm-char="' + idx + '">Xóa</button>'
                        : '') +
                    '</div>' +
                    '<div class="grid grid-2" style="gap:0.45rem;margin-bottom:0.4rem;">' +
                    '<input type="text" class="form-control" data-char-field="name" data-idx="' + idx + '" value="' + escapeHtml(c.name || '') + '" placeholder="Tên nhân vật / Chủ thể">' +
                    '<input type="text" class="form-control" data-char-field="roleTag" data-idx="' + idx + '" value="' + escapeHtml(c.roleTag || '') + '" placeholder="Vai trò ngắn">' +
                    '</div>' +
                    '<input type="text" class="form-control" style="margin-bottom:0.4rem;" data-char-field="surfaceText" data-idx="' + idx + '" value="' + escapeHtml(c.surfaceText || '') + '" placeholder="Vỏ bọc: Biểu hiện bên ngoài">' +
                    '<input type="text" class="form-control" data-char-field="innerText" data-idx="' + idx + '" value="' + escapeHtml(c.innerText || '') + '" placeholder="Lõi tâm lý: Nội tâm sâu kín">' +
                    '</div>'
                );
            }).join('');

            seCharsList.querySelectorAll('[data-char-field]').forEach(function (inp) {
                inp.addEventListener('input', function () {
                    const idx = Number(inp.getAttribute('data-idx'));
                    const field = inp.getAttribute('data-char-field');
                    if (editingChars[idx]) {
                        editingChars[idx][field] = inp.value;
                        renderLivePreview();
                    }
                });
            });

            seCharsList.querySelectorAll('[data-rm-char]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const idx = Number(btn.getAttribute('data-rm-char'));
                    editingChars.splice(idx, 1);
                    renderCharsEditor();
                    renderLivePreview();
                });
            });
        }

        function loadSceneIntoForm(scene, isNew, presetText, presetOcc) {
            const sc = scene || {};
            activeSceneId = isNew ? null : (sc.id || null);
            if (seSceneId) seSceneId.value = isNew ? '' : (sc.id || '');
            if (seOccurrence) seOccurrence.value = String(presetOcc != null ? presetOcc : (sc.occurrenceIndex || 0));
            if (seTitle) seTitle.value = sc.title || '';
            if (seHighlight) seHighlight.value = presetText || sc.excerptAnchorText || '';
            editingChars = (Array.isArray(sc.characters) && sc.characters.length)
                ? sc.characters.map(function (c) { return Object.assign({}, c); })
                : [createEmptyChar()];
            const ds = sc.detailSwap || {};
            if (seSwapOrig) seSwapOrig.value = ds.originalLabel || '';
            if (seSwapAlt) seSwapAlt.value = ds.alteredLabel || '';
            if (seSwapOrigCons) seSwapOrigCons.value = ds.originalConsequence || '';
            if (seSwapAltCons) seSwapAltCons.value = ds.alteredConsequence || '';
            const ml = sc.motifLink || {};
            if (seMotifStart) seMotifStart.value = (ml.startPoint && ml.startPoint.label) || '';
            if (seMotifEnd) seMotifEnd.value = (ml.endPoint && ml.endPoint.label) || '';
            if (seMotifInsight) seMotifInsight.value = ml.transformationInsight || '';
            if (seChangeSummary) seChangeSummary.value = '';
            renderCharsEditor();
            renderLivePreview();
        }

        function injectEditorHighlights(work, scenes, pendingProps) {
            if (!excerptBox || !work) return;
            excerptBox.innerHTML = work.content || '<p>' + escapeHtml(work.summary || '') + '</p>';
            excerptBox.querySelectorAll('.literary-anchor').forEach(function (span) {
                const parent = span.parentNode;
                if (!parent) return;
                while (span.firstChild) parent.insertBefore(span.firstChild, span);
                parent.removeChild(span);
            });
            excerptBox.normalize();

            function wrapPhrase(phrase, occIdx, sceneId, isPending) {
                if (!phrase) return;
                const walker = document.createTreeWalker(excerptBox, NodeFilter.SHOW_TEXT, null);
                let textNode = walker.nextNode();
                let seen = 0;
                while (textNode) {
                    const p = textNode.parentElement;
                    if (!p || !p.closest('.vf-lab-anchor')) {
                        let startIdx = 0;
                        while (startIdx < textNode.nodeValue.length) {
                            const pos = textNode.nodeValue.indexOf(phrase, startIdx);
                            if (pos === -1) break;
                            if (seen === (occIdx || 0)) {
                                const before = textNode.nodeValue.slice(0, pos);
                                const match = textNode.nodeValue.slice(pos, pos + phrase.length);
                                const after = textNode.nodeValue.slice(pos + phrase.length);
                                const mark = document.createElement('mark');
                                mark.className = 'vf-lab-anchor' + (isPending ? ' is-pending' : '') + (sceneId === activeSceneId ? ' is-active' : '');
                                mark.textContent = match;
                                if (isPending) mark.title = 'Chờ QTV duyệt';
                                mark.addEventListener('click', function () {
                                    if (isPending) {
                                        const prop = pendingProps.find(function (pr) { return pr.sceneId === sceneId; });
                                        if (prop && prop.proposedData) loadSceneIntoForm(prop.proposedData, false);
                                    } else {
                                        const sc = scenes.find(function (s) { return s.id === sceneId; });
                                        if (sc) {
                                            loadSceneIntoForm(sc, false);
                                            renderScenePills(scenes, pendingProps);
                                        }
                                    }
                                });
                                const frag = document.createDocumentFragment();
                                if (before) frag.appendChild(document.createTextNode(before));
                                frag.appendChild(mark);
                                if (after) frag.appendChild(document.createTextNode(after));
                                p.replaceChild(frag, textNode);
                                return;
                            }
                            seen++;
                            startIdx = pos + phrase.length;
                        }
                    }
                    textNode = walker.nextNode();
                }
            }

            scenes.forEach(function (sc) {
                wrapPhrase(sc.excerptAnchorText, sc.occurrenceIndex || 0, sc.id, false);
            });
            pendingProps.forEach(function (pr) {
                const pd = pr.proposedData;
                if (pd && pd.excerptAnchorText) {
                    wrapPhrase(pd.excerptAnchorText, pd.occurrenceIndex || 0, pr.sceneId, true);
                }
            });
        }

        function renderScenePills(scenes, pendingProps) {
            if (!scenePillsEl) return;
            const pills = scenes.map(function (sc, idx) {
                const isAct = sc.id === activeSceneId;
                return '<button type="button" class="vf-scene-pill' + (isAct ? ' is-active' : '') + '" data-se-pill="' + escapeHtml(sc.id) + '">Cảnh ' + (idx + 1) + '</button>';
            });
            pendingProps.forEach(function (pr) {
                pills.push('<button type="button" class="vf-scene-pill is-pending" data-se-prop="' + escapeHtml(pr.id) + '">Chờ QTV duyệt: ' + escapeHtml((pr.proposedData && pr.proposedData.title) || pr.sceneId) + '</button>');
            });
            scenePillsEl.innerHTML = pills.join('');

            scenePillsEl.querySelectorAll('[data-se-pill]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const sid = btn.getAttribute('data-se-pill');
                    const sc = scenes.find(function (s) { return s.id === sid; });
                    if (sc) {
                        loadSceneIntoForm(sc, false);
                        renderScenePills(scenes, pendingProps);
                    }
                });
            });

            scenePillsEl.querySelectorAll('[data-se-prop]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const pid = btn.getAttribute('data-se-prop');
                    const pr = pendingProps.find(function (x) { return x.id === pid; });
                    if (pr && pr.proposedData) {
                        loadSceneIntoForm(pr.proposedData, false);
                    }
                });
            });
        }

        function renderSceneEditor() {
            const work = getCurrentWork();
            if (!work) return;
            const scenes = getWorkScenes(work);
            const pendingProps = getVisiblePendingProposals(work.id);

            if (pendingCountBadge) {
                pendingCountBadge.textContent = pendingProps.length + ' chờ duyệt';
                pendingCountBadge.className = pendingProps.length ? 'badge badge-submitted' : 'badge badge-empty';
            }

            if (!activeSceneId || !scenes.some(function (s) { return s.id === activeSceneId; })) {
                activeSceneId = scenes[0] ? scenes[0].id : null;
            }
            const activeScene = scenes.find(function (s) { return s.id === activeSceneId; }) || null;
            injectEditorHighlights(work, scenes, pendingProps);
            renderScenePills(scenes, pendingProps);
            if (activeScene) {
                loadSceneIntoForm(activeScene, false);
            } else {
                loadSceneIntoForm({ title: 'Cảnh ' + (scenes.length + 1) + ': ' }, true);
            }
        }

        function hideSelectionFab() {
            if (selectionFab) selectionFab.hidden = true;
        }

        function handleTextSelection() {
            if (!excerptBox || !selectionFab) return;
            const sel = global.getSelection ? global.getSelection() : null;
            const text = sel ? sel.toString().trim() : '';
            if (!text || text.length < 3 || !sel.rangeCount || !excerptBox.contains(sel.getRangeAt(0).commonAncestorContainer)) {
                hideSelectionFab();
                return;
            }
            const fullText = excerptBox.textContent || '';
            const firstPos = fullText.indexOf(text);
            let occ = 0;
            if (firstPos !== -1) {
                const range = sel.getRangeAt(0);
                const preRange = document.createRange();
                preRange.selectNodeContents(excerptBox);
                preRange.setEnd(range.startContainer, range.startOffset);
                const beforeText = preRange.toString();
                let searchPos = 0;
                while ((searchPos = beforeText.indexOf(text, searchPos)) !== -1) {
                    occ++;
                    searchPos += text.length;
                }
            }
            pendingFabText = text;
            pendingFabOccurrence = occ;
            selectionFab.hidden = false;
        }

        excerptBox.addEventListener('mouseup', handleTextSelection);
        excerptBox.addEventListener('touchend', function () {
            global.setTimeout(handleTextSelection, 120);
        });

        if (selectionFab) {
            selectionFab.addEventListener('click', function () {
                const work = getCurrentWork();
                const scenes = getWorkScenes(work);
                loadSceneIntoForm({
                    title: 'Cảnh ' + (scenes.length + 1) + ': ' + pendingFabText.slice(0, 28)
                }, true, pendingFabText, pendingFabOccurrence);
                hideSelectionFab();
                if (seTitle) seTitle.focus();
                notify('Đã điền đoạn trích vào form tạo cảnh mới.', 'info');
            });
        }

        if (newSceneBtn) {
            newSceneBtn.addEventListener('click', function () {
                const work = getCurrentWork();
                const scenes = getWorkScenes(work);
                loadSceneIntoForm({ title: 'Cảnh ' + (scenes.length + 1) + ': ' }, true);
                if (seTitle) seTitle.focus();
            });
        }

        if (seAddCharBtn) {
            seAddCharBtn.addEventListener('click', function () {
                editingChars.push(createEmptyChar());
                renderCharsEditor();
                renderLivePreview();
            });
        }

        [seTitle, seHighlight, seSwapOrig, seSwapAlt, seMotifStart, seMotifEnd].forEach(function (el) {
            if (el) el.addEventListener('input', renderLivePreview);
        });

        if (mapWorkSelect) {
            mapWorkSelect.addEventListener('change', function () {
                currentWorkId = mapWorkSelect.value;
                activeSceneId = null;
                if (previewLink) previewLink.href = './student-work-view.html?workId=' + encodeURIComponent(currentWorkId);
                renderWorksTable();
                renderSceneEditor();
                if (typeof renderSvgEditorPanel === 'function') renderSvgEditorPanel();
            });
        }

        seForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const work = getCurrentWork();
            if (!work) return;
            const titleVal = seTitle ? seTitle.value.trim() : '';
            const hlVal = seHighlight ? seHighlight.value.trim() : '';
            if (!titleVal || !hlVal) {
                notify('Vui lòng nhập đầy đủ tiêu đề cảnh và cụm từ neo trong văn bản.', 'warning');
                return;
            }
            const scenes = getWorkScenes(work);
            const existingId = seSceneId ? seSceneId.value.trim() : '';
            const isCreate = !existingId;
            const sceneId = existingId || ('scene_' + Date.now());
            const prevScene = isCreate ? null : (scenes.find(function (s) { return s.id === existingId; }) || null);
            const scenePayload = {
                id: sceneId,
                title: titleVal,
                excerptAnchorText: hlVal,
                occurrenceIndex: Number(seOccurrence ? seOccurrence.value : 0) || 0,
                detailSwap: {
                    originalLabel: (seSwapOrig ? seSwapOrig.value.trim() : '') || 'Chi tiết nguyên tác',
                    alteredLabel: (seSwapAlt ? seSwapAlt.value.trim() : '') || 'Chi tiết giả định',
                    originalAtmosphere: (prevScene && prevScene.detailSwap && prevScene.detailSwap.originalAtmosphere) || 'cold',
                    alteredAtmosphere: (prevScene && prevScene.detailSwap && prevScene.detailSwap.alteredAtmosphere) || 'tense',
                    originalConsequence: (seSwapOrigCons ? seSwapOrigCons.value.trim() : '') || '',
                    alteredConsequence: (seSwapAltCons ? seSwapAltCons.value.trim() : '') || ''
                },
                characters: editingChars.map(function (c, idx) {
                    return {
                        id: c.id || ('char_' + Date.now() + '_' + idx),
                        name: c.name || 'Nhân vật',
                        roleTag: c.roleTag || '',
                        surfaceText: c.surfaceText || 'Vỏ bọc: ',
                        innerText: c.innerText || 'Lõi tâm lý: ',
                        emotionMetric: Number(c.emotionMetric) || 80,
                        povMonologue: c.povMonologue || '',
                        povAtmosphere: c.povAtmosphere || 'warm'
                    };
                }),
                motifLink: {
                    startPoint: { label: (seMotifStart ? seMotifStart.value.trim() : '') || 'Điểm đầu', detail: '' },
                    endPoint: { label: (seMotifEnd ? seMotifEnd.value.trim() : '') || 'Điểm cuối', detail: '' },
                    transformationInsight: (seMotifInsight ? seMotifInsight.value.trim() : '') || ''
                }
            };

            if (isAdmin) {
                global.VanFlowUI.saveApprovedSceneOverride(work.id, scenePayload);
                global.VanFlowUI.mergeApprovedScenesIntoWork(work);
                global.VanFlowUI.pushPublicNotification({
                    id: 'pub-admin-scene-' + Date.now(),
                    userId: 'all',
                    targetRole: 'all',
                    type: 'system',
                    title: 'Cập nhật cảnh tương tác: ' + work.title,
                    message: 'Quản trị viên vừa xuất bản "' + scenePayload.title + '".',
                    link: 'pages/student-work-view.html?workId=' + encodeURIComponent(work.id),
                    isRead: false,
                    createdAt: new Date().toISOString()
                });
                activeSceneId = scenePayload.id;
                renderWorksTable();
                renderSceneEditor();
                notify('Đã xuất bản trực tiếp cảnh tương tác lên kho công khai!', 'success');
                return;
            }

            const proposals = global.VanFlowUI.getSceneProposals();
            proposals.unshift({
                id: 'prop_' + Date.now(),
                workId: work.id,
                workTitle: work.title,
                sceneId: sceneId,
                action: isCreate ? 'create' : 'update',
                status: 'pending',
                submittedById: currentUser ? currentUser.id : 'teacher',
                submittedByName: (currentUser && currentUser.name) || 'Giáo viên',
                submittedAt: new Date().toISOString(),
                changeSummary: (seChangeSummary ? seChangeSummary.value.trim() : '') || (isCreate ? 'Đề xuất tạo cảnh mới' : 'Đề xuất cập nhật nội dung cảnh'),
                previousData: prevScene,
                proposedData: scenePayload,
                rejectReason: ''
            });
            global.VanFlowUI.saveSceneProposals(proposals);
            renderSceneEditor();
            notify('Đã gửi đề xuất cảnh tương tác tới QTV để kiểm duyệt!', 'success');
        });

        populateGenreDropdowns();
        populateMapWorkDropdown();
        renderWorksTable();
        renderSceneEditor();
        global.addEventListener('vanflow:proposals-updated', renderSceneEditor);
        global.addEventListener('vanflow:scenes-updated', renderSceneEditor);

        // =====================================================================
        // Shared SVG Knowledge Map Editor & workNodes / characters CRUD
        // =====================================================================
        const twmSvgMount = document.getElementById('vf-twm-svg-mount');
        const twmWorkBadge = document.getElementById('vf-twm-svg-work-badge');
        const twmNodeCount = document.getElementById('vf-twm-node-count');
        const twmNodeList = document.getElementById('vf-twm-node-list');
        const twmNodeForm = document.getElementById('vf-twm-node-form');
        const twmNewNodeBtn = document.getElementById('vf-twm-new-node-btn');
        const twmDelNodeBtn = document.getElementById('vf-twm-del-node-btn');
        const twmCharList = document.getElementById('vf-twm-char-list');
        const twmAddCharBtn = document.getElementById('vf-twm-add-char-btn');

        const tnId = document.getElementById('tn-id');
        const tnLabel = document.getElementById('tn-label');
        const tnType = document.getElementById('tn-type');
        const tnStage = document.getElementById('tn-stage');
        const tnStep = document.getElementById('tn-step');
        const tnMode = document.getElementById('tn-mode');
        const tnDetail = document.getElementById('tn-detail');
        const tnQuote = document.getElementById('tn-quote');
        const tnConnTarget = document.getElementById('tn-conn-target');
        const tnConnRelType = document.getElementById('tn-conn-reltype');
        const tnConnLabel = document.getElementById('tn-conn-label');

        let twmMapInstance = null;

        async function notifyWorkNodesSync(wid) {
            global.dispatchEvent(new CustomEvent('vanflow:worknodes-updated', { detail: { workId: wid } }));
            await renderSvgEditorPanel();
        }

        function fillNodeForm(nd) {
            if (!twmNodeForm) return;
            if (!nd) {
                tnId.value = '';
                tnLabel.value = '';
                tnType.value = 'event';
                tnStage.value = 'Diễn biến';
                tnStep.value = String((allNodes.filter(function (x) { return x.workId === currentWorkId; }).length) + 1);
                tnMode.value = 'all';
                tnDetail.value = '';
                tnQuote.value = '';
                if (tnConnTarget) tnConnTarget.value = '';
                if (tnConnLabel) tnConnLabel.value = '';
                if (twmDelNodeBtn) twmDelNodeBtn.hidden = true;
                return;
            }
            tnId.value = nd.id;
            tnLabel.value = nd.label || '';
            tnType.value = nd.type || 'event';
            tnStage.value = nd.stage || '';
            tnStep.value = nd.stepOrder != null ? String(nd.stepOrder) : '1';
            tnMode.value = nd.mode || 'all';
            tnDetail.value = nd.detail || '';
            tnQuote.value = nd.quoteRef || '';
            if (tnConnTarget) tnConnTarget.value = '';
            if (tnConnLabel) tnConnLabel.value = '';
            if (twmDelNodeBtn) twmDelNodeBtn.hidden = false;
        }

        async function renderSvgEditorPanel() {
            if (!twmSvgMount || !currentWorkId) return;
            try {
                const res = await Promise.all([
                    global.VanFlowAPI.getAll('workNodes'),
                    global.VanFlowAPI.getAll('characters')
                ]);
                allNodes = res[0] || [];
                allChars = res[1] || [];
            } catch (_) {}

            const work = getCurrentWork();
            if (twmWorkBadge) twmWorkBadge.textContent = work ? work.title : currentWorkId;
            if (previewLink) previewLink.href = './student-work-view.html?workId=' + encodeURIComponent(currentWorkId);

            const workNodes = allNodes.filter(function (n) { return n.workId === currentWorkId; });
            const workChars = allChars.filter(function (c) { return c.workId === currentWorkId; });
            if (twmNodeCount) twmNodeCount.textContent = workNodes.length + ' node';

            if (twmNodeList) {
                twmNodeList.innerHTML = workNodes.length
                    ? workNodes.map(function (n) {
                        return '<div class="vf-twm-item-row">' +
                            '<span><strong>' + escapeHtml(n.label) + '</strong> <small>(' + escapeHtml(n.type) + ')</small></span>' +
                            '<button type="button" class="btn btn-outline btn-sm" data-twm-edit-node="' + escapeHtml(n.id) + '">Sửa</button>' +
                            '</div>';
                    }).join('')
                    : '<p class="form-hint">Chưa có node nào. Bấm "+ Thêm node".</p>';
                twmNodeList.querySelectorAll('[data-twm-edit-node]').forEach(function (btn) {
                    btn.addEventListener('click', function () {
                        const nid = btn.getAttribute('data-twm-edit-node');
                        const found = workNodes.find(function (x) { return x.id === nid; });
                        fillNodeForm(found);
                        if (twmMapInstance && found) twmMapInstance.selectNode(found.id, { center: true, notify: false });
                    });
                });
            }

            if (tnConnTarget) {
                tnConnTarget.innerHTML = '<option value="">-- Không thêm liên kết --</option>' +
                    workNodes.map(function (n) {
                        return '<option value="' + escapeHtml(n.id) + '">' + escapeHtml(n.label) + '</option>';
                    }).join('');
            }

            if (twmCharList) {
                twmCharList.innerHTML = workChars.length
                    ? workChars.map(function (c) {
                        return '<div class="vf-twm-item-row">' +
                            '<span><strong>' + escapeHtml(c.name) + '</strong> <small>(' + escapeHtml(c.roleType || 'nhân vật') + ')</small></span>' +
                            '<button type="button" class="btn btn-ghost btn-sm" data-twm-del-char="' + escapeHtml(c.id) + '">Xóa</button>' +
                            '</div>';
                    }).join('')
                    : '<p class="form-hint">Chưa có nhân vật.</p>';
                twmCharList.querySelectorAll('[data-twm-del-char]').forEach(function (btn) {
                    btn.addEventListener('click', async function () {
                        const cid = btn.getAttribute('data-twm-del-char');
                        await global.VanFlowAPI.remove('characters', cid);
                        notify('Đã xóa nhân vật.', 'info');
                        await notifyWorkNodesSync(currentWorkId);
                    });
                });
            }

            if (global.VanFlowSvgMap) {
                if (!twmMapInstance) {
                    twmMapInstance = global.VanFlowSvgMap.mount(twmSvgMount, {
                        workId: currentWorkId,
                        role: 'teacher',
                        editable: true,
                        onSelectNode: function (nd) {
                            if (nd) fillNodeForm(nd);
                        }
                    });
                } else {
                    twmMapInstance.setWork(currentWorkId);
                }
            }
        }

        if (twmNewNodeBtn) {
            twmNewNodeBtn.addEventListener('click', function () {
                fillNodeForm(null);
                if (tnLabel) tnLabel.focus();
            });
        }

        if (twmDelNodeBtn) {
            twmDelNodeBtn.addEventListener('click', async function () {
                const nid = tnId ? tnId.value.trim() : '';
                if (!nid) return;
                await global.VanFlowAPI.remove('workNodes', nid);
                fillNodeForm(null);
                notify('Đã xóa node SVG.', 'info');
                await notifyWorkNodesSync(currentWorkId);
            });
        }

        if (twmNodeForm) {
            twmNodeForm.addEventListener('submit', async function (e) {
                e.preventDefault();
                if (!currentWorkId) return;
                const labelVal = tnLabel ? tnLabel.value.trim() : '';
                if (!labelVal) { notify('Vui lòng nhập tên node.', 'warning'); return; }
                const existingId = tnId ? tnId.value.trim() : '';
                const existing = existingId ? allNodes.find(function (n) { return n.id === existingId; }) : null;
                const conns = existing && Array.isArray(existing.connections) ? existing.connections.slice() : [];
                const targetId = tnConnTarget ? tnConnTarget.value : '';
                if (targetId && targetId !== existingId && !conns.some(function (c) { return c.targetId === targetId; })) {
                    conns.push({
                        targetId: targetId,
                        relationLabel: (tnConnLabel ? tnConnLabel.value.trim() : '') || 'Liên kết',
                        relationType: (tnConnRelType ? tnConnRelType.value : '') || 'cause'
                    });
                }
                const payload = {
                    workId: currentWorkId,
                    label: labelVal,
                    type: tnType ? tnType.value : 'event',
                    stage: tnStage ? tnStage.value.trim() : 'Diễn biến',
                    stepOrder: Number(tnStep ? tnStep.value : 1) || 1,
                    mode: tnMode ? tnMode.value : 'all',
                    detail: tnDetail ? tnDetail.value.trim() : '',
                    quoteRef: tnQuote ? tnQuote.value.trim() : '',
                    connections: conns
                };
                if (existing) {
                    await global.VanFlowAPI.update('workNodes', existing.id, payload);
                    notify('Đã cập nhật node SVG.', 'success');
                } else {
                    const countW = allNodes.filter(function (n) { return n.workId === currentWorkId; }).length;
                    payload.x = Math.min(880, 140 + (countW % 4) * 230);
                    payload.y = 190 + (countW % 2) * 80;
                    await global.VanFlowAPI.create('workNodes', payload);
                    notify('Đã thêm node SVG mới.', 'success');
                }
                fillNodeForm(null);
                await notifyWorkNodesSync(currentWorkId);
            });
        }

        if (twmAddCharBtn) {
            twmAddCharBtn.addEventListener('click', async function () {
                if (!currentWorkId) return;
                const cname = global.prompt('Nhập tên nhân vật:');
                if (!cname || !cname.trim()) return;
                const crole = global.prompt('Vai trò (VD: Nhân vật chính / Phụ / Phản diện):', 'Nhân vật chính') || 'Nhân vật chính';
                const ctraits = global.prompt('Đặc điểm nổi bật:', '') || '';
                await global.VanFlowAPI.create('characters', {
                    workId: currentWorkId,
                    name: cname.trim(),
                    roleType: crole.trim(),
                    traits: ctraits.trim(),
                    description: ctraits.trim()
                });
                notify('Đã thêm nhân vật "' + cname.trim() + '".', 'success');
                await notifyWorkNodesSync(currentWorkId);
            });
        }

        renderSvgEditorPanel();
    }

    /* ========================================================================
    /* ========================================================================
       3. TEACHER SAMPLE OUTLINE BUILDER (pages/teacher-outline-build.html)
       ======================================================================== */
    async function initTeacherOutlineBuild() {
        if (!global.VanFlowAuth.requireRole(['teacher'])) return;

        const teacher = global.VanFlowAuth.getCurrentUser();
        const workFilter = document.getElementById('vf-ob-work-filter');
        const newBtn = document.getElementById('vf-ob-new-btn');
        const listBox = document.getElementById('vf-ob-list');
        const editorTitle = document.getElementById('vf-ob-editor-title');
        const deleteBtn = document.getElementById('vf-ob-delete-btn');
        const saveBtn = document.getElementById('vf-ob-save-btn');
        const workSelect = document.getElementById('vf-ob-work-select');
        const titleInput = document.getElementById('vf-ob-title');
        const topicInput = document.getElementById('vf-ob-topic');

        if (!listBox || !workSelect || !saveBtn) return;

        let works = [];
        let outlines = [];

        try {
            const res = await Promise.all([
                global.VanFlowAPI.getAll('works'),
                global.VanFlowAPI.getAll('outlines')
            ]);
            works = res[0] || [];
            outlines = res[1] || [];
        } catch (err) {
            listBox.innerHTML = '<p class="form-error">' + escapeHtml(err.message) + '</p>';
            return;
        }

        const workMap = {};
        works.forEach(function (w) { workMap[w.id] = w; });

        const workOptsHtml = works.map(function (w) {
            return '<option value="' + escapeHtml(w.id) + '">' + escapeHtml(w.title) + ' — ' + escapeHtml(w.author) + '</option>';
        }).join('');
        if (workFilter) workFilter.innerHTML = '<option value="">Tất cả tác phẩm</option>' + workOptsHtml;
        workSelect.innerHTML = workOptsHtml;

        let activeOutlineId = null;
        let sections = [];

        function createBlankSections() {
            const stamp = Date.now();
            return [
                { id: 'sec-' + stamp + '-1', part: 'intro', point: '', subPoints: [''], evidenceQuote: '' },
                { id: 'sec-' + stamp + '-2', part: 'body', point: '', subPoints: [''], evidenceQuote: '' },
                { id: 'sec-' + stamp + '-3', part: 'conclusion', point: '', subPoints: [''], evidenceQuote: '' }
            ];
        }

        function loadOutlineIntoEditor(outline) {
            if (outline) {
                activeOutlineId = outline.id;
                editorTitle.textContent = 'Chỉnh sửa dàn ý mẫu';
                if (deleteBtn) deleteBtn.hidden = false;
                workSelect.value = outline.workId || (works[0] && works[0].id) || '';
                titleInput.value = outline.title || '';
                topicInput.value = outline.promptTopic || '';
                sections = JSON.parse(JSON.stringify(outline.sections || []));
            } else {
                activeOutlineId = null;
                editorTitle.textContent = 'Tạo dàn ý mẫu mới';
                if (deleteBtn) deleteBtn.hidden = true;
                workSelect.value = (workFilter && workFilter.value) || (works[0] && works[0].id) || '';
                titleInput.value = '';
                topicInput.value = '';
                sections = createBlankSections();
            }
            document.getElementById('err-ob-title').textContent = '';
            document.getElementById('err-ob-topic').textContent = '';
            renderOutlineList();
            renderSections();
        }

        function renderOutlineList() {
            const filterWorkId = workFilter ? workFilter.value : '';
            const filtered = outlines.filter(function (o) {
                return !filterWorkId || o.workId === filterWorkId;
            });

            if (filtered.length === 0) {
                listBox.innerHTML = '<p class="page-desc" style="font-size:0.85rem;">Chưa có dàn ý mẫu nào cho lựa chọn này.</p>';
                return;
            }

            listBox.innerHTML = filtered.map(function (o) {
                const w = workMap[o.workId];
                const isCurrent = o.id === activeOutlineId;
                return (
                    '<button type="button" class="ob-list-item ' + (isCurrent ? 'is-active' : '') + '" data-select-outline="' + escapeHtml(o.id) + '">' +
                    '<div style="font-size:0.75rem;font-weight:700;color:var(--accent-secondary);margin-bottom:0.2rem;">' + escapeHtml(w ? w.title : o.workId) + '</div>' +
                    '<div style="font-weight:700;font-size:0.9rem;color:var(--text-primary);margin-bottom:0.25rem;">' + escapeHtml(o.title) + '</div>' +
                    '<div style="font-size:0.76rem;color:var(--text-muted);">' + (o.sections ? o.sections.length : 0) + ' luận điểm</div>' +
                    '</button>'
                );
            }).join('');

            listBox.querySelectorAll('[data-select-outline]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const found = outlines.find(function (o) { return o.id === btn.getAttribute('data-select-outline'); });
                    if (found) loadOutlineIntoEditor(found);
                });
            });
        }

        function renderSections() {
            ['intro', 'body', 'conclusion'].forEach(function (part) {
                const host = document.getElementById('vf-ob-part-' + part);
                if (!host) return;
                const items = sections.filter(function (s) { return s.part === part; });

                if (items.length === 0) {
                    host.innerHTML = '<p style="font-size:0.84rem;color:var(--text-muted);font-style:italic;">Chưa có ý nào. Bấm nút "+ Thêm" ở góc phải.</p>';
                    return;
                }

                host.innerHTML = items.map(function (sec, idx) {
                    const subText = Array.isArray(sec.subPoints) ? sec.subPoints.join('\n') : '';
                    return (
                        '<div class="ob-sec-card">' +
                        '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.5rem;">' +
                        '<strong style="font-size:0.86rem;">' + (part === 'body' ? 'Luận điểm ' + (idx + 1) : 'Ý ' + (idx + 1)) + '</strong>' +
                        '<div style="display:flex;gap:0.3rem;">' +
                        '<button type="button" class="btn btn-outline btn-sm" data-move-sec="' + escapeHtml(sec.id) + '" data-dir="-1" title="Chuyển lên">&uarr;</button>' +
                        '<button type="button" class="btn btn-outline btn-sm" data-move-sec="' + escapeHtml(sec.id) + '" data-dir="1" title="Chuyển xuống">&darr;</button>' +
                        '<button type="button" class="btn btn-ghost btn-sm" data-remove-sec="' + escapeHtml(sec.id) + '" style="color:var(--status-danger);">Xóa</button>' +
                        '</div>' +
                        '</div>' +
                        '<div class="form-group" style="margin-bottom:0.55rem;">' +
                        '<label class="form-label" style="font-size:0.78rem;">Luận điểm chính</label>' +
                        '<input type="text" class="form-control" data-ob-field="point" data-sec-id="' + escapeHtml(sec.id) + '" value="' + escapeHtml(sec.point || '') + '" placeholder="Nhập luận điểm trọng tâm...">' +
                        '</div>' +
                        '<div class="form-group" style="margin-bottom:0.55rem;">' +
                        '<label class="form-label" style="font-size:0.78rem;">Các luận cứ triển khai (mỗi luận cứ 1 dòng)</label>' +
                        '<textarea class="form-textarea" style="min-height:68px;" data-ob-field="subPoints" data-sec-id="' + escapeHtml(sec.id) + '" placeholder="Luận cứ 1&#10;Luận cứ 2">' + escapeHtml(subText) + '</textarea>' +
                        '</div>' +
                        '<div class="form-group" style="margin-bottom:0;">' +
                        '<label class="form-label" style="font-size:0.78rem;">Dẫn chứng văn bản mẫu</label>' +
                        '<input type="text" class="form-control" data-ob-field="evidenceQuote" data-sec-id="' + escapeHtml(sec.id) + '" value="' + escapeHtml(sec.evidenceQuote || '') + '" placeholder="Trích dẫn nguyên văn từ tác phẩm...">' +
                        '</div>' +
                        '</div>'
                    );
                }).join('');
            });

            document.querySelectorAll('[data-ob-field]').forEach(function (el) {
                el.addEventListener('input', function () {
                    const sec = sections.find(function (s) { return s.id === el.getAttribute('data-sec-id'); });
                    if (!sec) return;
                    const field = el.getAttribute('data-ob-field');
                    if (field === 'subPoints') {
                        sec.subPoints = el.value.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
                    } else {
                        sec[field] = el.value;
                    }
                });
            });

            document.querySelectorAll('[data-remove-sec]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const id = btn.getAttribute('data-remove-sec');
                    sections = sections.filter(function (s) { return s.id !== id; });
                    renderSections();
                });
            });

            document.querySelectorAll('[data-move-sec]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const id = btn.getAttribute('data-move-sec');
                    const dir = Number(btn.getAttribute('data-dir'));
                    const target = sections.find(function (s) { return s.id === id; });
                    if (!target) return;
                    const partIndices = [];
                    sections.forEach(function (s, idx) {
                        if (s.part === target.part) partIndices.push(idx);
                    });
                    const posInPart = partIndices.indexOf(sections.indexOf(target));
                    const swapPos = posInPart + dir;
                    if (swapPos < 0 || swapPos >= partIndices.length) return;
                    const idxA = partIndices[posInPart];
                    const idxB = partIndices[swapPos];
                    const temp = sections[idxA];
                    sections[idxA] = sections[idxB];
                    sections[idxB] = temp;
                    renderSections();
                });
            });
        }

        document.querySelectorAll('[data-ob-add-part]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const part = btn.getAttribute('data-ob-add-part');
                sections.push({
                    id: 'sec-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
                    part: part,
                    point: '',
                    subPoints: [],
                    evidenceQuote: ''
                });
                renderSections();
            });
        });

        if (workFilter) workFilter.addEventListener('change', renderOutlineList);
        if (newBtn) newBtn.addEventListener('click', function () { loadOutlineIntoEditor(null); });

        saveBtn.addEventListener('click', async function () {
            const titleVal = titleInput.value.trim();
            const topicVal = topicInput.value.trim();
            let ok = true;

            if (!titleVal) {
                document.getElementById('err-ob-title').textContent = 'Vui lòng nhập tên khung dàn ý.';
                ok = false;
            } else {
                document.getElementById('err-ob-title').textContent = '';
            }

            if (!topicVal) {
                document.getElementById('err-ob-topic').textContent = 'Vui lòng nhập đề văn nghị luận.';
                ok = false;
            } else {
                document.getElementById('err-ob-topic').textContent = '';
            }

            if (!ok) return;

            const cleanSections = sections
                .filter(function (s) { return String(s.point || '').trim().length > 0; })
                .map(function (s) {
                    return {
                        id: s.id,
                        part: s.part,
                        point: s.point.trim(),
                        subPoints: (s.subPoints || []).filter(Boolean),
                        evidenceQuote: String(s.evidenceQuote || '').trim()
                    };
                });

            if (cleanSections.length === 0) {
                notify('Cần ít nhất 1 luận điểm có nội dung trước khi lưu.', 'warning');
                return;
            }

            const payload = {
                workId: workSelect.value,
                createdBy: teacher ? teacher.id : 'usr-teacher-1',
                title: titleVal,
                promptTopic: topicVal,
                sections: cleanSections
            };

            try {
                if (activeOutlineId) {
                    const updated = await global.VanFlowAPI.update('outlines', activeOutlineId, payload);
                    const idx = outlines.findIndex(function (o) { return o.id === activeOutlineId; });
                    if (idx !== -1) outlines[idx] = updated;
                    loadOutlineIntoEditor(updated);
                    notify('Đã cập nhật dàn ý mẫu!', 'success');
                } else {
                    const created = await global.VanFlowAPI.create('outlines', payload);
                    outlines.push(created);
                    loadOutlineIntoEditor(created);
                    notify('Đã tạo dàn ý mẫu mới cho Học sinh tham khảo!', 'success');
                }
            } catch (err) {
                notify(err.message, 'error');
            }
        });

        if (deleteBtn) {
            deleteBtn.addEventListener('click', async function () {
                if (!activeOutlineId) return;
                try {
                    await global.VanFlowAPI.remove('outlines', activeOutlineId);
                    outlines = outlines.filter(function (o) { return o.id !== activeOutlineId; });
                    loadOutlineIntoEditor(outlines[0] || null);
                    notify('Đã xóa dàn ý mẫu.', 'info');
                } catch (err) {
                    notify(err.message, 'error');
                }
            });
        }

        loadOutlineIntoEditor(outlines[0] || null);
    }

    /* ========================================================================
       4. TEACHER ASSIGNMENT & TRACKING (pages/teacher-assignment.html)
       ======================================================================== */
    async function initTeacherAssignment() {
        if (!global.VanFlowAuth.requireRole(['teacher'])) return;

        const teacher = global.VanFlowAuth.getCurrentUser();
        const addTaskBtn = document.getElementById('vf-as-add-btn');
        const tasksBody = document.getElementById('vf-as-tasks-body');

        // Task Modal elements
        const taskModal = document.getElementById('vf-task-modal');
        const taskModalTitle = document.getElementById('vf-task-modal-title');
        const taskForm = document.getElementById('vf-task-form');
        const tskId = document.getElementById('tsk-id');
        const tskWork = document.getElementById('tsk-work');
        const tskClass = document.getElementById('tsk-class');
        const tskTitle = document.getElementById('tsk-title');
        const tskPrompt = document.getElementById('tsk-prompt');
        const tskDeadline = document.getElementById('tsk-deadline');
        const tskMaxScore = document.getElementById('tsk-max-score');
        const tskStatus = document.getElementById('tsk-status');

        // Tracking Table elements
        const trackTaskSelect = document.getElementById('vf-track-task-select');
        const trackClassFilter = document.getElementById('vf-track-class-filter');
        const trackStatusFilter = document.getElementById('vf-track-status-filter');
        const trackSearch = document.getElementById('vf-track-search');
        const trackSummary = document.getElementById('vf-track-summary');
        const trackStudentsBody = document.getElementById('vf-track-students-body');

        if (!tasksBody || !trackTaskSelect || !trackStudentsBody) return;

        let works = [];
        let tasks = [];
        let users = [];
        let subs = [];

        try {
            const res = await Promise.all([
                global.VanFlowAPI.getAll('works'),
                global.VanFlowAPI.getAll('writingTasks'),
                global.VanFlowAPI.getAll('users'),
                global.VanFlowAPI.getAll('essaySubmissions')
            ]);
            works = res[0] || [];
            tasks = res[1] || [];
            users = res[2] || [];
            subs = res[3] || [];
        } catch (err) {
            tasksBody.innerHTML = '<tr><td colspan="5">' + escapeHtml(err.message) + '</td></tr>';
            return;
        }

        const workMap = {};
        works.forEach(function (w) { workMap[w.id] = w; });

        if (tskWork) {
            tskWork.innerHTML = works.map(function (w) {
                return '<option value="' + escapeHtml(w.id) + '">' + escapeHtml(w.title) + ' — ' + escapeHtml(w.author) + '</option>';
            }).join('');
        }

        const params = new URLSearchParams(global.location.search);
        let selectedTrackTaskId = params.get('taskId') || (tasks[0] && tasks[0].id) || '';

        function populateTrackTaskSelect() {
            trackTaskSelect.innerHTML = tasks.map(function (t) {
                return '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.title) + ' (' + escapeHtml(t.classTarget) + ')</option>';
            }).join('');
            if (!selectedTrackTaskId || !tasks.some(function (t) { return t.id === selectedTrackTaskId; })) {
                selectedTrackTaskId = tasks[0] ? tasks[0].id : '';
            }
            trackTaskSelect.value = selectedTrackTaskId;
            populateTrackClassFilter();
        }

        function populateTrackClassFilter() {
            if (!trackClassFilter) return;
            const task = tasks.find(function (t) { return t.id === selectedTrackTaskId; });
            const classes = task ? parseClasses(task.classTarget) : [];
            trackClassFilter.innerHTML = '<option value="">Tất cả lớp (' + escapeHtml(classes.join(', ') || 'All') + ')</option>' +
                classes.map(function (c) {
                    return '<option value="' + escapeHtml(c) + '">Lớp ' + escapeHtml(c) + '</option>';
                }).join('');
        }

        function renderTasksTable() {
            if (tasks.length === 0) {
                tasksBody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:1.5rem;color:var(--text-muted);">Chưa có bài tập viết nào.</td></tr>';
                return;
            }

            tasksBody.innerHTML = tasks.map(function (t) {
                const w = workMap[t.workId];
                const isOpen = t.status === 'open';
                return (
                    '<tr>' +
                    '<td><strong>' + escapeHtml(t.title) + '</strong><br><span style="font-size:0.78rem;color:var(--text-muted);">Tác phẩm: ' + escapeHtml(w ? w.title : t.workId) + '</span></td>' +
                    '<td><span class="badge badge-info">' + escapeHtml(t.classTarget) + '</span></td>' +
                    '<td>' + formatDateTime(t.deadline) + '</td>' +
                    '<td><span class="badge ' + (isOpen ? 'badge-open' : 'badge-closed') + '">' + (isOpen ? 'Đang mở' : 'Đã đóng') + '</span></td>' +
                    '<td>' +
                    '<div style="display:flex;gap:0.35rem;flex-wrap:wrap;">' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-track-task="' + escapeHtml(t.id) + '">Theo dõi lớp</button>' +
                    '<button type="button" class="btn btn-outline btn-sm" data-edit-task="' + escapeHtml(t.id) + '">Sửa</button>' +
                    '<button type="button" class="btn btn-ghost btn-sm" data-toggle-task="' + escapeHtml(t.id) + '">' + (isOpen ? 'Đóng đề' : 'Mở lại') + '</button>' +
                    '</div>' +
                    '</td>' +
                    '</tr>'
                );
            }).join('');

            tasksBody.querySelectorAll('[data-track-task]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    selectedTrackTaskId = btn.getAttribute('data-track-task');
                    trackTaskSelect.value = selectedTrackTaskId;
                    populateTrackClassFilter();
                    renderTrackingTable();
                    const sec = document.getElementById('vf-tracking-section');
                    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
            });

            tasksBody.querySelectorAll('[data-edit-task]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    openTaskModal(btn.getAttribute('data-edit-task'));
                });
            });

            tasksBody.querySelectorAll('[data-toggle-task]').forEach(function (btn) {
                btn.addEventListener('click', async function () {
                    const id = btn.getAttribute('data-toggle-task');
                    const task = tasks.find(function (t) { return t.id === id; });
                    if (!task) return;
                    const nextStatus = task.status === 'open' ? 'closed' : 'open';
                    try {
                        const updated = await global.VanFlowAPI.update('writingTasks', id, { status: nextStatus });
                        const idx = tasks.findIndex(function (t) { return t.id === id; });
                        if (idx !== -1) tasks[idx] = updated;
                        renderTasksTable();
                        notify(nextStatus === 'open' ? 'Đã mở lại bài tập.' : 'Đã đóng bài tập.', 'success');
                    } catch (err) {
                        notify(err.message, 'error');
                    }
                });
            });
        }

        function renderTrackingTable() {
            const task = tasks.find(function (t) { return t.id === selectedTrackTaskId; });
            if (!task) {
                trackStudentsBody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:1.5rem;">Chọn một đề bài để theo dõi.</td></tr>';
                return;
            }

            const targetClasses = parseClasses(task.classTarget);
            const classFilterVal = trackClassFilter ? trackClassFilter.value : '';
            const statusFilterVal = trackStatusFilter ? trackStatusFilter.value : 'all';
            const keyword = (trackSearch ? trackSearch.value : '').trim().toLowerCase();

            const classStudents = users.filter(function (u) {
                if (u.role !== 'student' || u.status === 'disabled') return false;
                const stClass = String(u.class || '').trim();
                if (targetClasses.length > 0 && targetClasses.indexOf(stClass) === -1) return false;
                if (classFilterVal && stClass !== classFilterVal) return false;
                return true;
            });

            const subByStudent = {};
            subs.forEach(function (s) {
                if (s.taskId === task.id) {
                    subByStudent[s.studentId] = s;
                }
            });

            let countUnsubmitted = 0;
            let countSubmitted = 0;
            let countGraded = 0;

            const rows = classStudents.map(function (st) {
                const sub = subByStudent[st.id] || null;
                let bucket = 'unsubmitted';
                if (sub) {
                    if (sub.status === 'graded') bucket = 'graded';
                    else if (sub.status === 'submitted') bucket = 'submitted';
                }
                if (bucket === 'unsubmitted') countUnsubmitted += 1;
                else if (bucket === 'submitted') countSubmitted += 1;
                else if (bucket === 'graded') countGraded += 1;

                return { student: st, submission: sub, bucket: bucket };
            });

            if (trackSummary) {
                trackSummary.innerHTML =
                    '<span class="badge badge-empty">Chưa nộp: ' + countUnsubmitted + '</span>' +
                    '<span class="badge badge-submitted">Đã nộp: ' + countSubmitted + '</span>' +
                    '<span class="badge badge-graded">Đã chấm: ' + countGraded + '</span>';
            }

            const filteredRows = rows.filter(function (r) {
                const matchStatus = statusFilterVal === 'all' || r.bucket === statusFilterVal;
                const matchName = !keyword ||
                    String(r.student.name || '').toLowerCase().indexOf(keyword) !== -1 ||
                    String(r.student.email || '').toLowerCase().indexOf(keyword) !== -1;
                return matchStatus && matchName;
            });

            if (filteredRows.length === 0) {
                trackStudentsBody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:1.5rem;color:var(--text-muted);">Không có Học sinh nào khớp bộ lọc.</td></tr>';
                return;
            }

            trackStudentsBody.innerHTML = filteredRows.map(function (r) {
                const st = r.student;
                const sub = r.submission;

                let statusBadge = '<span class="badge badge-empty">Chưa nộp</span>';
                if (sub && sub.status === 'draft') statusBadge = '<span class="badge badge-draft">Chưa nộp (Đang nháp)</span>';
                else if (r.bucket === 'submitted') statusBadge = '<span class="badge badge-submitted">Đã nộp</span>';
                else if (r.bucket === 'graded') statusBadge = '<span class="badge badge-graded">Đã chấm</span>';

                const metaText = sub && (sub.status === 'submitted' || sub.status === 'graded')
                    ? (sub.wordCount || 0) + ' từ • ' + formatDateTime(sub.submittedAt)
                    : (sub && sub.status === 'draft' ? (sub.wordCount || 0) + ' từ (nháp)' : '—');

                const scoreText = sub && sub.status === 'graded' && sub.scores && sub.scores.total != null
                    ? '<strong style="color:var(--accent-secondary);">' + sub.scores.total + '/10</strong>'
                    : '—';

                const actionHtml = sub && (sub.status === 'submitted' || sub.status === 'graded')
                    ? '<a class="btn ' + (sub.status === 'submitted' ? 'btn-primary' : 'btn-outline') + ' btn-sm" href="./teacher-grading.html?submissionId=' + encodeURIComponent(sub.id) + '">' +
                    (sub.status === 'submitted' ? 'Chấm bài' : 'Xem điểm') + '</a>'
                    : '<button type="button" class="btn btn-ghost btn-sm" data-remind-student="' + escapeHtml(st.name) + '">Nhắc nộp</button>';

                return (
                    '<tr>' +
                    '<td><strong>' + escapeHtml(st.name) + '</strong><br><span style="font-size:0.75rem;color:var(--text-muted);">' + escapeHtml(st.email) + '</span></td>' +
                    '<td>' + escapeHtml(st.class) + '</td>' +
                    '<td>' + statusBadge + '</td>' +
                    '<td>' + escapeHtml(metaText) + '</td>' +
                    '<td>' + scoreText + '</td>' +
                    '<td>' + actionHtml + '</td>' +
                    '</tr>'
                );
            }).join('');

            trackStudentsBody.querySelectorAll('[data-remind-student]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    notify('Đã gửi thông báo nhắc hạn nộp bài tới ' + btn.getAttribute('data-remind-student') + '.', 'info');
                });
            });
        }

        function openTaskModal(taskId) {
            if (!taskModal) return;
            ['err-tsk-work', 'err-tsk-title', 'err-tsk-prompt', 'err-tsk-class', 'err-tsk-deadline'].forEach(function (id) {
                const el = document.getElementById(id);
                if (el) el.textContent = '';
            });

            const task = taskId ? tasks.find(function (t) { return t.id === taskId; }) : null;
            if (task) {
                taskModalTitle.textContent = 'Chỉnh sửa bài tập viết';
                tskId.value = task.id;
                tskWork.value = task.workId || '';
                tskClass.value = task.classTarget || '';
                tskTitle.value = task.title || '';
                tskPrompt.value = task.promptDetail || '';
                tskDeadline.value = toLocalDatetimeInputValue(task.deadline);
                tskMaxScore.value = task.maxScore || 10;
                tskStatus.value = task.status || 'open';
            } else {
                taskModalTitle.textContent = 'Giao bài tập viết mới';
                tskId.value = '';
                tskWork.value = (works[0] && works[0].id) || '';
                tskClass.value = (teacher && teacher.class) || '12A1';
                tskTitle.value = '';
                tskPrompt.value = '';
                tskDeadline.value = toLocalDatetimeInputValue(null);
                tskMaxScore.value = 10;
                tskStatus.value = 'open';
            }
            taskModal.classList.add('is-open');
        }

        function closeTaskModal() {
            if (taskModal) taskModal.classList.remove('is-open');
        }

        if (taskModal) {
            taskModal.querySelectorAll('[data-close-task-modal]').forEach(function (b) {
                b.addEventListener('click', closeTaskModal);
            });
        }

        if (taskForm) {
            taskForm.addEventListener('submit', async function (e) {
                e.preventDefault();
                let ok = true;

                if (!tskWork.value) {
                    document.getElementById('err-tsk-work').textContent = 'Vui lòng chọn tác phẩm.';
                    ok = false;
                } else {
                    document.getElementById('err-tsk-work').textContent = '';
                }

                if (!tskClass.value.trim()) {
                    document.getElementById('err-tsk-class').textContent = 'Vui lòng nhập lớp giao bài.';
                    ok = false;
                } else {
                    document.getElementById('err-tsk-class').textContent = '';
                }

                if (!tskTitle.value.trim()) {
                    document.getElementById('err-tsk-title').textContent = 'Vui lòng nhập tiêu đề đề bài.';
                    ok = false;
                } else {
                    document.getElementById('err-tsk-title').textContent = '';
                }

                if (!tskPrompt.value.trim()) {
                    document.getElementById('err-tsk-prompt').textContent = 'Vui lòng nhập hướng dẫn yêu cầu.';
                    ok = false;
                } else {
                    document.getElementById('err-tsk-prompt').textContent = '';
                }

                const deadlineDate = new Date(tskDeadline.value);
                if (!tskDeadline.value || Number.isNaN(deadlineDate.getTime())) {
                    document.getElementById('err-tsk-deadline').textContent = 'Vui lòng chọn hạn nộp hợp lệ.';
                    ok = false;
                } else if ((!tskId.value || tskStatus.value === 'open') && deadlineDate.getTime() <= Date.now()) {
                    document.getElementById('err-tsk-deadline').textContent = 'Ngày hạn nộp không được nằm ở quá khứ.';
                    ok = false;
                } else {
                    document.getElementById('err-tsk-deadline').textContent = '';
                }

                if (!ok) return;

                const payload = {
                    workId: tskWork.value,
                    teacherId: teacher ? teacher.id : 'usr-teacher-1',
                    title: tskTitle.value.trim(),
                    promptDetail: tskPrompt.value.trim(),
                    classTarget: tskClass.value.trim(),
                    deadline: deadlineDate.toISOString(),
                    maxScore: Number(tskMaxScore.value) || 10,
                    status: tskStatus.value
                };

                try {
                    if (tskId.value) {
                        const updated = await global.VanFlowAPI.update('writingTasks', tskId.value, payload);
                        const idx = tasks.findIndex(function (t) { return t.id === tskId.value; });
                        if (idx !== -1) tasks[idx] = updated;
                        notify('Đã cập nhật đề bài viết!', 'success');
                    } else {
                        const created = await global.VanFlowAPI.create('writingTasks', payload);
                        tasks.push(created);
                        selectedTrackTaskId = created.id;
                        notify('Đã giao bài tập viết mới cho lớp ' + created.classTarget + '!', 'success');
                    }
                    populateTrackTaskSelect();
                    renderTasksTable();
                    renderTrackingTable();
                    closeTaskModal();
                } catch (err) {
                    notify(err.message, 'error');
                }
            });
        }

        if (addTaskBtn) addTaskBtn.addEventListener('click', function () { openTaskModal(null); });
        trackTaskSelect.addEventListener('change', function () {
            selectedTrackTaskId = trackTaskSelect.value;
            populateTrackClassFilter();
            renderTrackingTable();
        });
        if (trackClassFilter) trackClassFilter.addEventListener('change', renderTrackingTable);
        if (trackStatusFilter) trackStatusFilter.addEventListener('change', renderTrackingTable);
        if (trackSearch) trackSearch.addEventListener('input', renderTrackingTable);

        populateTrackTaskSelect();
        renderTasksTable();
        renderTrackingTable();
    }

    /* ========================================================================
       BOOTSTRAP
       ======================================================================== */
    function init() {
        const page = getPageType();
        if (page === 'teacher-dashboard') initTeacherDashboard();
        else if (page === 'teacher-work-manage') initTeacherWorkManage();
        else if (page === 'teacher-outline-build') initTeacherOutlineBuild();
        else if (page === 'teacher-assignment') initTeacherAssignment();
    }

    global.addEventListener('vanflow:role-switched', function () {
        if (!global.VanFlowAuth.requireRole(['teacher'])) return;
        init();
    });

    global.addEventListener('vanflow:data-reset', function () {
        init();
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})(window);
