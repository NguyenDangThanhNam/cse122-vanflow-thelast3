/**
 * VănFlow Stage 6 Module: Teacher Essay Grading & AI-2 Preliminary Assistant
 * Covers: pages/teacher-grading.html (Requires role: ['teacher'])
 */
(function (global) {
    'use strict';

    const CONFIG_STORAGE_KEY = 'vanflow_system_config';

    function getSystemConfig() {
        const defaults = {
            minWordCount: 300,
            defaultMaxScore: 10,
            aiEnabled: true,
            aiGradingEnabled: true
        };
        try {
            const raw = global.localStorage.getItem(CONFIG_STORAGE_KEY);
            if (!raw) return defaults;
            return Object.assign({}, defaults, JSON.parse(raw));
        } catch (e) {
            return defaults;
        }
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

    function countWords(text) {
        const clean = String(text || '').trim();
        if (!clean) return 0;
        return clean.split(/\s+/).length;
    }

    function getSubmissionText(sub) {
        if (!sub) return '';
        return String(sub.content || sub.essayText || sub.body || '').trim();
    }

    /**
     * Lexical & Structure Analyzer for AI-2 Preliminary Grading
     */
    function runAi2Analysis(sub, task, sysConfig) {
        const text = getSubmissionText(sub);
        const words = text ? text.split(/\s+/) : [];
        const wc = words.length;
        const minWords = Number(sysConfig.minWordCount) || 300;
        const paragraphs = text.split(/\n+/).map(function (p) { return p.trim(); }).filter(Boolean);

        // 1. Detect repeated meaningful tokens (excluding common Vietnamese stop words)
        const stopWords = {
            'của': 1, 'và': 1, 'là': 1, 'có': 1, 'trong': 1, 'những': 1, 'các': 1, 'một': 1,
            'được': 1, 'cho': 1, 'với': 1, 'không': 1, 'người': 1, 'khi': 1, 'đã': 1, 'từ': 1,
            'đến': 1, 'như': 1, 'về': 1, 'để': 1, 'này': 1, 'đó': 1, 'tác': 1, 'phẩm': 1,
            'nhà': 1, 'văn': 1, 'thơ': 1, 'câu': 1, 'sự': 1, 'làm': 1, 'ra': 1, 'vào': 1
        };

        const freq = {};
        words.forEach(function (rawW) {
            const w = rawW.toLowerCase().replace(/[.,!?;:"'()\[\]“”‘’…–—]/g, '');
            if (w.length >= 3 && !stopWords[w]) {
                freq[w] = (freq[w] || 0) + 1;
            }
        });

        const repeatedWords = Object.keys(freq)
            .filter(function (w) { return freq[w] >= 4; })
            .sort(function (a, b) { return freq[b] - freq[a]; })
            .slice(0, 6);

        // 2. Check literary discourse markers & quotations
        const hasQuotes = /[“"«].+?[”"»]/.test(text);
        const hasConnectors = /(tuy nhiên|bên cạnh đó|không chỉ|mà còn|qua đó|từ đó|có thể thấy|trước hết|tóm lại)/i.test(text);

        // 3. Compute Rubric scores (0-4.0, 0-3.0, 0-3.0)
        const lengthRatio = Math.min(1, wc / Math.max(150, minWords));
        let contentScore = 2.0 + lengthRatio * 1.25 + (hasQuotes ? 0.5 : 0);
        let structureScore = 1.5 + (paragraphs.length >= 3 ? 0.85 : 0.35) + (hasConnectors ? 0.45 : 0);
        let expressionScore = 2.0 + (hasQuotes ? 0.45 : 0.15) - Math.min(0.75, repeatedWords.length * 0.2);

        const roundQuarter = function (v, max) {
            const clamped = Math.max(0.5, Math.min(max, v));
            return Math.round(clamped * 4) / 4;
        };

        contentScore = roundQuarter(contentScore, 4.0);
        structureScore = roundQuarter(structureScore, 3.0);
        expressionScore = roundQuarter(expressionScore, 3.0);
        const total = Number((contentScore + structureScore + expressionScore).toFixed(2));

        // 4. Build warnings & explanation
        const warnings = [];
        if (wc < minWords) {
            warnings.push('Độ dài bài viết (' + wc + ' từ) thấp hơn chuẩn tối thiểu (' + minWords + ' từ).');
        }
        if (paragraphs.length < 3) {
            warnings.push('Bài viết mới chia ' + paragraphs.length + ' đoạn, cần tách rõ Mở – Thân – Kết.');
        }
        if (repeatedWords.length > 0) {
            warnings.push('Phát hiện lặp từ tần suất cao: ' + repeatedWords.map(function (w) {
                return '“' + w + '” (' + freq[w] + ' lần)';
            }).join(', ') + '.');
        }

        const strengths = [];
        if (wc >= minWords) strengths.push('Đảm bảo dung lượng triển khai (' + wc + ' từ).');
        if (hasQuotes) strengths.push('Có sử dụng trích dẫn dẫn chứng trực tiếp từ tác phẩm.');
        if (hasConnectors) strengths.push('Sử dụng từ ngữ chuyển ý, liên kết lập luận mạch lạc.');
        if (strengths.length === 0) strengths.push('Bám sát yêu cầu cơ bản của đề: ' + (task ? task.title : '') + '.');

        return {
            wordCount: wc,
            paragraphCount: paragraphs.length,
            repeatedWords: repeatedWords,
            scores: {
                content: contentScore,
                structure: structureScore,
                expression: expressionScore,
                total: total
            },
            warnings: warnings,
            strengths: strengths
        };
    }

    function highlightRepeatedTerms(rawText, repeatedWords) {
        let html = escapeHtml(rawText);
        if (!repeatedWords || repeatedWords.length === 0) return html;
        repeatedWords.forEach(function (term) {
            const safeTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp('(^|[\\s.,;:"“”\'(])(' + safeTerm + ')(?=$|[\\s.,;!?"“”\')])', 'gi');
            html = html.replace(regex, '$1<mark class="repeat-warn" title="AI-2 cảnh báo lặp từ">$2</mark>');
        });
        return html;
    }

    async function initTeacherGrading() {
        if (!global.VanFlowAuth.requireRole(['teacher'])) return;

        const teacher = global.VanFlowAuth.getCurrentUser();
        if (!teacher || teacher.role === 'admin') return;
        const sysConfig = getSystemConfig();

        const aiPillHost = document.getElementById('vf-tg-ai-status-pill');
        const taskFilter = document.getElementById('vf-tg-task-filter');
        const statusFilter = document.getElementById('vf-tg-status-filter');
        const searchInput = document.getElementById('vf-tg-search');
        const listCountBadge = document.getElementById('vf-tg-list-count');
        const subListBox = document.getElementById('vf-tg-sub-list');

        const essayTitle = document.getElementById('vf-tg-essay-title');
        const essayMeta = document.getElementById('vf-tg-essay-meta');
        const essayBadge = document.getElementById('vf-tg-essay-badge');
        const togglePromptBtn = document.getElementById('vf-tg-toggle-prompt-btn');
        const promptBox = document.getElementById('vf-tg-prompt-box');
        const essayBody = document.getElementById('vf-tg-essay-body');

        const totalScoreEl = document.getElementById('vf-tg-total-score');
        const rubricForm = document.getElementById('vf-tg-rubric-form');
        const rbContent = document.getElementById('rb-content');
        const rbStructure = document.getElementById('rb-structure');
        const rbExpression = document.getElementById('rb-expression');
        const quickTagsHost = document.getElementById('vf-tg-quick-tags');
        const feedbackInput = document.getElementById('tg-feedback');

        const aiRunBtn = document.getElementById('vf-ai2-run-btn');
        const aiOutput = document.getElementById('vf-ai2-output');
        const aiSteps = [
            document.getElementById('ai2-step-1'),
            document.getElementById('ai2-step-2'),
            document.getElementById('ai2-step-3'),
            document.getElementById('ai2-step-4')
        ];

        if (!subListBox || !rubricForm) return;

        const aiAllowed = Boolean(sysConfig.aiEnabled && sysConfig.aiGradingEnabled);
        if (aiPillHost) {
            aiPillHost.innerHTML = aiAllowed
                ? '<span class="badge badge-active">AI-2 Chấm sơ bộ: Đang bật</span>'
                : '<span class="badge badge-disabled">AI-2 Chấm sơ bộ: Đã tắt bởi Admin</span>';
        }
        if (aiRunBtn && !aiAllowed) {
            aiRunBtn.disabled = true;
            aiOutput.innerHTML = '<span style="color:var(--text-muted);">Tính năng AI mô phỏng hiện đang được Quản trị viên tắt trong mục Cấu hình hệ thống.</span>';
        }

        let tasks = [];
        let users = [];
        let submissions = [];
        let myClasses = [];

        try {
            const res = await Promise.all([
                global.VanFlowAPI.getAll('writingTasks'),
                global.VanFlowAPI.getAll('users'),
                global.VanFlowAPI.getAll('essaySubmissions'),
                global.VanFlowAuth.getTeacherClasses(teacher.id)
            ]);
            myClasses = res[3] || [];
            const myClassCodes = myClasses.map(function (c) { return String(c.code || '').trim().toUpperCase(); }).filter(Boolean);
            tasks = (res[0] || []).filter(function (t) {
                if (t.teacherId === teacher.id) return true;
                if (!myClassCodes.length || !t.classCode) return false;
                const tCodes = String(t.classCode).split(',').map(function (s) { return s.trim().toUpperCase(); }).filter(Boolean);
                return tCodes.some(function (tc) { return myClassCodes.indexOf(tc) !== -1; });
            });
            const myTaskIdSet = {};
            tasks.forEach(function (t) { myTaskIdSet[t.id] = true; });
            users = res[1] || [];
            submissions = (res[2] || []).filter(function (s) {
                return myTaskIdSet[s.taskId] && (s.status === 'submitted' || s.status === 'late' || s.status === 'graded');
            });
        } catch (err) {
            subListBox.innerHTML = '<p class="form-error">' + escapeHtml(err.message) + '</p>';
            return;
        }

        const taskMap = {};
        tasks.forEach(function (t) { taskMap[t.id] = t; });

        const userMap = {};
        users.forEach(function (u) { userMap[u.id] = u; });

        if (taskFilter) {
            taskFilter.innerHTML = '<option value="">Tất cả đề bài</option>' +
                tasks.map(function (t) {
                    return '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.title) + '</option>';
                }).join('');
        }

        const params = new URLSearchParams(global.location.search);
        const initialSubId = params.get('submissionId');
        let selectedSubId = initialSubId && submissions.some(function (s) { return s.id === initialSubId; })
            ? initialSubId
            : (submissions[0] ? submissions[0].id : null);

        let selectedTags = [];
        let currentAiReport = null;

        function setAiSteps(activeIdx) {
            aiSteps.forEach(function (el, idx) {
                if (!el) return;
                el.classList.remove('is-done', 'is-running');
                if (activeIdx === -1) return;
                if (idx < activeIdx) el.classList.add('is-done');
                else if (idx === activeIdx) el.classList.add('is-running');
            });
        }

        function syncQuickTagButtons() {
            if (!quickTagsHost) return;
            quickTagsHost.querySelectorAll('[data-qtag]').forEach(function (btn) {
                const tag = btn.getAttribute('data-qtag');
                btn.classList.toggle('is-active', selectedTags.indexOf(tag) !== -1);
            });
        }

        function validateAndComputeTotal(showErrors) {
            const fields = [
                { el: rbContent, errEl: document.getElementById('err-rb-content'), max: 4.0, label: 'Nội dung & Lập luận' },
                { el: rbStructure, errEl: document.getElementById('err-rb-structure'), max: 3.0, label: 'Kết cấu & Mạch lạc' },
                { el: rbExpression, errEl: document.getElementById('err-rb-expression'), max: 3.0, label: 'Diễn đạt & Sáng tạo' }
            ];

            let valid = true;
            let sum = 0;

            fields.forEach(function (f) {
                const raw = f.el.value.trim();
                const num = Number(raw);
                if (raw === '' || Number.isNaN(num)) {
                    if (showErrors) {
                        f.errEl.textContent = 'Nhập điểm cho mục ' + f.label + '.';
                        f.el.classList.add('is-invalid');
                    } else {
                        f.errEl.textContent = '';
                        f.el.classList.remove('is-invalid');
                    }
                    valid = false;
                } else if (num < 0 || num > f.max) {
                    f.errEl.textContent = 'Điểm phải nằm trong khoảng 0 – ' + f.max.toFixed(1) + '.';
                    f.el.classList.add('is-invalid');
                    valid = false;
                } else {
                    f.errEl.textContent = '';
                    f.el.classList.remove('is-invalid');
                    sum += num;
                }
            });

            if (totalScoreEl) {
                totalScoreEl.textContent = sum.toFixed(2) + ' / 10';
            }
            return { valid: valid, total: Number(sum.toFixed(2)) };
        }

        function renderSubmissionList() {
            const tId = taskFilter ? taskFilter.value : '';
            const stFilter = statusFilter ? statusFilter.value : 'all';
            const q = (searchInput ? searchInput.value : '').trim().toLowerCase();

            const filtered = submissions.filter(function (s) {
                if (tId && s.taskId !== tId) return false;
                if (stFilter !== 'all' && s.status !== stFilter) return false;
                if (q) {
                    const st = userMap[s.studentId];
                    const name = (st ? st.name : s.studentId).toLowerCase();
                    const cls = (st && st.class ? st.class : '').toLowerCase();
                    if (name.indexOf(q) === -1 && cls.indexOf(q) === -1) return false;
                }
                return true;
            });

            if (listCountBadge) listCountBadge.textContent = filtered.length + ' bài';

            if (filtered.length === 0) {
                subListBox.innerHTML = '<p style="font-size:0.84rem;color:var(--text-muted);text-align:center;padding:1rem;">Không có bài nộp nào khớp bộ lọc.</p>';
                return;
            }

            subListBox.innerHTML = filtered.map(function (s) {
                const st = userMap[s.studentId];
                const tsk = taskMap[s.taskId];
                const isGraded = s.status === 'graded';
                const isLate = s.isLate || s.status === 'late';
                const isActive = s.id === selectedSubId;

                return (
                    '<button type="button" class="sub-queue-item ' + (isActive ? 'is-active' : '') + '" data-select-sub="' + escapeHtml(s.id) + '">' +
                    '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.35rem;margin-bottom:0.25rem;">' +
                    '<strong style="font-size:0.9rem;color:var(--text-primary);">' + escapeHtml(st ? st.name : s.studentId) + '</strong>' +
                    '<div style="display:flex;gap:0.3rem;align-items:center;">' +
                    (isLate ? '<span class="badge badge-warning">Nộp muộn</span>' : '') +
                    '<span class="badge ' + (isGraded ? 'badge-graded' : 'badge-submitted') + '">' +
                    (isGraded && s.scores ? Number(s.scores.total).toFixed(2) + ' / 10' : 'Chờ chấm') +
                    '</span>' +
                    '</div>' +
                    '</div>' +
                    '<div style="font-size:0.76rem;color:var(--text-secondary);margin-bottom:0.2rem;">Lớp ' + escapeHtml(st ? st.class : '—') + ' • ' + (s.wordCount || countWords(getSubmissionText(s))) + ' từ</div>' +
                    '<div style="font-size:0.74rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(tsk ? tsk.title : s.taskId) + '</div>' +
                    '</button>'
                );
            }).join('');

            subListBox.querySelectorAll('[data-select-sub]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    selectSubmission(btn.getAttribute('data-select-sub'));
                });
            });
        }

        function selectSubmission(subId) {
            const sub = submissions.find(function (s) { return s.id === subId; });
            selectedSubId = sub ? sub.id : null;
            currentAiReport = null;
            setAiSteps(sub ? 1 : -1);

            if (!sub) {
                essayTitle.textContent = 'Không tìm thấy bài nộp';
                essayMeta.textContent = '—';
                essayBadge.className = 'badge badge-empty';
                essayBadge.textContent = 'Trống';
                essayBody.textContent = 'Chưa có bài viết nào được chọn.';
                return;
            }

            const st = userMap[sub.studentId];
            const tsk = taskMap[sub.taskId];
            const rawText = getSubmissionText(sub);
            const wc = sub.wordCount || countWords(rawText);
            const isGraded = sub.status === 'graded';

            essayTitle.textContent = (st ? st.name : sub.studentId) + (st && st.class ? ' — Lớp ' + st.class : '');
            essayMeta.textContent = (tsk ? tsk.title : '') + ' • ' + wc + ' từ • Nộp lúc ' + formatDateTime(sub.submittedAt);
            essayBadge.className = 'badge ' + (isGraded ? 'badge-graded' : 'badge-submitted');
            essayBadge.textContent = isGraded ? 'Đã chấm (' + (sub.scores ? sub.scores.total : 0) + '/10)' : 'Chờ chấm';

            if (promptBox) {
                promptBox.innerHTML = tsk
                    ? '<strong>Đề bài: ' + escapeHtml(tsk.title) + '</strong><p style="margin:0.35rem 0 0;">' + escapeHtml(tsk.promptDetail || '') + '</p>'
                    : 'Không có thông tin đề bài.';
            }

            essayBody.innerHTML = rawText
                ? escapeHtml(rawText)
                : '<span style="color:var(--text-muted);font-style:italic;">Bài viết không có nội dung văn bản.</span>';

            // Populate Rubric inputs
            const sc = sub.scores || {};
            rbContent.value = sc.content != null ? sc.content : '';
            rbStructure.value = sc.structure != null ? sc.structure : '';
            rbExpression.value = sc.expression != null ? sc.expression : '';

            selectedTags = Array.isArray(sub.quickTags) ? sub.quickTags.slice() : [];
            syncQuickTagButtons();

            feedbackInput.value = sub.teacherFeedback || sub.feedback || '';
            validateAndComputeTotal(false);

            if (aiAllowed && aiOutput) {
                if (aiRunBtn) aiRunBtn.disabled = false;
                aiOutput.innerHTML = 'Đã nạp bài viết (' + wc + ' từ). Bấm <strong>“Chạy AI-2”</strong> để phân tích sơ bộ.';
            }

            renderSubmissionList();
        }

        if (togglePromptBtn && promptBox) {
            togglePromptBtn.addEventListener('click', function () {
                const isHidden = promptBox.hidden || promptBox.style.display === 'none' || global.getComputedStyle(promptBox).display === 'none';
                promptBox.hidden = !isHidden;
                promptBox.style.display = isHidden ? 'block' : 'none';
                togglePromptBtn.textContent = isHidden ? 'Ẩn đề bài' : 'Xem đề bài';
            });
        }

        [rbContent, rbStructure, rbExpression].forEach(function (inp) {
            inp.addEventListener('input', function () {
                validateAndComputeTotal(false);
            });
        });

        if (quickTagsHost) {
            quickTagsHost.querySelectorAll('[data-qtag]').forEach(function (btn) {
                btn.addEventListener('click', function () {
                    const tag = btn.getAttribute('data-qtag');
                    const idx = selectedTags.indexOf(tag);
                    if (idx === -1) {
                        selectedTags.push(tag);
                    } else {
                        selectedTags.splice(idx, 1);
                    }
                    syncQuickTagButtons();
                });
            });
        }

        // AI-2 Preliminary Grading Execution (with Failure & Fallback Flow)
        function renderAi2Fallback(reasonText, sub) {
            aiRunBtn.disabled = false;
            setAiSteps(1);
            aiOutput.innerHTML =
                '<div class="vf-ai-fallback-box" role="alert">' +
                '<strong>AI-2 chưa thể chấm sơ bộ tự động:</strong> ' + escapeHtml(reasonText) +
                '<div class="vf-ai-fallback-actions">' +
                '<button type="button" id="vf-ai2-retry" class="btn btn-outline btn-sm">Thử lại</button>' +
                '<button type="button" id="vf-ai2-manual" class="btn btn-primary btn-sm">Dùng thủ công</button>' +
                '<button type="button" id="vf-ai2-skip" class="btn btn-ghost btn-sm">Bỏ qua</button>' +
                '<button type="button" id="vf-ai2-report-err" class="btn btn-ghost btn-sm">Báo cáo</button>' +
                '</div>' +
                '</div>';
            const retryBtn = document.getElementById('vf-ai2-retry');
            const manualBtn = document.getElementById('vf-ai2-manual');
            const skipBtn = document.getElementById('vf-ai2-skip');
            const reportBtn = document.getElementById('vf-ai2-report-err');
            if (retryBtn) retryBtn.addEventListener('click', function () { executeAi2Run(); });
            if (manualBtn) manualBtn.addEventListener('click', function () {
                if (rbContent) rbContent.focus();
                notify('Đã chuyển sang chấm điểm thủ công trên phiếu Rubric.', 'info');
            });
            if (skipBtn) skipBtn.addEventListener('click', function () {
                aiOutput.innerHTML = '<span>Đã bỏ qua gợi ý AI-2. Giáo viên tiếp tục chấm thủ công.</span>';
            });
            if (reportBtn) reportBtn.addEventListener('click', function () {
                try {
                    const reports = JSON.parse(global.localStorage.getItem('vanflow_ai_error_reports') || '[]');
                    reports.push({ module: 'AI-2', submissionId: sub ? sub.id : '', error: reasonText, at: new Date().toISOString() });
                    global.localStorage.setItem('vanflow_ai_error_reports', JSON.stringify(reports.slice(-30)));
                } catch (_) {}
                notify('Đã ghi nhận báo cáo sự cố AI-2.', 'info');
            });
        }

        function executeAi2Run() {
            if (!aiAllowed) return;
            const sub = submissions.find(function (s) { return s.id === selectedSubId; });
            if (!sub) {
                notify('Vui lòng chọn một bài nộp trước khi chạy AI-2.', 'warning');
                return;
            }
            const rawEssayText = getSubmissionText(sub).trim();
            if (countWords(rawEssayText) < 10) {
                renderAi2Fallback('Bài nộp quá ngắn (dưới 10 từ), không đủ dữ liệu để AI-2 phân tích Rubric tin cậy.', sub);
                notify('Bài nộp quá ngắn để chạy AI-2.', 'warning');
                return;
            }
            const tsk = taskMap[sub.taskId];

            const runSubId = sub.id;
            aiRunBtn.disabled = true;
            setAiSteps(1);
            aiOutput.innerHTML =
                '<div class="vf-ai-loading-inline">' +
                '<span class="spinner"></span>' +
                '<span><strong>Processing:</strong> Đang phân tích cấu trúc đoạn, trích dẫn và tần suất lặp từ...</span>' +
                '</div>';

            global.setTimeout(function () {
                if (selectedSubId !== runSubId) return;
                let report = null;
                try {
                    report = runAi2Analysis(sub, tsk, sysConfig);
                    if (!report || !report.scores) {
                        throw new Error('Không thể tổng hợp điểm Rubric từ văn bản bài làm.');
                    }
                } catch (err) {
                    renderAi2Fallback((err && err.message) ? err.message : 'Phát sinh lỗi khi phân tích bài viết.', sub);
                    notify('AI-2 gặp sự cố khi phân tích bài viết.', 'error');
                    return;
                }

                currentAiReport = report;
                aiRunBtn.disabled = false;
                setAiSteps(4);
                aiSteps.forEach(function (el) { if (el) el.classList.add('is-done'); });

                // Highlight repeated words inside the essay viewer
                essayBody.innerHTML = highlightRepeatedTerms(getSubmissionText(sub), report.repeatedWords);

                const warningsHtml = report.warnings.length
                    ? '<ul>' +
                    report.warnings.map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') +
                    '</ul>'
                    : '<p>✓ Không phát hiện lỗi lặp từ hay thiếu hụt dung lượng.</p>';

                const explanationHtml =
                    '<ul>' +
                    report.strengths.map(function (st) { return '<li>' + escapeHtml(st) + '</li>'; }).join('') +
                    '</ul>';

                aiOutput.innerHTML =
                    '<div class="vf-ai-explain-box">' +
                    '<div><strong>Kết quả đề xuất: ' + report.scores.total.toFixed(2) + ' / 10 điểm</strong></div>' +
                    '<div>• Nội dung &amp; Lập luận: <strong>' + report.scores.content.toFixed(2) + '/4.0</strong><br>' +
                    '• Kết cấu &amp; Mạch lạc: <strong>' + report.scores.structure.toFixed(2) + '/3.0</strong><br>' +
                    '• Diễn đạt &amp; Sáng tạo: <strong>' + report.scores.expression.toFixed(2) + '/3.0</strong></div>' +
                    '</div>' +
                    '<div><strong>Cảnh báo độ dài &amp; lặp từ:</strong>' + warningsHtml + '</div>' +
                    '<div><strong>Giải thích đề xuất (Explanation):</strong>' + explanationHtml + '</div>' +
                    '<div class="vf-ai-fallback-actions">' +
                    '<button type="button" id="vf-ai2-accept" class="btn btn-primary btn-sm">Chấp nhận áp điểm</button>' +
                    '<button type="button" id="vf-ai2-edit" class="btn btn-outline btn-sm">Chỉnh sửa</button>' +
                    '<button type="button" id="vf-ai2-retry-ok" class="btn btn-outline btn-sm">Thử lại</button>' +
                    '<button type="button" id="vf-ai2-reject" class="btn btn-ghost btn-sm">Từ chối / Dùng thủ công</button>' +
                    '<button type="button" id="vf-ai2-report-ok" class="btn btn-ghost btn-sm">Báo cáo</button>' +
                    '</div>';

                document.getElementById('vf-ai2-accept').addEventListener('click', function () {
                    if (!currentAiReport) return;
                    rbContent.value = currentAiReport.scores.content;
                    rbStructure.value = currentAiReport.scores.structure;
                    rbExpression.value = currentAiReport.scores.expression;
                    validateAndComputeTotal(false);
                    if (!feedbackInput.value.trim()) {
                        feedbackInput.value = currentAiReport.strengths.concat(currentAiReport.warnings).join(' ');
                    }
                    notify('Đã áp dụng điểm đề xuất từ AI-2 vào phiếu Rubric.', 'success');
                });

                document.getElementById('vf-ai2-edit').addEventListener('click', function () {
                    if (!currentAiReport) return;
                    rbContent.value = currentAiReport.scores.content;
                    rbStructure.value = currentAiReport.scores.structure;
                    rbExpression.value = currentAiReport.scores.expression;
                    validateAndComputeTotal(false);
                    rbContent.focus();
                    rbContent.select();
                    notify('Đã nạp điểm AI-2, mời thầy/cô điều chỉnh trực tiếp trên các ô Rubric.', 'info');
                });

                document.getElementById('vf-ai2-retry-ok').addEventListener('click', function () {
                    executeAi2Run();
                });

                document.getElementById('vf-ai2-reject').addEventListener('click', function () {
                    currentAiReport = null;
                    setAiSteps(1);
                    essayBody.innerHTML = escapeHtml(getSubmissionText(sub));
                    aiOutput.innerHTML = '<span>Đã từ chối gợi ý AI-2. Giáo viên tiếp tục chấm thủ công.</span>';
                    if (rbContent) rbContent.focus();
                    notify('Đã từ chối đề xuất AI-2.', 'info');
                });

                document.getElementById('vf-ai2-report-ok').addEventListener('click', function () {
                    try {
                        const reports = JSON.parse(global.localStorage.getItem('vanflow_ai_error_reports') || '[]');
                        reports.push({ module: 'AI-2', submissionId: sub.id, suggestedTotal: report.scores.total, note: 'Giáo viên báo cáo đề xuất cần hiệu chỉnh', at: new Date().toISOString() });
                        global.localStorage.setItem('vanflow_ai_error_reports', JSON.stringify(reports.slice(-30)));
                    } catch (_) {}
                    notify('Đã ghi nhận phản hồi về kết quả AI-2.', 'info');
                });
            }, 550);
        }

        if (aiRunBtn) {
            aiRunBtn.addEventListener('click', executeAi2Run);
        }

        // Publish Final Grade
        rubricForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const sub = submissions.find(function (s) { return s.id === selectedSubId; });
            if (!sub) {
                notify('Vui lòng chọn một bài nộp để công bố điểm.', 'warning');
                return;
            }

            const check = validateAndComputeTotal(true);
            if (!check.valid) {
                notify('Vui lòng kiểm tra lại khung điểm của 3 tiêu chí Rubric.', 'error');
                return;
            }

            const cScore = Number(rbContent.value);
            const sScore = Number(rbStructure.value);
            const eScore = Number(rbExpression.value);
            const commentText = feedbackInput.value.trim();

            const payload = {
                status: 'graded',
                scores: {
                    content: cScore,
                    structure: sScore,
                    expression: eScore,
                    total: check.total
                },
                quickTags: selectedTags.slice(),
                teacherFeedback: commentText,
                feedback: commentText,
                gradedAt: new Date().toISOString(),
                gradedBy: teacher ? teacher.id : 'usr-teacher-1'
            };

            try {
                const updated = await global.VanFlowAPI.update('essaySubmissions', sub.id, payload);
                const idx = submissions.findIndex(function (s) { return s.id === sub.id; });
                if (idx !== -1) submissions[idx] = updated;

                // Recalculate student's essayAvg across graded submissions
                const studentGraded = submissions.filter(function (s) {
                    return s.studentId === sub.studentId && s.status === 'graded' && s.scores && s.scores.total != null;
                });
                if (studentGraded.length > 0 && userMap[sub.studentId]) {
                    const avg = Number(
                        (studentGraded.reduce(function (acc, item) { return acc + Number(item.scores.total); }, 0) / studentGraded.length).toFixed(2)
                    );
                    await global.VanFlowAPI.update('users', sub.studentId, { essayAvg: avg });
                    userMap[sub.studentId].essayAvg = avg;
                }

                selectSubmission(updated.id);
                notify('Đã lưu & công bố điểm (' + check.total.toFixed(2) + '/10) thành công!', 'success');
            } catch (err) {
                notify(err.message, 'error');
            }
        });

        if (taskFilter) taskFilter.addEventListener('change', renderSubmissionList);
        if (statusFilter) statusFilter.addEventListener('change', renderSubmissionList);
        if (searchInput) searchInput.addEventListener('input', renderSubmissionList);

        renderSubmissionList();
        selectSubmission(selectedSubId);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTeacherGrading);
    } else {
        initTeacherGrading();
    }
})(window);