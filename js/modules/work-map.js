/**
 * VănFlow Stage 4 Module: Interactive Work Map & AI-3 Summary (js/modules/work-map.js)
 * Requires role: ['student']
 */
(function (global) {
  'use strict';

  const NODE_RADIUS = 38;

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

  function applyReadingFontSize(excerptEl) {
    if (!excerptEl) return;
    try {
      const raw = global.localStorage.getItem('vanflow_user_settings');
      if (!raw) return;
      const settings = JSON.parse(raw);
      const map = { small: '0.95rem', medium: '1.125rem', large: '1.3rem' };
      if (settings.fontSize && map[settings.fontSize]) {
        excerptEl.style.fontSize = map[settings.fontSize];
      }
    } catch (_) { }
  }

  async function initWorkMapPage() {
    if (!global.VanFlowAuth.requireRole(['student'])) return;

    const workSelect = document.getElementById('vf-work-select');
    const searchInput = document.getElementById('vf-work-search-input');
    const titleEl = document.getElementById('vf-work-title');
    const metaEl = document.getElementById('vf-work-meta');
    const summaryEl = document.getElementById('vf-work-summary');
    const excerptEl = document.getElementById('vf-work-excerpt');
    const svgEl = document.getElementById('vf-work-svg');
    const detailEl = document.getElementById('vf-map-detail');
    const tooltipEl = document.getElementById('vf-map-tooltip');
    const resetBtn = document.getElementById('vf-svg-reset-btn');
    const goOutlineLink = document.getElementById('vf-go-outline-link');
    const savedNoteBox = document.getElementById('vf-saved-ai-note');
    const savedNoteText = document.getElementById('vf-saved-ai-note-text');

    if (!workSelect || !excerptEl || !svgEl) return;
    applyReadingFontSize(excerptEl);

    let works = [];
    let allNodes = [];
    let allChars = [];
    try {
      const res = await Promise.all([
        global.VanFlowAPI.getAll('works'),
        global.VanFlowAPI.getAll('workNodes'),
        global.VanFlowAPI.getAll('characters')
      ]);
      works = res[0] || [];
      allNodes = res[1] || [];
      allChars = res[2] || [];
    } catch (err) {
      excerptEl.innerHTML = '<p class="form-error">' + escapeHtml(err.message) + '</p>';
      return;
    }

    const params = new URLSearchParams(global.location.search);
    let activeWorkId = params.get('workId') || (works[0] && works[0].id) || 'wk-1';
    let selectedNodeId = null;
    let activeFilters = { character: true, event: true, theme: true };

    function populateWorkSelect(filterText) {
      const q = String(filterText || '').trim().toLowerCase();
      const filtered = works.filter(function (w) {
        return !q || w.title.toLowerCase().indexOf(q) !== -1 || w.author.toLowerCase().indexOf(q) !== -1;
      });
      workSelect.innerHTML = filtered.map(function (w) {
        return '<option value="' + escapeHtml(w.id) + '">' + escapeHtml(w.title) + ' — ' + escapeHtml(w.author) + '</option>';
      }).join('');
      if (filtered.some(function (w) { return w.id === activeWorkId; })) {
        workSelect.value = activeWorkId;
      } else if (filtered[0]) {
        activeWorkId = filtered[0].id;
        workSelect.value = activeWorkId;
      }
    }

    function loadSavedNote(workId) {
      if (!savedNoteBox || !savedNoteText) return;
      try {
        const note = global.localStorage.getItem('vanflow_ai_notes_' + workId);
        if (note) {
          savedNoteText.textContent = note;
          savedNoteBox.hidden = false;
          savedNoteBox.style.display = '';
        } else {
          savedNoteBox.hidden = true;
          savedNoteBox.style.display = 'none';
        }
      } catch (_) {
        savedNoteBox.hidden = true;
        savedNoteBox.style.display = 'none';
      }
    }

    function renderSvgMap(workId) {
      const nodes = allNodes.filter(function (n) {
        return n.workId === workId && activeFilters[n.type];
      });
      const nodeById = {};
      nodes.forEach(function (n) { nodeById[n.id] = n; });

      // Detect bidirectional edges so reciprocal lines bend apart cleanly
      const edgeSet = {};
      nodes.forEach(function (src) {
        (src.connections || []).forEach(function (conn) {
          if (nodeById[conn.targetId]) {
            edgeSet[src.id + '->' + conn.targetId] = true;
          }
        });
      });

      let edgesHtml = '';
      nodes.forEach(function (src) {
        (src.connections || []).forEach(function (conn) {
          const dst = nodeById[conn.targetId];
          if (!dst) return;

          const dx = dst.x - src.x;
          const dy = dst.y - src.y;
          const dist = Math.hypot(dx, dy) || 1;
          const ux = dx / dist;
          const uy = dy / dist;

          const isBidirectional = Boolean(edgeSet[dst.id + '->' + src.id]);
          const curveOffset = isBidirectional ? 28 : 0;
          const nx = -uy;
          const ny = ux;

          const startX = src.x + ux * (NODE_RADIUS + 2);
          const startY = src.y + uy * (NODE_RADIUS + 2);
          const endX = dst.x - ux * (NODE_RADIUS + 6);
          const endY = dst.y - uy * (NODE_RADIUS + 6);

          const ctrlX = (src.x + dst.x) / 2 + nx * curveOffset;
          const ctrlY = (src.y + dst.y) / 2 + ny * curveOffset;
          const labelX = (src.x + dst.x) / 2 + nx * (curveOffset * 0.65);
          const labelY = (src.y + dst.y) / 2 + ny * (curveOffset * 0.65) - (isBidirectional ? 0 : 12);

          const labelText = String(conn.relationLabel || '');
          const pillW = Math.max(84, Math.min(190, labelText.length * 6.5 + 18));

          const pathD = isBidirectional
            ? 'M ' + startX.toFixed(1) + ' ' + startY.toFixed(1) + ' Q ' + ctrlX.toFixed(1) + ' ' + ctrlY.toFixed(1) + ' ' + endX.toFixed(1) + ' ' + endY.toFixed(1)
            : 'M ' + startX.toFixed(1) + ' ' + startY.toFixed(1) + ' L ' + endX.toFixed(1) + ' ' + endY.toFixed(1);

          edgesHtml +=
            '<path d="' + pathD + '" fill="none" stroke="var(--border-strong)" stroke-width="2" marker-end="url(#vf-arrow)" />' +
            (labelText
              ? '<rect x="' + (labelX - pillW / 2).toFixed(1) + '" y="' + (labelY - 11).toFixed(1) + '" width="' + pillW.toFixed(1) + '" height="20" rx="6" fill="var(--bg-surface)" stroke="var(--border-subtle)" />' +
              '<text x="' + labelX.toFixed(1) + '" y="' + (labelY + 3).toFixed(1) + '" text-anchor="middle" fill="var(--text-secondary)" font-size="11" font-weight="600">' + escapeHtml(labelText) + '</text>'
              : '');
        });
      });

      let nodesHtml = '';
      nodes.forEach(function (n) {
        const defaultColor = 'var(--accent-primary)';
        nodesHtml +=
          '<g data-svg-node="' + escapeHtml(n.id) + '" style="cursor:pointer;">' +
          '<circle class="vf-node-ring" cx="' + n.x + '" cy="' + n.y + '" r="34" fill="' + defaultColor + '" fill-opacity="0.14" stroke="' + defaultColor + '" stroke-width="2" />' +
          '<circle class="vf-node-core" cx="' + n.x + '" cy="' + n.y + '" r="8" fill="' + defaultColor + '" />' +
          '<text x="' + n.x + '" y="' + (n.y + 56) + '" text-anchor="middle" fill="var(--text-primary)" font-size="13" font-weight="700">' + escapeHtml(n.label) + '</text>' +
          '</g>';
      });

      svgEl.innerHTML =
        '<defs>' +
        '<marker id="vf-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
        '<path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border-strong)" />' +
        '</marker>' +
        '</defs>' +
        '<rect x="0" y="0" width="800" height="500" rx="12" fill="var(--bg-surface-alt)" />' +
        edgesHtml +
        nodesHtml;

      svgEl.querySelectorAll('[data-svg-node]').forEach(function (g) {
        const id = g.getAttribute('data-svg-node');
        g.addEventListener('mouseenter', function () {
          const nd = nodeById[id];
          if (tooltipEl && nd) {
            tooltipEl.textContent = nd.label;
            tooltipEl.className = 'badge badge-info';
          }
        });
        g.addEventListener('click', function () {
          highlightSync(id, true);
        });
      });

      if (selectedNodeId && nodeById[selectedNodeId]) {
        applySvgHighlight(selectedNodeId);
      }
    }

    function applySvgHighlight(nodeId) {
      svgEl.querySelectorAll('[data-svg-node]').forEach(function (g) {
        const match = g.getAttribute('data-svg-node') === nodeId;
        const activeColor = match ? 'var(--accent-secondary)' : 'var(--accent-primary)';
        const ring = g.querySelector('.vf-node-ring');
        const core = g.querySelector('.vf-node-core');
        if (ring) {
          ring.setAttribute('r', match ? '40' : '34');
          ring.setAttribute('fill', activeColor);
          ring.setAttribute('fill-opacity', match ? '0.24' : '0.14');
          ring.setAttribute('stroke', activeColor);
          ring.setAttribute('stroke-width', match ? '3.5' : '2');
        }
        if (core) {
          core.setAttribute('fill', activeColor);
        }
      });
    }

    function highlightSync(nodeId, scrollText) {
      selectedNodeId = nodeId;
      const nodes = allNodes.filter(function (n) { return n.workId === activeWorkId; });
      const node = nodes.find(function (n) { return n.id === nodeId; });

      // Ensure node layer is visible if triggered from literary text anchor
      if (node && !activeFilters[node.type]) {
        activeFilters[node.type] = true;
        const cb = document.querySelector('[data-node-filter][value="' + node.type + '"]');
        if (cb) cb.checked = true;
        renderSvgMap(activeWorkId);
      }

      excerptEl.querySelectorAll('.literary-anchor').forEach(function (span) {
        const match = span.getAttribute('data-node-id') === nodeId;
        span.classList.toggle('is-highlighted', match);
        if (match && scrollText) {
          span.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });

      applySvgHighlight(nodeId);

      if (node && detailEl) {
        const typeLabel = node.type === 'character' ? 'Nhân vật' : node.type === 'event' ? 'Sự kiện' : 'Chủ đề';
        if (tooltipEl) {
          tooltipEl.textContent = node.label;
          tooltipEl.className = 'badge badge-info';
        }
        detailEl.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.35rem;">' +
          '<strong>' + escapeHtml(node.label) + '</strong>' +
          '<span class="badge badge-info">' + escapeHtml(typeLabel) + '</span>' +
          '</div>' +
          '<p style="margin-bottom:0.5rem;font-size:0.9rem;color:var(--text-secondary);">' + escapeHtml(node.detail) + '</p>' +
          '<blockquote style="margin:0;padding:0.5rem 0.75rem;border-left:3px solid var(--accent-primary);background:var(--bg-surface);font-family:var(--font-serif);font-size:0.9rem;">“' +
          escapeHtml(node.quoteRef || '') + '”</blockquote>';
      }
    }

    function renderWork(workId) {
      activeWorkId = workId;
      selectedNodeId = null;
      const work = works.find(function (w) { return w.id === workId; });
      if (!work) return;

      if (titleEl) titleEl.textContent = work.title;
      if (metaEl) metaEl.textContent = work.author + ' • ' + work.period;
      if (summaryEl) summaryEl.textContent = work.summary;
      excerptEl.innerHTML = work.content || '<p>' + escapeHtml(work.summary) + '</p>';
      if (goOutlineLink) goOutlineLink.href = './student-outline.html?workId=' + encodeURIComponent(work.id);

      loadSavedNote(work.id);
      renderSvgMap(work.id);

      excerptEl.querySelectorAll('.literary-anchor').forEach(function (span) {
        span.addEventListener('click', function () {
          const nid = span.getAttribute('data-node-id');
          if (nid) highlightSync(nid, false);
        });
      });

      const firstNode = allNodes.find(function (n) { return n.workId === work.id; });
      if (firstNode) {
        highlightSync(firstNode.id, false);
      } else if (detailEl) {
        detailEl.innerHTML = '<p class="page-desc">Tác phẩm chưa có dữ liệu node bản đồ.</p>';
      }
    }

    // Filters & Reset
    document.querySelectorAll('[data-node-filter]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        activeFilters[cb.value] = cb.checked;
        renderSvgMap(activeWorkId);
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        activeFilters = { character: true, event: true, theme: true };
        document.querySelectorAll('[data-node-filter]').forEach(function (cb) { cb.checked = true; });
        renderWork(activeWorkId);
        notify('Đã đặt lại khung nhìn bản đồ.', 'info', 1800);
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        populateWorkSelect(searchInput.value);
        renderWork(workSelect.value);
      });
    }

    workSelect.addEventListener('change', function () {
      renderWork(workSelect.value);
    });

    // Mobile Tabs
    document.querySelectorAll('[data-mobile-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = btn.getAttribute('data-mobile-tab');
        document.querySelectorAll('[data-mobile-tab]').forEach(function (b) {
          b.className = b === btn ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
        });
        document.querySelectorAll('[data-tab-panel]').forEach(function (panel) {
          panel.classList.toggle('is-tab-hidden', panel.getAttribute('data-tab-panel') !== target);
        });
      });
    });

    /* ----------------------------------------------------------------------
       AI-3 Summary Flow: Input -> Processing -> Result -> Explanation -> Save
       ---------------------------------------------------------------------- */
    const aiBtn = document.getElementById('vf-ai-summary-btn');
    const modal = document.getElementById('vf-ai3-modal');
    const modalBody = document.getElementById('vf-ai3-body');
    const modalFooter = document.getElementById('vf-ai3-footer');

    function closeAiModal() {
      if (modal) modal.classList.remove('is-open');
    }

    if (modal) {
      modal.querySelectorAll('[data-close-ai3]').forEach(function (b) {
        b.addEventListener('click', closeAiModal);
      });
    }

    if (aiBtn && modal && modalBody && modalFooter) {
      aiBtn.addEventListener('click', function () {
        const work = works.find(function (w) { return w.id === activeWorkId; });
        if (!work) return;

        modal.classList.add('is-open');
        modalBody.innerHTML =
          '<span class="badge badge-info" style="margin-bottom:0.5rem;">Bước 1/3 • Input</span>' +
          '<p style="margin-bottom:0.75rem;">Chọn trọng tâm tóm tắt cho tác phẩm <strong>' + escapeHtml(work.title) + '</strong>:</p>' +
          '<select id="vf-ai3-focus" class="form-select">' +
          '<option value="full">Toàn diện (Chủ đề + Hệ thống nhân vật)</option>' +
          '<option value="characters">Trọng tâm Nhân vật &amp; Hình tượng</option>' +
          '<option value="theme">Trọng tâm Tư tưởng &amp; Giá trị nhân đạo</option>' +
          '</select>';
        modalFooter.innerHTML =
          '<button type="button" class="btn btn-outline" id="vf-ai3-cancel">Đóng</button>' +
          '<button type="button" class="btn btn-primary" id="vf-ai3-run">Phân tích ngay</button>';

        document.getElementById('vf-ai3-cancel').addEventListener('click', closeAiModal);
        document.getElementById('vf-ai3-run').addEventListener('click', function () {
          const focusMode = document.getElementById('vf-ai3-focus').value;
          const focusLabels = {
            full: 'Toàn diện',
            characters: 'Nhân vật & Hình tượng',
            theme: 'Tư tưởng & Giá trị nhân đạo'
          };

          modalBody.innerHTML =
            '<div class="state-panel state-loading" style="margin:0;border:none;">' +
            '<div class="state-panel-icon"><div class="spinner"></div></div>' +
            '<span class="badge badge-loading" style="margin-bottom:0.5rem;">Bước 2/3 • Processing</span>' +
            '<p class="page-desc">AI-3 đang tổng hợp chủ đề và hệ thống nhân vật từ ngữ liệu...</p>' +
            '</div>';
          modalFooter.innerHTML = '';

          setTimeout(function () {
            const chars = allChars.filter(function (c) { return c.workId === work.id; });
            const charListHtml = chars.map(function (c) {
              return '<li><strong>' + escapeHtml(c.name) + '</strong> (' + escapeHtml(c.roleType) + '): ' + escapeHtml(c.traits) + '</li>';
            }).join('');

            const summaryText = work.theme + ' — ' + work.summary;

            let resultSections = '';
            if (focusMode !== 'characters') {
              resultSections +=
                '<h3 style="font-size:1.05rem;">Chủ đề cốt lõi (' + escapeHtml(focusLabels[focusMode] || 'Toàn diện') + ')</h3>' +
                '<p style="margin-bottom:' + (focusMode === 'full' ? '0.75rem' : '0') + ';">' + escapeHtml(work.theme) + '</p>';
            }
            if (focusMode !== 'theme') {
              resultSections +=
                '<h3 style="font-size:1.05rem;">Hệ thống nhân vật / hình tượng</h3>' +
                '<ul style="margin:0;padding-left:1.25rem;">' + (charListHtml || '<li>Đang cập nhật nhân vật.</li>') + '</ul>';
            }

            modalBody.innerHTML =
              '<span class="badge badge-graded" style="margin-bottom:0.75rem;">Bước 3/3 • Result &amp; Explanation</span>' +
              '<div class="card" style="margin-bottom:0.85rem;"><div class="card-body">' + resultSections + '</div></div>' +
              '<div style="padding:0.75rem;background:var(--bg-surface-alt);border-left:3px solid var(--accent-secondary);border-radius:var(--radius-sm);">' +
              '<strong style="font-size:0.85rem;color:var(--accent-secondary);">Giải thích cấu trúc tóm tắt:</strong>' +
              '<p style="margin:0.25rem 0 0;font-size:0.86rem;color:var(--text-secondary);">Kết quả được trích xuất trực tiếp từ chủ đề tư tưởng và thuộc tính tính cách nhân vật của tác phẩm để phục vụ lập dàn ý nhanh.</p>' +
              '</div>';

            modalFooter.innerHTML =
              '<button type="button" class="btn btn-outline" id="vf-ai3-close">Đóng</button>' +
              '<button type="button" class="btn btn-primary" id="vf-ai3-accept">Chấp nhận lưu ghi chú</button>';

            document.getElementById('vf-ai3-close').addEventListener('click', closeAiModal);
            document.getElementById('vf-ai3-accept').addEventListener('click', function () {
              try {
                global.localStorage.setItem('vanflow_ai_notes_' + work.id, summaryText);
              } catch (_) { }
              loadSavedNote(work.id);
              closeAiModal();
              notify('Đã lưu ghi chú tóm tắt AI-3 cho tác phẩm.', 'success');
            });
          }, 700);
        });
      });
    }

    populateWorkSelect('');
    renderWork(activeWorkId);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWorkMapPage);
  } else {
    initWorkMapPage();
  }
})(window);