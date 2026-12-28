/**
 * VănFlow Stage 4 Module: Student Essay Editor (js/modules/essay-editor.js)
 * Requires role: ['student']
 */
(function (global) {
  'use strict';

  const ACTIVE_OUTLINE_KEY = 'vanflow_active_outline';
  const MIN_SUBMIT_WORDS = 50;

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

  function countWords(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  function countParagraphs(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return 0;
    return trimmed.split(/\n+/).filter(function (p) { return p.trim().length > 0; }).length;
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('vi-VN');
  }

  async function initEssayEditor() {
    if (!global.VanFlowAuth.requireRole(['student'])) return;

    const user = global.VanFlowAuth.getCurrentUser();
    const taskStatusFilter = document.getElementById('wr-status-filter');
    const taskSelect = document.getElementById('wr-task-select');
    const titleEl = document.getElementById('wr-task-title');
    const promptEl = document.getElementById('wr-task-prompt');
    const deadlineEl = document.getElementById('wr-task-deadline');
    const maxEl = document.getElementById('wr-task-max');
    const taskStatusEl = document.getElementById('wr-task-status');
    const subStatusEl = document.getElementById('wr-sub-status');
    const gradedPanel = document.getElementById('wr-graded-panel');
    const outlineRefBox = document.getElementById('wr-outline-ref');
    const editorEl = document.getElementById('wr-editor');
    const errEl = document.getElementById('wr-editor-error');
    const wordEl = document.getElementById('wr-word-count');
    const paraEl = document.getElementById('wr-para-count');
    const lockHintEl = document.getElementById('wr-lock-hint');
    const deleteDraftBtn = document.getElementById('wr-delete-draft-btn');
    const draftBtn = document.getElementById('wr-save-draft-btn');
    const submitBtn = document.getElementById('wr-submit-btn');

    if (!taskSelect || !editorEl || !user) return;

    let tasks = [];
    let outlines = [];
    let submissions = [];

    try {
      const res = await Promise.all([
        global.VanFlowAPI.getAll('writingTasks'),
        global.VanFlowAPI.getAll('outlines'),
        global.VanFlowAPI.getAll('essaySubmissions', { studentId: user.id })
      ]);
      tasks = (res[0] || []).filter(function (t) {
        return global.VanFlowAuth.taskMatchesUserClasses(t, user);
      });
      outlines = res[1] || [];
      submissions = res[2] || [];
    } catch (err) {
      if (promptEl) {
        promptEl.innerHTML =
          '<div class="state-panel state-error"><p>' + escapeHtml(err.message) + '</p>' +
          '<button type="button" class="btn btn-primary btn-sm" id="wr-retry-btn">Thử tải lại</button></div>';
        const rb = document.getElementById('wr-retry-btn');
        if (rb) rb.addEventListener('click', initEssayEditor);
      }
      notify(err.message, 'error');
      return;
    }

    const params = new URLSearchParams(global.location.search);
    const reqWorkId = params.get('workId');
    const reqTaskId = params.get('taskId');

    if (tasks.length === 0) {
      taskSelect.innerHTML = '<option value="">Chưa có bài tập nào được giao</option>';
      if (titleEl) titleEl.textContent = 'Chưa có bài tập nào được giao';
      if (promptEl) {
        promptEl.innerHTML =
          '<p style="margin-bottom:0.65rem;">Bạn chưa tham gia lớp học nào hoặc lớp hiện tại chưa có bài tập được giao.</p>' +
          '<a class="btn btn-primary btn-sm" href="./student-classes.html">Vào mục Lớp học để nhập mã tham gia &rarr;</a>';
      }
      if (lockHintEl) {
        lockHintEl.textContent = 'Hãy tham gia lớp học bằng mã mời từ Giáo viên để mở khóa khung viết bài.';
      }
      editorEl.readOnly = true;
      draftBtn.disabled = true;
      submitBtn.disabled = true;
      return;
    }

    function populateFilteredTaskSelect(preferredTaskId) {
      const filterMode = taskStatusFilter ? taskStatusFilter.value : 'all';
      const filteredTasks = tasks.filter(function (t) {
        const sub = submissions.find(function (s) { return s.taskId === t.id; });
        const st = sub ? sub.status : 'todo';
        if (filterMode === 'todo') return st === 'todo';
        if (filterMode === 'draft') return st === 'draft';
        if (filterMode === 'done') return st === 'submitted' || st === 'late' || st === 'graded';
        return true;
      });

      if (filteredTasks.length === 0) {
        taskSelect.innerHTML = '<option value="">Không có đề bài khớp bộ lọc</option>';
        return null;
      }

      taskSelect.innerHTML = filteredTasks.map(function (t) {
        return '<option value="' + escapeHtml(t.id) + '">' + escapeHtml(t.title) + ' (' + escapeHtml(t.classTarget) + ')</option>';
      }).join('');

      const chosen = filteredTasks.find(function (t) { return t.id === preferredTaskId; }) || filteredTasks[0];
      if (chosen) taskSelect.value = chosen.id;
      return chosen;
    }

    let initialTask = tasks.find(function (t) { return t.id === reqTaskId; })
      || tasks.find(function (t) { return t.workId === reqWorkId; })
      || tasks[0];
    populateFilteredTaskSelect(initialTask ? initialTask.id : '');

    let activeSubmission = null;

    function updateCounters() {
      const val = editorEl.value;
      const wc = countWords(val);
      const pc = countParagraphs(val);
      wordEl.textContent = wc;
      paraEl.textContent = pc;

      if (wc > 0 && wc < MIN_SUBMIT_WORDS) {
        errEl.textContent = 'Bài viết đang có ' + wc + ' từ (cần tối thiểu ' + MIN_SUBMIT_WORDS + ' từ để nộp chính thức).';
      } else {
        errEl.textContent = '';
      }
      return wc;
    }

    function renderOutlineReference(workId) {
      let outline = null;
      try {
        const raw = global.localStorage.getItem(ACTIVE_OUTLINE_KEY + '_' + user.id);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.workId === workId && parsed.createdBy === user.id) outline = parsed;
        }
      } catch (_) { }

      if (!outline) {
        outline = outlines.find(function (o) { return o.workId === workId && o.createdBy === user.id; })
          || outlines.find(function (o) { return o.workId === workId; })
          || null;
      }

      if (!outline) {
        outlineRefBox.innerHTML = '<p class="page-desc">Chưa có dàn ý cho tác phẩm này. Hãy sang mục Lập dàn ý để chuẩn bị.</p>';
        return;
      }

      outlineRefBox.innerHTML =
        '<p style="font-weight:700;margin-bottom:0.65rem;">' + escapeHtml(outline.title) + '</p>' +
        (outline.sections || []).map(function (s) {
          const label = s.part === 'intro' ? 'Mở bài' : s.part === 'body' ? 'Thân bài' : 'Kết bài';
          return (
            '<div style="padding:0.6rem;background:var(--bg-surface-alt);border-radius:var(--radius-sm);margin-bottom:0.5rem;">' +
            '<div style="font-size:0.75rem;font-weight:700;color:var(--accent-secondary);">' + label + '</div>' +
            '<div style="font-weight:600;margin-bottom:0.25rem;">' + escapeHtml(s.point) + '</div>' +
            (s.evidenceQuote ? '<div style="font-family:var(--font-serif);font-size:0.83rem;color:var(--text-muted);">“' + escapeHtml(s.evidenceQuote) + '”</div>' : '') +
            '</div>'
          );
        }).join('');
    }

    function renderEmptyFilteredTask() {
      activeSubmission = null;
      if (titleEl) titleEl.textContent = 'Không có đề bài khớp bộ lọc';
      if (promptEl) promptEl.innerHTML = '<div class="state-panel state-empty"><p class="page-desc">Không có bài tập nào thuộc trạng thái đang chọn. Hãy đổi lại bộ lọc sang "Tất cả đề được giao".</p></div>';
      if (deadlineEl) deadlineEl.textContent = '—';
      if (maxEl) maxEl.textContent = '10';
      if (taskStatusEl) {
        taskStatusEl.className = 'badge badge-empty';
        taskStatusEl.textContent = 'Trống';
      }
      if (subStatusEl) {
        subStatusEl.className = 'badge badge-empty';
        subStatusEl.textContent = 'Không có đề';
      }
      if (outlineRefBox) outlineRefBox.innerHTML = '<p class="page-desc">Chọn một đề bài hợp lệ để hiển thị dàn ý tham chiếu.</p>';
      editorEl.value = '';
      editorEl.readOnly = true;
      editorEl.classList.remove('is-invalid');
      updateCounters();
      draftBtn.disabled = true;
      submitBtn.disabled = true;
      if (deleteDraftBtn) deleteDraftBtn.hidden = true;
      if (gradedPanel) {
        gradedPanel.hidden = true;
        gradedPanel.style.display = 'none';
      }
      if (lockHintEl) lockHintEl.textContent = 'Không có đề bài nào khớp bộ lọc hiện tại.';
    }

    function renderTask(taskId) {
      const task = tasks.find(function (t) { return t.id === taskId; });
      if (!task) {
        renderEmptyFilteredTask();
        return;
      }

      titleEl.textContent = task.title;
      promptEl.textContent = task.promptDetail;
      deadlineEl.textContent = formatDate(task.deadline);
      maxEl.textContent = task.maxScore || 10;

      const dlMs = task.deadline ? new Date(task.deadline.length === 10 ? task.deadline + 'T23:59:59' : task.deadline).getTime() : NaN;
      const isPastDeadline = !isNaN(dlMs) && dlMs <= Date.now();
      const autoLock = task.autoLock !== undefined && task.autoLock !== null
        ? Boolean(task.autoLock)
        : (task.type === 'exam' || task.taskType === 'midterm' || task.taskType === 'final');
      const isTaskClosed = task.status === 'closed' || (isPastDeadline && autoLock);
      const isLateWindow = !isTaskClosed && isPastDeadline && !autoLock;

      taskStatusEl.className = 'badge ' + (isTaskClosed ? 'badge-closed' : (isLateWindow ? 'badge-warning' : 'badge-open'));
      taskStatusEl.textContent = isTaskClosed ? 'Đã đóng (Quá hạn)' : (isLateWindow ? 'Quá hạn (Cho phép nộp muộn)' : 'Đang mở');

      renderOutlineReference(task.workId);

      activeSubmission = submissions.find(function (s) { return s.taskId === task.id; }) || null;
      editorEl.value = activeSubmission ? (activeSubmission.content || '') : '';
      editorEl.classList.remove('is-invalid');
      updateCounters();

      const status = activeSubmission ? activeSubmission.status : 'none';
      const isLocked = status === 'submitted' || status === 'late' || status === 'graded' || isTaskClosed;

      editorEl.readOnly = isLocked;
      draftBtn.disabled = isLocked;
      submitBtn.disabled = isLocked;
      if (deleteDraftBtn) {
        deleteDraftBtn.hidden = !(status === 'draft' && !isTaskClosed);
      }

      if (status === 'draft') {
        subStatusEl.className = 'badge badge-draft';
        subStatusEl.textContent = 'Bản nháp';
        lockHintEl.textContent = isTaskClosed
          ? 'Đề bài đã đóng hạn nộp, không thể chỉnh sửa thêm.'
          : 'Bạn có thể chỉnh sửa và lưu nháp trước khi nộp chính thức.';
      } else if (status === 'late') {
        subStatusEl.className = 'badge badge-warning';
        subStatusEl.textContent = 'Đã nộp (Nộp muộn)';
        lockHintEl.textContent = 'Bài đã được nộp muộn, khóa chỉnh sửa và đang chờ giáo viên chấm điểm.';
      } else if (status === 'submitted') {
        subStatusEl.className = activeSubmission && activeSubmission.isLate ? 'badge badge-warning' : 'badge badge-submitted';
        subStatusEl.textContent = activeSubmission && activeSubmission.isLate ? 'Đã nộp (Nộp muộn)' : 'Đã nộp chính thức';
        lockHintEl.textContent = 'Bài đã được nộp chính thức và khóa chỉnh sửa.';
      } else if (status === 'graded') {
        subStatusEl.className = 'badge badge-graded';
        subStatusEl.textContent = activeSubmission && activeSubmission.isLate ? 'Đã chấm điểm (Nộp muộn)' : 'Đã chấm điểm';
        lockHintEl.textContent = 'Giáo viên đã chấm điểm và phản hồi bài viết này.';
      } else {
        subStatusEl.className = 'badge badge-empty';
        subStatusEl.textContent = 'Chưa làm';
        lockHintEl.textContent = isTaskClosed
          ? 'Đề bài đã đóng hạn nộp.'
          : (isLateWindow ? 'Đã quá hạn, bạn vẫn có thể làm và nộp bài (sẽ gắn nhãn Nộp muộn).' : 'Hãy viết bài và nhấn Lưu nháp hoặc Nộp bài chính thức.');
      }

      if (status === 'graded' && activeSubmission && activeSubmission.scores) {
        const sc = activeSubmission.scores;
        const tagsHtml = (activeSubmission.quickTags || []).map(function (tag) {
          return '<span class="badge badge-info">' + escapeHtml(tag) + '</span>';
        }).join(' ');

        gradedPanel.hidden = false;
        gradedPanel.style.display = '';
        gradedPanel.innerHTML =
          '<div class="card-header">' +
          '<h2 class="card-title">Kết quả chấm bài từ Giáo viên</h2>' +
          '<span class="badge badge-graded">Tổng điểm: ' + escapeHtml(sc.total) + '/10</span>' +
          '</div>' +
          '<div class="card-body">' +
          '<div class="grid grid-3" style="margin-bottom:0.85rem;">' +
          '<div class="stat-card"><div class="stat-label">Nội dung (4đ)</div><div class="stat-value" style="font-size:1.5rem;">' + escapeHtml(sc.content) + '</div></div>' +
          '<div class="stat-card"><div class="stat-label">Bố cục (3đ)</div><div class="stat-value" style="font-size:1.5rem;">' + escapeHtml(sc.structure) + '</div></div>' +
          '<div class="stat-card"><div class="stat-label">Diễn đạt (3đ)</div><div class="stat-value" style="font-size:1.5rem;">' + escapeHtml(sc.expression) + '</div></div>' +
          '</div>' +
          '<p style="margin-bottom:0.5rem;"><strong>Nhận xét:</strong> ' + escapeHtml(activeSubmission.teacherFeedback || 'Không có nhận xét thêm.') + '</p>' +
          (tagsHtml ? '<div style="display:flex;gap:0.4rem;flex-wrap:wrap;">' + tagsHtml + '</div>' : '') +
          '</div>';
      } else {
        gradedPanel.hidden = true;
        gradedPanel.style.display = 'none';
      }
    }

    async function saveSubmission(targetStatus) {
      const content = editorEl.value.trim();
      const wc = countWords(content);

      if (targetStatus === 'submitted' && wc < MIN_SUBMIT_WORDS) {
        editorEl.classList.add('is-invalid');
        errEl.textContent = 'Bài viết cần tối thiểu ' + MIN_SUBMIT_WORDS + ' từ để nộp chính thức (hiện có ' + wc + ' từ).';
        notify('Bài viết chưa đủ số từ tối thiểu.', 'error');
        return;
      }

      if (targetStatus === 'submitted') {
        const confirmed = global.confirm('Sau khi nộp chính thức, bài viết sẽ bị khóa chỉnh sửa để Giáo viên chấm điểm. Bạn chắc chắn muốn nộp?');
        if (!confirmed) return;
      }

      const activeTask = tasks.find(function (t) { return t.id === taskSelect.value; });
      const dlMs = activeTask && activeTask.deadline ? new Date(activeTask.deadline.length === 10 ? activeTask.deadline + 'T23:59:59' : activeTask.deadline).getTime() : NaN;
      const isPastDeadline = !isNaN(dlMs) && dlMs <= Date.now();
      const autoLock = activeTask && activeTask.autoLock !== undefined && activeTask.autoLock !== null
        ? Boolean(activeTask.autoLock)
        : Boolean(activeTask && (activeTask.type === 'exam' || activeTask.taskType === 'midterm' || activeTask.taskType === 'final'));

      if (activeTask && (activeTask.status === 'closed' || (isPastDeadline && autoLock))) {
        notify('Đề bài đã quá hạn và tự động khóa nộp bài.', 'error');
        renderTask(taskSelect.value);
        return;
      }

      editorEl.classList.remove('is-invalid');
      draftBtn.disabled = true;
      submitBtn.disabled = true;

      const payload = {
        taskId: taskSelect.value,
        studentId: user.id,
        content: content,
        wordCount: wc,
        status: targetStatus,
        isLate: targetStatus === 'submitted' ? isPastDeadline : false,
        submittedAt: targetStatus === 'submitted' ? new Date().toISOString() : null,
        scores: null,
        teacherFeedback: '',
        quickTags: []
      };

      try {
        let saved;
        if (activeSubmission) {
          saved = await global.VanFlowAPI.update('essaySubmissions', activeSubmission.id, payload);
          const idx = submissions.findIndex(function (s) { return s.id === activeSubmission.id; });
          if (idx !== -1) submissions[idx] = saved;
        } else {
          saved = await global.VanFlowAPI.create('essaySubmissions', payload);
          submissions.push(saved);
        }
        activeSubmission = saved;
        renderTask(taskSelect.value);
        notify(
          targetStatus === 'submitted' ? 'Đã nộp bài chính thức thành công!' : 'Đã lưu bản nháp bài viết.',
          'success'
        );
      } catch (err) {
        renderTask(taskSelect.value);
        notify(err.message || 'Không thể lưu bài viết.', 'error');
      }
    }

    editorEl.addEventListener('input', updateCounters);
    taskSelect.addEventListener('change', function () {
      if (taskSelect.value) renderTask(taskSelect.value);
    });
    if (taskStatusFilter) {
      taskStatusFilter.addEventListener('change', function () {
        const picked = populateFilteredTaskSelect(taskSelect.value);
        if (picked) {
          renderTask(picked.id);
        } else {
          renderEmptyFilteredTask();
        }
      });
    }
    if (deleteDraftBtn) {
      deleteDraftBtn.addEventListener('click', async function () {
        if (!activeSubmission || activeSubmission.status !== 'draft') return;
        const ok = global.confirm('Bạn muốn xóa bản nháp bài viết này?');
        if (!ok) return;
        try {
          await global.VanFlowAPI.remove('essaySubmissions', activeSubmission.id);
          submissions = submissions.filter(function (s) { return s.id !== activeSubmission.id; });
          activeSubmission = null;
          populateFilteredTaskSelect(taskSelect.value);
          renderTask(taskSelect.value);
          notify('Đã xóa bản nháp bài viết.', 'info');
        } catch (err) {
          notify(err.message || 'Không thể xóa bản nháp.', 'error');
        }
      });
    }
    draftBtn.addEventListener('click', function () { saveSubmission('draft'); });
    submitBtn.addEventListener('click', function () { saveSubmission('submitted'); });

    if (initialTask) {
      renderTask(initialTask.id);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEssayEditor);
  } else {
    initEssayEditor();
  }
})(window);