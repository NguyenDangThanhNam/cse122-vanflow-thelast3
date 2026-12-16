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
        } catch (err) {
            pendingBody.innerHTML = '<tr><td colspan="4">' + escapeHtml(err.message) + '</td></tr>';
            return;
        }

        if (subtitleEl) {
            const classNames = myClasses.map(function (c) { return c.name || c.code; }).filter(Boolean);
            subtitleEl.textContent = 'Phụ trách lớp: ' + (classNames.length ? classNames.join(', ') : 'Chưa có lớp') + ' • Theo dõi bài nộp và chấm điểm.';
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

        const workMap = {};
        works.forEach(function (w) { workMap[w.id] = w; });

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
            '<div class="stat-card"><div class="stat-label">Tổng số học sinh</div><div class="stat-value">' + students.length + '</div><div class="stat-meta">Lớp: ' + escapeHtml(teacherClasses.join(', ') || 'Toàn khối') + '</div></div>' +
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
                const classStudents = users.filter(function (u) {
                    return u.role === 'student' && u.status !== 'disabled' &&
                        (targetClasses.length === 0 || targetClasses.indexOf(String(u.class || '').trim()) !== -1);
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
                    '<span style="font-size:0.75rem;color:var(--text-muted);">Lớp ' + escapeHtml(t.classTarget) + ' • ' + (t.status === 'open' ? 'Đang mở' : 'Đã đóng') + '</span>' +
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
    }

    /* ========================================================================
       2. TEACHER WORK MANAGE & SVG BUILDER (pages/teacher-work-manage.html)
       ======================================================================== */
    async function initTeacherWorkManage() {
        if (!global.VanFlowAuth.requireRole(['teacher'])) return;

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
        const wmContent = document.getElementById('wm-work-content');
        const anchorSelect = document.getElementById('vf-insert-anchor-select');
        const anchorBtn = document.getElementById('vf-insert-anchor-btn');

        // SVG Builder elements
        const mapWorkSelect = document.getElementById('vf-map-work-select');
        const addNodeBtn = document.getElementById('vf-map-add-node-btn');
        const svgEl = document.getElementById('vf-teacher-svg');
        const dragHint = document.getElementById('vf-svg-drag-hint');
        const nodeFormTitle = document.getElementById('vf-node-form-title');
        const nodeForm = document.getElementById('vf-node-form');
        const ndId = document.getElementById('nd-id');
        const ndLabel = document.getElementById('nd-label');
        const ndType = document.getElementById('nd-type');
        const ndX = document.getElementById('nd-x');
        const ndY = document.getElementById('nd-y');
        const ndDetail = document.getElementById('nd-detail');
        const ndQuote = document.getElementById('nd-quote');
        const nodeDeleteBtn = document.getElementById('vf-node-delete-btn');

        // Connections Manager elements
        const connPanel = document.getElementById('vf-conn-panel');
        const connTargetSelect = document.getElementById('vf-conn-target-select');
        const connLabelInput = document.getElementById('vf-conn-label-input');
        const connAddBtn = document.getElementById('vf-conn-add-btn');
        const connList = document.getElementById('vf-conn-list');

        if (!worksBody || !svgEl) return;

        let genres = [];
        let works = [];
        let allNodes = [];
        let selectedMapWorkId = '';
        let selectedNodeId = null;

        try {
            const res = await Promise.all([
                global.VanFlowAPI.getAll('genres'),
                global.VanFlowAPI.getAll('works'),
                global.VanFlowAPI.getAll('workNodes')
            ]);
            genres = res[0] || [];
            works = res[1] || [];
            allNodes = res[2] || [];
        } catch (err) {
            worksBody.innerHTML = '<tr><td colspan="6">' + escapeHtml(err.message) + '</td></tr>';
            return;
        }

        const genreMap = {};
        genres.forEach(function (g) { genreMap[g.id] = g.name; });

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
            if (!selectedMapWorkId || !works.some(function (w) { return w.id === selectedMapWorkId; })) {
                selectedMapWorkId = works[0] ? works[0].id : '';
            }
            mapWorkSelect.value = selectedMapWorkId;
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
                const nodeCount = allNodes.filter(function (n) { return n.workId === w.id; }).length;
                const isArchived = w.status === 'archived';
                return (
                    '<tr>' +
                    '<td><strong>' + escapeHtml(w.title) + '</strong><br><span style="font-size:0.78rem;color:var(--text-muted);">' + escapeHtml(w.author) + '</span></td>' +
                    '<td><span class="badge badge-info">' + escapeHtml(genreMap[w.genreId] || 'Văn học') + '</span></td>' +
                    '<td>' + escapeHtml(w.period || '—') + '</td>' +
                    '<td><strong>' + nodeCount + '</strong> node</td>' +
                    '<td><span class="badge ' + (isArchived ? 'badge-archived' : 'badge-published') + '">' + (isArchived ? 'Đã lưu trữ' : 'Đang xuất bản') + '</span></td>' +
                    '<td>' +
                    '<div style="display:flex;gap:0.35rem;flex-wrap:wrap;">' +
                    '<button type="button" class="btn btn-outline btn-sm" data-edit-work="' + escapeHtml(w.id) + '">Sửa</button>' +
                    '<button type="button" class="btn btn-secondary btn-sm" data-map-work="' + escapeHtml(w.id) + '">Sơ đồ SVG</button>' +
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
                    selectedMapWorkId = btn.getAttribute('data-map-work');
                    selectedNodeId = null;
                    if (mapWorkSelect) mapWorkSelect.value = selectedMapWorkId;
                    resetNodeForm();
                    renderSvgBuilder();
                    const sec = document.getElementById('vf-svg-builder-section');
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

                if (!ok) return;

                const payload = {
                    title: titleVal,
                    author: authorVal,
                    genreId: genreVal,
                    period: wmPeriod.value.trim(),
                    summary: wmSummary.value.trim(),
                    theme: wmTheme.value.trim(),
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
                        selectedMapWorkId = created.id;
                        notify('Đã thêm tác phẩm mới vào kho ngữ liệu!', 'success');
                    }
                    populateMapWorkDropdown();
                    renderWorksTable();
                    renderSvgBuilder();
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
           SVG Node & Connection Builder
           ---------------------------------------------------------------------- */
        function resetNodeForm() {
            selectedNodeId = null;
            ndId.value = '';
            ndLabel.value = '';
            ndType.value = 'character';
            ndX.value = 260;
            ndY.value = 220;
            ndDetail.value = '';
            ndQuote.value = '';
            document.getElementById('err-nd-label').textContent = '';
            nodeFormTitle.textContent = 'Thêm node mới';
            if (nodeDeleteBtn) nodeDeleteBtn.hidden = true;
            if (connPanel) connPanel.hidden = true;
        }

        function selectNodeForEdit(nodeId) {
            const node = allNodes.find(function (n) { return n.id === nodeId && n.workId === selectedMapWorkId; });
            if (!node) {
                resetNodeForm();
                return;
            }
            selectedNodeId = node.id;
            ndId.value = node.id;
            ndLabel.value = node.label || '';
            ndType.value = node.type || 'character';
            ndX.value = node.x;
            ndY.value = node.y;
            ndDetail.value = node.detail || '';
            ndQuote.value = node.quoteRef || '';
            document.getElementById('err-nd-label').textContent = '';
            nodeFormTitle.textContent = 'Chỉnh sửa: ' + node.label;
            if (nodeDeleteBtn) nodeDeleteBtn.hidden = false;
            renderConnectionsManager(node);
            renderSvgBuilder();
        }

        function renderConnectionsManager(node) {
            if (!connPanel || !connTargetSelect || !connList) return;
            const workNodes = allNodes.filter(function (n) { return n.workId === selectedMapWorkId; });
            const otherNodes = workNodes.filter(function (n) { return n.id !== node.id; });

            connPanel.hidden = false;
            connTargetSelect.innerHTML = otherNodes.length
                ? otherNodes.map(function (n) {
                    return '<option value="' + escapeHtml(n.id) + '">' + escapeHtml(n.label) + '</option>';
                }).join('')
                : '<option value="">Cần thêm node khác để nối</option>';

            const conns = Array.isArray(node.connections) ? node.connections : [];
            if (conns.length === 0) {
                connList.innerHTML = '<p style="font-size:0.78rem;color:var(--text-muted);margin:0;">Chưa có đường nối nào từ node này.</p>';
                return;
            }

            const nodeById = {};
            workNodes.forEach(function (n) { nodeById[n.id] = n; });

            connList.innerHTML = conns.map(function (c, idx) {
                const target = nodeById[c.targetId];
                return (
                    '<div class="conn-item">' +
                    '<span>&rarr; <strong>' + escapeHtml(target ? target.label : c.targetId) + '</strong>' +
                    (c.relationLabel ? ' <span class="badge badge-info">' + escapeHtml(c.relationLabel) + '</span>' : '') +
                    '</span>' +
                    '<button type="button" class="btn btn-ghost btn-sm" data-del-conn="' + idx + '" style="color:var(--status-danger);padding:0.15rem 0.45rem;">Xóa</button>' +
                    '</div>'
                );
            }).join('');

            connList.querySelectorAll('[data-del-conn]').forEach(function (btn) {
                btn.addEventListener('click', async function () {
                    const idx = Number(btn.getAttribute('data-del-conn'));
                    const nextConns = (node.connections || []).filter(function (_, i) { return i !== idx; });
                    try {
                        const updated = await global.VanFlowAPI.update('workNodes', node.id, { connections: nextConns });
                        const globalIdx = allNodes.findIndex(function (n) { return n.id === node.id; });
                        if (globalIdx !== -1) allNodes[globalIdx] = updated;
                        renderConnectionsManager(updated);
                        renderSvgBuilder();
                        notify('Đã xóa đường nối quan hệ.', 'info', 1800);
                    } catch (err) {
                        notify(err.message, 'error');
                    }
                });
            });
        }

        if (connAddBtn) {
            connAddBtn.addEventListener('click', async function () {
                if (!selectedNodeId) return;
                const node = allNodes.find(function (n) { return n.id === selectedNodeId; });
                const targetId = connTargetSelect.value;
                const relationLabel = connLabelInput.value.trim() || 'Liên kết';
                if (!node || !targetId) {
                    notify('Vui lòng chọn node đích hợp lệ.', 'warning');
                    return;
                }
                const currentConns = Array.isArray(node.connections) ? node.connections.slice() : [];
                if (currentConns.some(function (c) { return c.targetId === targetId; })) {
                    notify('Đã tồn tại đường nối tới node này.', 'warning');
                    return;
                }
                currentConns.push({ targetId: targetId, relationLabel: relationLabel });
                try {
                    const updated = await global.VanFlowAPI.update('workNodes', node.id, { connections: currentConns });
                    const idx = allNodes.findIndex(function (n) { return n.id === node.id; });
                    if (idx !== -1) allNodes[idx] = updated;
                    connLabelInput.value = '';
                    renderConnectionsManager(updated);
                    renderSvgBuilder();
                    notify('Đã tạo đường nối quan hệ mới!', 'success');
                } catch (err) {
                    notify(err.message, 'error');
                }
            });
        }

        function renderSvgBuilder() {
            const nodes = allNodes.filter(function (n) { return n.workId === selectedMapWorkId; });
            const nodeById = {};
            nodes.forEach(function (n) { nodeById[n.id] = n; });

            // Detect bidirectional edges to separate quadratic Bezier control points
            const pairCounts = {};
            nodes.forEach(function (src) {
                (src.connections || []).forEach(function (conn) {
                    const key = [src.id, conn.targetId].sort().join('::');
                    pairCounts[key] = (pairCounts[key] || 0) + 1;
                });
            });

            let edgesSvg = '';
            nodes.forEach(function (src) {
                (src.connections || []).forEach(function (conn) {
                    const dst = nodeById[conn.targetId];
                    if (!dst) return;
                    const pairKey = [src.id, dst.id].sort().join('::');
                    const isBidirectional = pairCounts[pairKey] > 1;

                    const dx = dst.x - src.x;
                    const dy = dst.y - src.y;
                    const len = Math.sqrt(dx * dx + dy * dy) || 1;
                    const nx = -dy / len;
                    const ny = dx / len;
                    const offset = isBidirectional ? 34 : 0;

                    const ctrlX = (src.x + dst.x) / 2 + nx * offset;
                    const ctrlY = (src.y + dst.y) / 2 + ny * offset;
                    const labelX = 0.25 * src.x + 0.5 * ctrlX + 0.25 * dst.x;
                    const labelY = 0.25 * src.y + 0.5 * ctrlY + 0.25 * dst.y;
                    const lbl = conn.relationLabel || '';
                    const boxW = Math.max(58, lbl.length * 6.5 + 14);

                    edgesSvg +=
                        '<path d="M ' + src.x + ' ' + src.y + ' Q ' + ctrlX.toFixed(1) + ' ' + ctrlY.toFixed(1) + ' ' + dst.x + ' ' + dst.y + '" fill="none" stroke="var(--border-strong)" stroke-width="2" stroke-dasharray="5,4" marker-end="url(#vf-teacher-arrow)" />' +
                        (lbl
                            ? '<rect x="' + (labelX - boxW / 2).toFixed(1) + '" y="' + (labelY - 11).toFixed(1) + '" width="' + boxW.toFixed(1) + '" height="20" rx="6" fill="var(--bg-surface)" stroke="var(--border-subtle)" />' +
                            '<text x="' + labelX.toFixed(1) + '" y="' + (labelY + 3).toFixed(1) + '" text-anchor="middle" fill="var(--text-secondary)" font-size="11" font-weight="600">' + escapeHtml(lbl) + '</text>'
                            : '');
                });
            });

            let nodesSvg = '';
            nodes.forEach(function (n) {
                const fill = n.type === 'character' ? 'var(--accent-primary)' : n.type === 'event' ? 'var(--accent-secondary)' : '#B45309';
                const isSelected = n.id === selectedNodeId;
                nodesSvg +=
                    '<g class="svg-node svg-node-draggable ' + (isSelected ? 'is-selected' : '') + '" data-drag-node="' + escapeHtml(n.id) + '">' +
                    '<circle cx="' + n.x + '" cy="' + n.y + '" r="' + (isSelected ? '40' : '34') + '" fill="' + fill + '" fill-opacity="' + (isSelected ? '0.28' : '0.16') + '" stroke="' + fill + '" stroke-width="' + (isSelected ? '3.5' : '2') + '" />' +
                    '<circle cx="' + n.x + '" cy="' + n.y + '" r="8" fill="' + fill + '" />' +
                    '<text x="' + n.x + '" y="' + (n.y + 54) + '" text-anchor="middle" fill="var(--text-primary)" font-size="13" font-weight="700">' + escapeHtml(n.label) + '</text>' +
                    '</g>';
            });

            svgEl.innerHTML =
                '<defs>' +
                '<marker id="vf-teacher-arrow" viewBox="0 0 10 10" refX="26" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
                '<path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border-strong)" />' +
                '</marker>' +
                '</defs>' +
                '<rect x="0" y="0" width="800" height="500" rx="12" fill="var(--bg-surface-alt)" />' +
                edgesSvg +
                nodesSvg;

            // Bind Drag & Click on SVG Nodes
            svgEl.querySelectorAll('[data-drag-node]').forEach(function (g) {
                const id = g.getAttribute('data-drag-node');
                g.addEventListener('pointerdown', function (ev) {
                    ev.preventDefault();
                    const node = allNodes.find(function (n) { return n.id === id; });
                    if (!node) return;

                    if (selectedNodeId !== id) {
                        selectNodeForEdit(id);
                    }

                    const rect = svgEl.getBoundingClientRect();
                    if (!rect.width || !rect.height) return;

                    let moved = false;
                    function onMove(moveEv) {
                        moved = true;
                        const svgX = Math.round(((moveEv.clientX - rect.left) / rect.width) * 800);
                        const svgY = Math.round(((moveEv.clientY - rect.top) / rect.height) * 500);
                        node.x = Math.max(45, Math.min(755, svgX));
                        node.y = Math.max(45, Math.min(445, svgY));
                        ndX.value = node.x;
                        ndY.value = node.y;
                        if (dragHint) {
                            dragHint.textContent = 'Đang kéo: (' + node.x + ', ' + node.y + ')';
                        }
                        renderSvgBuilder();
                    }

                    async function onUp() {
                        global.removeEventListener('pointermove', onMove);
                        global.removeEventListener('pointerup', onUp);
                        if (dragHint) {
                            dragHint.textContent = 'Khung tọa độ: 800 × 500';
                        }
                        if (moved) {
                            try {
                                await global.VanFlowAPI.update('workNodes', node.id, { x: node.x, y: node.y });
                                notify('Đã lưu vị trí node (' + node.x + ', ' + node.y + ').', 'info', 1600);
                            } catch (err) {
                                notify(err.message, 'error');
                            }
                        }
                    }

                    global.addEventListener('pointermove', onMove);
                    global.addEventListener('pointerup', onUp);
                });
            });
        }

        if (mapWorkSelect) {
            mapWorkSelect.addEventListener('change', function () {
                selectedMapWorkId = mapWorkSelect.value;
                resetNodeForm();
                renderSvgBuilder();
            });
        }

        if (addNodeBtn) {
            addNodeBtn.addEventListener('click', function () {
                resetNodeForm();
                renderSvgBuilder();
                ndLabel.focus();
            });
        }

        if (nodeForm) {
            nodeForm.addEventListener('submit', async function (e) {
                e.preventDefault();
                const labelVal = ndLabel.value.trim();
                if (!labelVal) {
                    document.getElementById('err-nd-label').textContent = 'Vui lòng nhập nhãn node.';
                    return;
                }
                document.getElementById('err-nd-label').textContent = '';

                const xVal = Math.max(45, Math.min(755, Number(ndX.value) || 240));
                const yVal = Math.max(45, Math.min(445, Number(ndY.value) || 220));

                try {
                    if (ndId.value) {
                        const updated = await global.VanFlowAPI.update('workNodes', ndId.value, {
                            label: labelVal,
                            type: ndType.value,
                            x: xVal,
                            y: yVal,
                            detail: ndDetail.value.trim(),
                            quoteRef: ndQuote.value.trim()
                        });
                        const idx = allNodes.findIndex(function (n) { return n.id === ndId.value; });
                        if (idx !== -1) allNodes[idx] = updated;
                        selectNodeForEdit(updated.id);
                        notify('Đã cập nhật node trên sơ đồ!', 'success');
                    } else {
                        const created = await global.VanFlowAPI.create('workNodes', {
                            workId: selectedMapWorkId,
                            type: ndType.value,
                            label: labelVal,
                            detail: ndDetail.value.trim(),
                            quoteRef: ndQuote.value.trim(),
                            x: xVal,
                            y: yVal,
                            connections: []
                        });
                        allNodes.push(created);
                        renderWorksTable();
                        selectNodeForEdit(created.id);
                        notify('Đã thêm node mới vào sơ đồ SVG!', 'success');
                    }
                } catch (err) {
                    notify(err.message, 'error');
                }
            });
        }

        if (nodeDeleteBtn) {
            nodeDeleteBtn.addEventListener('click', async function () {
                if (!selectedNodeId) return;
                const targetId = selectedNodeId;
                try {
                    await global.VanFlowAPI.remove('workNodes', targetId);
                    allNodes = allNodes.filter(function (n) { return n.id !== targetId; });

                    // Clean up dangling connections pointing to the deleted node
                    const affected = allNodes.filter(function (n) {
                        return n.workId === selectedMapWorkId &&
                            Array.isArray(n.connections) &&
                            n.connections.some(function (c) { return c.targetId === targetId; });
                    });

                    for (let i = 0; i < affected.length; i += 1) {
                        const item = affected[i];
                        const cleaned = item.connections.filter(function (c) { return c.targetId !== targetId; });
                        const upd = await global.VanFlowAPI.update('workNodes', item.id, { connections: cleaned });
                        const idx = allNodes.findIndex(function (n) { return n.id === item.id; });
                        if (idx !== -1) allNodes[idx] = upd;
                    }

                    resetNodeForm();
                    renderWorksTable();
                    renderSvgBuilder();
                    notify('Đã xóa node và các liên kết liên quan.', 'info');
                } catch (err) {
                    notify(err.message, 'error');
                }
            });
        }

        populateGenreDropdowns();
        populateMapWorkDropdown();
        renderWorksTable();
        resetNodeForm();
        renderSvgBuilder();
    }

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
                    notify('Đã tạo dàn ý mẫu mới cho học sinh tham khảo!', 'success');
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
                trackStudentsBody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:1.5rem;color:var(--text-muted);">Không có học sinh nào khớp bộ lọc.</td></tr>';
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