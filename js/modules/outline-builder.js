/**
 * VănFlow Stage 4 Module: Interactive Outline Builder (js/modules/outline-builder.js)
 * Requires role: ['student']
 */
(function (global) {
  'use strict';

  const ACTIVE_OUTLINE_KEY = 'vanflow_active_outline';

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

  function createStarterSections() {
    const seed = Date.now();
    return [
      { id: 'sec-' + seed + '-1', part: 'intro', point: 'Giới thiệu tác giả, tác phẩm và vấn đề nghị luận.', subPoints: ['Nêu hoàn cảnh sáng tác'], evidenceQuote: '' },
      { id: 'sec-' + seed + '-2', part: 'body', point: 'Luận điểm 1: Phân tích nội dung trọng tâm của đoạn trích.', subPoints: ['Luận cứ về diễn biến tâm lý / hình ảnh'], evidenceQuote: '' },
      { id: 'sec-' + seed + '-3', part: 'conclusion', point: 'Khẳng định giá trị nội dung, nghệ thuật và sức sống tác phẩm.', subPoints: ['Liên hệ bản thân'], evidenceQuote: '' }
    ];
  }

  async function initOutlineBuilder() {
    if (!global.VanFlowAuth.requireRole(['student'])) return;

    const user = global.VanFlowAuth.getCurrentUser();
    const workSelect = document.getElementById('ol-work-select');
    const titleInput = document.getElementById('ol-title');
    const topicInput = document.getElementById('ol-topic');
    const refBox = document.getElementById('vf-teacher-outline-ref');
    const loadSampleBtn = document.getElementById('vf-load-sample-btn');
    const meterBox = document.getElementById('vf-coherence-meter');
    const meterBadge = document.getElementById('vf-meter-badge');
    const saveBtn = document.getElementById('vf-save-outline-btn');
    const toWritingBtn = document.getElementById('vf-to-writing-btn');

    if (!workSelect || !meterBox || !user) return;

    let works = [];
    let allOutlines = [];
    try {
      const res = await Promise.all([
        global.VanFlowAPI.getAll('works'),
        global.VanFlowAPI.getAll('outlines')
      ]);
      works = res[0] || [];
      allOutlines = res[1] || [];
    } catch (err) {
      notify(err.message, 'error');
      return;
    }

    const params = new URLSearchParams(global.location.search);
    let currentWorkId = params.get('workId') || (works[0] && works[0].id) || 'wk-1';
    let currentOutlineId = null;
    let sections = createStarterSections();

    workSelect.innerHTML = works.map(function (w) {
      return '<option value="' + escapeHtml(w.id) + '">' + escapeHtml(w.title) + ' — ' + escapeHtml(w.author) + '</option>';
    }).join('');
    workSelect.value = currentWorkId;

    function getTeacherRefOutline(workId) {
      return allOutlines.find(function (o) {
        return o.workId === workId && o.createdBy !== user.id;
      }) || null;
    }

    function getStudentSavedOutline(workId) {
      return allOutlines.find(function (o) {
        return o.workId === workId && o.createdBy === user.id;
      }) || null;
    }

    function loadWorkContext(workId) {
      currentWorkId = workId;
      const teacherRef = getTeacherRefOutline(workId);
      const studentSaved = getStudentSavedOutline(workId);

      if (refBox) {
        if (!teacherRef) {
          refBox.innerHTML = '<p style="margin:0;">Chưa có dàn ý gợi ý cho tác phẩm này.</p>';
        } else {
          refBox.innerHTML =
            '<p style="font-weight:600;color:var(--text-primary);margin-bottom:0.4rem;">' + escapeHtml(teacherRef.title) + '</p>' +
            '<ul style="margin:0;padding-left:1.1rem;">' +
            (teacherRef.sections || []).map(function (s) {
              const pName = s.part === 'intro' ? 'Mở' : s.part === 'body' ? 'Thân' : 'Kết';
              return '<li style="margin-bottom:0.25rem;"><strong>[' + pName + ']</strong> ' + escapeHtml(s.point) + '</li>';
            }).join('') +
            '</ul>';
        }
      }

      if (studentSaved) {
        currentOutlineId = studentSaved.id;
        titleInput.value = studentSaved.title || '';
        topicInput.value = studentSaved.promptTopic || '';
        sections = JSON.parse(JSON.stringify(studentSaved.sections || createStarterSections()));
      } else {
        currentOutlineId = null;
        titleInput.value = teacherRef ? teacherRef.title : '';
        topicInput.value = teacherRef ? teacherRef.promptTopic : '';
        sections = createStarterSections();
      }
    }

    function updateCoherenceMeter() {
      const introCount = sections.filter(function (s) { return s.part === 'intro' && s.point.trim(); }).length;
      const bodyList = sections.filter(function (s) { return s.part === 'body' && s.point.trim(); });
      const concCount = sections.filter(function (s) { return s.part === 'conclusion' && s.point.trim(); }).length;

      const missingEvidence = bodyList.filter(function (s) {
        return !String(s.evidenceQuote || '').trim();
      });

      const hasFullStructure = introCount >= 1 && bodyList.length >= 1 && concCount >= 1;
      const isStrong = hasFullStructure && missingEvidence.length === 0;

      if (meterBadge) {
        meterBadge.className = 'badge ' + (isStrong ? 'badge-graded' : 'badge-warning');
        meterBadge.textContent = isStrong ? 'Đủ cấu trúc' : 'Cần bổ sung';
      }

      const warnings = [];
      if (introCount === 0) warnings.push('Thiếu luận điểm Mở bài.');
      if (bodyList.length === 0) warnings.push('Thiếu luận điểm Thân bài.');
      if (concCount === 0) warnings.push('Thiếu luận điểm Kết bài.');
      if (missingEvidence.length > 0) {
        warnings.push('Có ' + missingEvidence.length + ' luận điểm Thân bài chưa gắn dẫn chứng văn bản.');
      }

      meterBox.innerHTML =
        '<div style="padding:0.85rem;border-radius:var(--radius-md);background:' +
        (isStrong ? 'var(--status-success-bg)' : 'var(--status-warning-bg)') +
        ';color:' + (isStrong ? 'var(--status-success)' : 'var(--status-warning)') + ';margin-bottom:0.85rem;">' +
        '<strong>' + (isStrong ? 'Dàn ý đạt chuẩn mạch lạc!' : 'Cảnh báo cấu trúc dàn ý') + '</strong>' +
        (warnings.length
          ? '<ul style="margin:0.4rem 0 0;padding-left:1.1rem;font-size:0.82rem;">' +
          warnings.map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') +
          '</ul>'
          : '<p style="margin:0.3rem 0 0;font-size:0.82rem;">Mở – Thân – Kết cân đối và mọi luận điểm đều có dẫn chứng.</p>') +
        '</div>' +
        '<div style="font-size:0.84rem;color:var(--text-secondary);">' +
        '<div>• Mở bài: <strong>' + introCount + '</strong> ý</div>' +
        '<div>• Thân bài: <strong>' + bodyList.length + '</strong> luận điểm</div>' +
        '<div>• Kết bài: <strong>' + concCount + '</strong> ý</div>' +
        '</div>';

      const olPctEl = document.getElementById('vf-ol-progress-pct');
      const olBarEl = document.getElementById('vf-ol-progress-bar');
      if (olPctEl || olBarEl) {
        let olPct = 0;
        if (workSelect && workSelect.value && ((topicInput && topicInput.value.trim()) || (titleInput && titleInput.value.trim()))) {
          olPct += 20;
        }
        if (introCount > 0) olPct += 20;
        if (bodyList.length >= 2 && missingEvidence.length === 0) olPct += 40;
        else if (bodyList.length >= 1) olPct += 20;
        if (concCount > 0) olPct += 20;
        if (olPctEl) {
          olPctEl.textContent = olPct + '%';
          olPctEl.className = 'badge ' + (olPct >= 100 ? 'badge-graded' : 'badge-info');
        }
        if (olBarEl) olBarEl.style.width = olPct + '%';
      }
    }

    let dragSrcId = null;
    let dragSrcPart = null;

    function renderTree() {
      ['intro', 'body', 'conclusion'].forEach(function (part) {
        const container = document.getElementById('vf-part-' + part);
        if (!container) return;
        const items = sections.filter(function (s) { return s.part === part; });

        if (items.length === 0) {
          container.innerHTML = '<p style="font-size:0.84rem;color:var(--text-muted);font-style:italic;">Chưa có mục nào trong phần này.</p>';
          return;
        }

        container.innerHTML = items.map(function (item, idx) {
          const isBody = part === 'body';
          return (
            '<div class="outline-node-card" data-sec-id="' + escapeHtml(item.id) + '" data-part="' + part + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.5rem;">' +
            '<div style="display:flex;align-items:center;gap:0.45rem;">' +
            '<span class="drag-handle" title="Kéo thả để sắp xếp">&#8942;&#8942; Kéo</span>' +
            '<strong style="font-size:0.85rem;">' + (isBody ? 'Luận điểm ' + (idx + 1) : 'Ý ' + (idx + 1)) + '</strong>' +
            '</div>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-del-sec="' + escapeHtml(item.id) + '" style="color:var(--status-danger);">Xóa</button>' +
            '</div>' +
            '<div class="form-group" style="margin-bottom:0.5rem;">' +
            '<label class="form-label" style="font-size:0.78rem;">Luận điểm chính</label>' +
            '<input type="text" class="form-control" data-field="point" data-id="' + escapeHtml(item.id) + '" value="' + escapeHtml(item.point) + '">' +
            '</div>' +
            '<div class="form-group" style="margin-bottom:0.5rem;">' +
            '<label class="form-label" style="font-size:0.78rem;">Luận cứ triển khai (mỗi ý cách nhau dấu chấm phẩy ;)</label>' +
            '<input type="text" class="form-control" data-field="subPoints" data-id="' + escapeHtml(item.id) + '" value="' + escapeHtml((item.subPoints || []).join('; ')) + '">' +
            '</div>' +
            '<div class="form-group" style="margin-bottom:0;">' +
            '<label class="form-label" style="font-size:0.78rem;">Dẫn chứng trích từ tác phẩm</label>' +
            '<input type="text" class="form-control ' + (isBody && !String(item.evidenceQuote || '').trim() ? 'is-invalid' : '') + '" data-field="evidenceQuote" data-id="' + escapeHtml(item.id) + '" placeholder="Ví dụ: Tai Mị văng vẳng tiếng sáo..." value="' + escapeHtml(item.evidenceQuote || '') + '">' +
            '</div>' +
            '</div>'
          );
        }).join('');
      });

      document.querySelectorAll('[data-field]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          const id = inp.getAttribute('data-id');
          const field = inp.getAttribute('data-field');
          const target = sections.find(function (s) { return s.id === id; });
          if (!target) return;
          if (field === 'subPoints') {
            target.subPoints = inp.value.split(';').map(function (x) { return x.trim(); }).filter(Boolean);
          } else {
            target[field] = inp.value;
          }
          if (field === 'evidenceQuote' && target.part === 'body') {
            inp.classList.toggle('is-invalid', !inp.value.trim());
          }
          updateCoherenceMeter();
        });
      });

      if (topicInput && !topicInput.dataset.olProgBound) {
        topicInput.dataset.olProgBound = '1';
        topicInput.addEventListener('input', updateCoherenceMeter);
      }
      if (titleInput && !titleInput.dataset.olProgBound) {
        titleInput.dataset.olProgBound = '1';
        titleInput.addEventListener('input', updateCoherenceMeter);
      }

      document.querySelectorAll('[data-del-sec]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = btn.getAttribute('data-del-sec');
          sections = sections.filter(function (s) { return s.id !== id; });
          renderTree();
        });
      });

      // Enable HTML5 Drag & Drop within each section (intro / body / conclusion)
      ['intro', 'body', 'conclusion'].forEach(function (part) {
        const partContainer = document.getElementById('vf-part-' + part);
        if (!partContainer) return;

        partContainer.querySelectorAll('.outline-node-card').forEach(function (card) {
          const handle = card.querySelector('.drag-handle');
          if (handle) {
            handle.addEventListener('pointerdown', function () {
              card.setAttribute('draggable', 'true');
            });
            handle.addEventListener('pointerup', function () {
              card.removeAttribute('draggable');
            });
          }

          card.addEventListener('dragstart', function (e) {
            dragSrcId = card.getAttribute('data-sec-id');
            dragSrcPart = part;
            card.classList.add('is-dragging');
            if (e.dataTransfer) {
              e.dataTransfer.effectAllowed = 'move';
              e.dataTransfer.setData('text/plain', dragSrcId);
            }
          });
          card.addEventListener('dragover', function (e) {
            if (dragSrcPart !== part) return;
            e.preventDefault();
            card.classList.add('is-drag-over');
          });
          card.addEventListener('dragleave', function () {
            card.classList.remove('is-drag-over');
          });
          card.addEventListener('drop', function (e) {
            e.preventDefault();
            card.classList.remove('is-drag-over');
            const targetId = card.getAttribute('data-sec-id');
            if (!dragSrcId || dragSrcId === targetId || dragSrcPart !== part) return;

            const srcIdx = sections.findIndex(function (s) { return s.id === dragSrcId; });
            const dstIdx = sections.findIndex(function (s) { return s.id === targetId; });
            if (srcIdx === -1 || dstIdx === -1) return;

            const moved = sections.splice(srcIdx, 1)[0];
            sections.splice(dstIdx, 0, moved);
            renderTree();
            notify('Đã sắp xếp lại thứ tự ý.', 'info', 1600);
          });
          card.addEventListener('dragend', function () {
            dragSrcId = null;
            dragSrcPart = null;
            card.removeAttribute('draggable');
            card.classList.remove('is-dragging');
            document.querySelectorAll('.is-drag-over').forEach(function (el) {
              el.classList.remove('is-drag-over');
            });
          });
        });
      });

      updateCoherenceMeter();
    }

    document.querySelectorAll('[data-add-part]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const part = btn.getAttribute('data-add-part');
        sections.push({
          id: 'sec-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          part: part,
          point: part === 'body' ? 'Luận điểm mới' : 'Ý triển khai mới',
          subPoints: [],
          evidenceQuote: ''
        });
        renderTree();
      });
    });

    if (loadSampleBtn) {
      loadSampleBtn.addEventListener('click', function () {
        const ref = getTeacherRefOutline(workSelect.value);
        if (!ref) {
          notify('Chưa có dàn ý mẫu cho tác phẩm này.', 'warning');
          return;
        }
        titleInput.value = ref.title;
        topicInput.value = ref.promptTopic;
        sections = JSON.parse(JSON.stringify(ref.sections || []));
        renderTree();
        notify('Đã nạp dàn ý gợi ý vào cây tương tác.', 'success');
      });
    }

    workSelect.addEventListener('change', function () {
      loadWorkContext(workSelect.value);
      renderTree();
    });

    async function persistOutline() {
      const payload = {
        workId: workSelect.value,
        createdBy: user.id,
        title: titleInput.value.trim() || 'Dàn ý nghị luận văn học',
        promptTopic: topicInput.value.trim() || 'Phân tích giá trị tác phẩm',
        sections: sections
      };
      if (currentOutlineId) {
        const updated = await global.VanFlowAPI.update('outlines', currentOutlineId, payload);
        const idx = allOutlines.findIndex(function (o) { return o.id === currentOutlineId; });
        if (idx !== -1) allOutlines[idx] = updated;
        return updated;
      }
      const created = await global.VanFlowAPI.create('outlines', payload);
      currentOutlineId = created.id;
      allOutlines.push(created);
      return created;
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', async function () {
        saveBtn.disabled = true;
        try {
          const saved = await persistOutline();
          global.localStorage.setItem(ACTIVE_OUTLINE_KEY + '_' + user.id, JSON.stringify(saved));
          notify('Đã lưu dàn ý thành công!', 'success');
        } catch (err) {
          notify(err.message || 'Không thể lưu dàn ý.', 'error');
        } finally {
          saveBtn.disabled = false;
        }
      });
    }

    if (toWritingBtn) {
      toWritingBtn.addEventListener('click', async function () {
        toWritingBtn.disabled = true;
        try {
          const saved = await persistOutline();
          global.localStorage.setItem(ACTIVE_OUTLINE_KEY + '_' + user.id, JSON.stringify(saved));
          global.location.href = './student-writing.html?workId=' + encodeURIComponent(workSelect.value);
        } catch (err) {
          notify(err.message || 'Không thể chuyển trang.', 'error');
          toWritingBtn.disabled = false;
        }
      });
    }

    /* ----------------------------------------------------------------------
       AI-1 Outline Suggestion Flow
       ---------------------------------------------------------------------- */
    const ai1Btn = document.getElementById('vf-ai1-btn');
    const ai1Modal = document.getElementById('vf-ai1-modal');
    const ai1Body = document.getElementById('vf-ai1-body');
    const ai1Footer = document.getElementById('vf-ai1-footer');

    function closeAi1() {
      if (ai1Modal) ai1Modal.classList.remove('is-open');
    }

    if (ai1Modal) {
      ai1Modal.querySelectorAll('[data-close-ai1]').forEach(function (b) {
        b.addEventListener('click', closeAi1);
      });
    }

    if (ai1Btn && ai1Modal && ai1Body && ai1Footer) {
      ai1Btn.addEventListener('click', function () {
        const work = works.find(function (w) { return w.id === workSelect.value; });
        const ref = getTeacherRefOutline(workSelect.value);
        ai1Modal.classList.add('is-open');

        ai1Body.innerHTML =
          '<span class="badge badge-info" style="margin-bottom:0.5rem;">Bước 1/3 • Input đề bài</span>' +
          '<div class="form-group">' +
          '<label class="form-label" for="vf-ai1-prompt">Đề bài nghị luận (' + escapeHtml(work ? work.title : '') + ')</label>' +
          '<textarea id="vf-ai1-prompt" class="form-textarea">' + escapeHtml(topicInput.value || (ref ? ref.promptTopic : 'Phân tích giá trị nội dung và nghệ thuật tác phẩm.')) + '</textarea>' +
          '</div>';
        ai1Footer.innerHTML =
          '<button type="button" class="btn btn-outline" id="vf-ai1-reject-1">Từ chối</button>' +
          '<button type="button" class="btn btn-primary" id="vf-ai1-run">Tạo gợi ý dàn ý</button>';

        document.getElementById('vf-ai1-reject-1').addEventListener('click', closeAi1);
        document.getElementById('vf-ai1-run').addEventListener('click', async function () {
          const promptVal = document.getElementById('vf-ai1-prompt').value.trim();

          ai1Body.innerHTML =
            '<div class="state-panel state-loading" style="margin:0;border:none;">' +
            '<div class="state-panel-icon"><div class="spinner"></div></div>' +
            '<span class="badge badge-loading" style="margin-bottom:0.5rem;">Bước 2/3 • Processing</span>' +
            '<p class="page-desc">AI-1 đang phân tách đề bài và đề xuất hệ thống luận điểm + dẫn chứng...</p>' +
            '</div>';
          ai1Footer.innerHTML = '';

          let aiExtraHtml = '';
          if (global.VanFlowUI && typeof global.VanFlowUI.askLiteratureAI === 'function') {
            try {
              const aiText = await global.VanFlowUI.askLiteratureAI(
                'Hãy gợi ý ngắn gọn các luận điểm chính và dẫn chứng tiêu biểu cho đề bài "' + promptVal + '" về tác phẩm "' + (work ? work.title : '') + '".'
              );
              if (aiText) {
                aiExtraHtml =
                  '<div style="margin-top:0.75rem;padding:0.75rem;background:var(--bg-surface-alt);border-left:3px solid var(--accent-secondary);border-radius:var(--radius-sm);font-size:0.84rem;white-space:pre-line;">' +
                  '<strong style="color:var(--accent-secondary);">Phân tích gợi ý từ Trợ lý AI:</strong>\n' + escapeHtml(aiText) +
                  '</div>';
              }
            } catch (_) {}
          }

          const suggested = ref && ref.sections ? JSON.parse(JSON.stringify(ref.sections)) : [
            { id: 'ai-' + Date.now() + '-1', part: 'intro', point: 'Dẫn dắt từ đề tài đến tác phẩm ' + (work ? work.title : ''), subPoints: ['Nêu vấn đề nghị luận'], evidenceQuote: '' },
            { id: 'ai-' + Date.now() + '-2', part: 'body', point: 'Phân tích luận điểm trọng tâm theo đề bài', subPoints: ['Làm rõ nghệ thuật xây dựng hình tượng'], evidenceQuote: work ? work.theme : '' },
            { id: 'ai-' + Date.now() + '-3', part: 'conclusion', point: 'Đánh giá khái quát và bài học nhân văn', subPoints: ['Liên hệ thực tiễn'], evidenceQuote: '' }
          ];

          const partLabels = { intro: 'MỞ BÀI', body: 'THÂN BÀI', conclusion: 'KẾT BÀI' };
          ai1Body.innerHTML =
            '<span class="badge badge-graded" style="margin-bottom:0.75rem;">Bước 3/3 • Result &amp; Giải thích</span>' +
            '<div class="card" style="margin-bottom:0.85rem;"><div class="card-body">' +
            '<p style="font-weight:600;margin-bottom:0.5rem;">Khung luận điểm đề xuất cho: “' + escapeHtml(promptVal) + '”</p>' +
            '<ul style="margin:0;padding-left:1.2rem;">' +
            suggested.map(function (s) {
              return '<li style="margin-bottom:0.35rem;"><strong>[' + escapeHtml(partLabels[s.part] || s.part.toUpperCase()) + ']</strong> ' + escapeHtml(s.point) +
                (s.evidenceQuote ? '<br><span style="font-size:0.82rem;color:var(--accent-secondary);">Dẫn chứng: “' + escapeHtml(s.evidenceQuote) + '”</span>' : '') +
                '</li>';
            }).join('') +
            '</ul>' +
            aiExtraHtml +
            '</div></div>' +
            '<div style="padding:0.75rem;background:var(--bg-surface-alt);border-left:3px solid var(--accent-primary);border-radius:var(--radius-sm);">' +
            '<strong style="font-size:0.85rem;color:var(--accent-primary);">Giải thích cấu trúc:</strong>' +
            '<p style="margin:0.25rem 0 0;font-size:0.86rem;color:var(--text-secondary);">Dàn ý đi theo trình tự Diễn dịch – Phân tích – Khái quát (Mở → Thân → Kết), đảm bảo mỗi luận điểm Thân bài có dẫn chứng trực tiếp từ văn bản.</p>' +
            '</div>';

          ai1Footer.innerHTML =
            '<button type="button" class="btn btn-outline" id="vf-ai1-reject">Từ chối</button>' +
            '<button type="button" class="btn btn-outline" id="vf-ai1-edit">Chỉnh sửa</button>' +
            '<button type="button" class="btn btn-primary" id="vf-ai1-accept">Chấp nhận đổ vào cây</button>';

          document.getElementById('vf-ai1-reject').addEventListener('click', closeAi1);
          document.getElementById('vf-ai1-edit').addEventListener('click', function () {
            topicInput.value = promptVal;
            sections = suggested;
            renderTree();
            closeAi1();
            const firstInput = document.querySelector('#vf-part-body input[data-field="point"]');
            if (firstInput) firstInput.focus();
            notify('Đã nạp dàn ý để bạn chỉnh sửa chi tiết.', 'info');
          });
          document.getElementById('vf-ai1-accept').addEventListener('click', function () {
            topicInput.value = promptVal;
            sections = suggested;
            renderTree();
            closeAi1();
            notify('Đã áp dụng dàn ý gợi ý vào cây tương tác!', 'success');
          });
        });
      });
    }

    loadWorkContext(currentWorkId);
    renderTree();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initOutlineBuilder);
  } else {
    initOutlineBuilder();
  }
})(window);