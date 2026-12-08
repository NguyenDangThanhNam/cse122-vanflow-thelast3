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
    let activeFilters = { character: true, event: true, detail: true, theme: true };
    let activeMode = 'all'; // 'all' | 'character' | 'argument'
    let vb = { x: 0, y: 0, w: 1020, h: 460 };
    let isPanning = false;
    let panStart = { x: 0, y: 0 };

    const modeSelect = document.getElementById('vf-svg-mode-select');
    const stepPrevBtn = document.getElementById('vf-step-prev-btn');
    const stepNextBtn = document.getElementById('vf-step-next-btn');
    const zoomInBtn = document.getElementById('vf-zoom-in-btn');
    const zoomOutBtn = document.getElementById('vf-zoom-out-btn');

    function applyViewBox() {
      svgEl.setAttribute('viewBox', vb.x.toFixed(1) + ' ' + vb.y.toFixed(1) + ' ' + vb.w.toFixed(1) + ' ' + vb.h.toFixed(1));
    }

    function centerViewOnNode(node) {
      if (!node) return;
      vb.x = node.x - vb.w / 2;
      vb.y = node.y - vb.h / 2;
      applyViewBox();
    }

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

    function getFilteredNodes(workId) {
      return allNodes.filter(function (n) {
        if (n.workId !== workId) return false;
        if (!activeFilters[n.type]) return false;
        if (activeMode !== 'all' && n.mode && n.mode !== 'both' && n.mode !== activeMode) return false;
        return true;
      }).sort(function (a, b) { return (a.stepOrder || 0) - (b.stepOrder || 0); });
    }

    function getNodeStyle(type) {
      if (type === 'character') return { color: '#C2410C', tint: 'rgba(194, 65, 12, 0.18)', label: 'Nhân vật chính' };
      if (type === 'event') return { color: '#10B981', tint: 'rgba(16, 185, 129, 0.18)', label: 'Biến cố' };
      if (type === 'detail') return { color: '#D97706', tint: 'rgba(217, 119, 6, 0.18)', label: 'Chi tiết nghệ thuật' };
      return { color: '#6366F1', tint: 'rgba(99, 102, 241, 0.18)', label: 'Chủ đề' };
    }

    function renderSvgMap(workId) {
      const nodes = getFilteredNodes(workId);
      const nodeById = {};
      nodes.forEach(function (n) { nodeById[n.id] = n; });

      // Timeline stage guide lanes
      const stages = [
        { name: 'Khởi nguồn', x: 130 },
        { name: 'Diễn biến', x: 380 },
        { name: 'Cao trào', x: 640 },
        { name: 'Kết cục', x: 890 }
      ];
      let lanesHtml = stages.map(function (st) {
        return (
          '<line x1="' + st.x + '" y1="45" x2="' + st.x + '" y2="430" stroke="var(--border-subtle)" stroke-dasharray="4 4" />' +
          '<rect x="' + (st.x - 56) + '" y="14" width="112" height="24" rx="12" fill="var(--bg-surface)" stroke="var(--border-subtle)" />' +
          '<text x="' + st.x + '" y="30" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="700">' + escapeHtml(st.name) + '</text>'
        );
      }).join('');

      let edgesHtml = '';
      nodes.forEach(function (src) {
        (src.connections || []).forEach(function (conn) {
          const dst = nodeById[conn.targetId];
          if (!dst) return;

          const c1x = src.x + (dst.x - src.x) * 0.45;
          const c1y = src.y;
          const c2x = dst.x - (dst.x - src.x) * 0.45;
          const c2y = dst.y;
          const pathD = 'M ' + src.x + ' ' + src.y + ' C ' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ', ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ', ' + dst.x + ' ' + dst.y;

          const labelX = (src.x + dst.x) / 2;
          const labelY = (src.y + dst.y) / 2 - 10;
          const labelText = String(conn.relationLabel || '');
          const pillW = Math.max(76, Math.min(180, labelText.length * 6.5 + 16));

          edgesHtml +=
            '<g class="vf-svg-edge" data-edge-src="' + escapeHtml(src.id) + '" data-edge-dst="' + escapeHtml(dst.id) + '">' +
            '<path d="' + pathD + '" fill="none" stroke="var(--border-strong)" stroke-width="2.2" marker-end="url(#vf-arrow)" />' +
            (labelText
              ? '<rect class="vf-edge-pill" x="' + (labelX - pillW / 2).toFixed(1) + '" y="' + (labelY - 11).toFixed(1) + '" width="' + pillW.toFixed(1) + '" height="20" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />' +
                '<text class="vf-edge-label" x="' + labelX.toFixed(1) + '" y="' + (labelY + 3).toFixed(1) + '" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5" font-weight="600">' + escapeHtml(labelText) + '</text>'
              : '') +
            '</g>';
        });
      });

      let nodesHtml = '';
      nodes.forEach(function (n) {
        const st = getNodeStyle(n.type);
        let shapeHtml = '';
        if (n.type === 'character') {
          // Double-border circle for main character (warm terracotta)
          shapeHtml =
            '<circle class="vf-node-outer" cx="' + n.x + '" cy="' + n.y + '" r="41" fill="var(--bg-surface)" stroke="' + st.color + '" stroke-width="2.5" />' +
            '<circle cx="' + n.x + '" cy="' + n.y + '" r="41" fill="' + st.tint + '" />' +
            '<circle class="vf-node-ring" cx="' + n.x + '" cy="' + n.y + '" r="33" fill="var(--bg-surface)" stroke="' + st.color + '" stroke-width="1.6" />' +
            '<circle cx="' + n.x + '" cy="' + n.y + '" r="33" fill="' + st.tint + '" />' +
            '<circle cx="' + n.x + '" cy="' + n.y + '" r="9" fill="' + st.color + '" />';
        } else if (n.type === 'event') {
          // Diamond for event (emerald teal)
          const r = 36;
          const pts = n.x + ',' + (n.y - r) + ' ' + (n.x + r) + ',' + n.y + ' ' + n.x + ',' + (n.y + r) + ' ' + (n.x - r) + ',' + n.y;
          shapeHtml =
            '<polygon points="' + pts + '" fill="var(--bg-surface)" />' +
            '<polygon class="vf-node-ring" points="' + pts + '" fill="' + st.tint + '" stroke="' + st.color + '" stroke-width="2.5" />' +
            '<circle cx="' + n.x + '" cy="' + n.y + '" r="7" fill="' + st.color + '" />';
        } else if (n.type === 'detail') {
          // Rounded pill for artistic detail (amber gold)
          shapeHtml =
            '<rect x="' + (n.x - 42) + '" y="' + (n.y - 24) + '" width="84" height="48" rx="24" fill="var(--bg-surface)" />' +
            '<rect class="vf-node-ring" x="' + (n.x - 42) + '" y="' + (n.y - 24) + '" width="84" height="48" rx="24" fill="' + st.tint + '" stroke="' + st.color + '" stroke-width="2.2" />' +
            '<circle cx="' + n.x + '" cy="' + n.y + '" r="6" fill="' + st.color + '" />';
        } else {
          // Large rounded rect for theme (deep indigo)
          shapeHtml =
            '<rect x="' + (n.x - 44) + '" y="' + (n.y - 30) + '" width="88" height="60" rx="12" fill="var(--bg-surface)" />' +
            '<rect class="vf-node-ring" x="' + (n.x - 44) + '" y="' + (n.y - 30) + '" width="88" height="60" rx="12" fill="' + st.tint + '" stroke="' + st.color + '" stroke-width="2.5" />' +
            '<circle cx="' + n.x + '" cy="' + n.y + '" r="8" fill="' + st.color + '" />';
        }

        nodesHtml +=
          '<g class="vf-svg-node" data-svg-node="' + escapeHtml(n.id) + '" filter="url(#vf-node-shadow)" style="cursor:pointer;">' +
          shapeHtml +
          '<text x="' + n.x + '" y="' + (n.y + 58) + '" text-anchor="middle" fill="var(--text-primary)" font-size="12.5" font-weight="700">' + escapeHtml(n.label) + '</text>' +
          '</g>';
      });

      svgEl.innerHTML =
        '<defs>' +
        '<pattern id="vf-dot-grid" width="24" height="24" patternUnits="userSpaceOnUse">' +
        '<circle cx="12" cy="12" r="1.35" fill="var(--border-strong)" opacity="0.5" />' +
        '</pattern>' +
        '<filter id="vf-node-shadow" x="-20%" y="-20%" width="140%" height="140%">' +
        '<feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#000000" flood-opacity="0.18" />' +
        '</filter>' +
        '<marker id="vf-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
        '<path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border-strong)" />' +
        '</marker>' +
        '<marker id="vf-arrow-active" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
        '<path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-primary)" />' +
        '</marker>' +
        '</defs>' +
        '<rect x="-600" y="-400" width="2400" height="1400" fill="var(--bg-surface-alt)" />' +
        '<rect x="-600" y="-400" width="2400" height="1400" fill="url(#vf-dot-grid)" />' +
        lanesHtml +
        edgesHtml +
        nodesHtml;

      applyViewBox();

      svgEl.querySelectorAll('[data-svg-node]').forEach(function (g) {
        const id = g.getAttribute('data-svg-node');
        g.addEventListener('mouseenter', function () {
          const nd = nodeById[id];
          if (tooltipEl && nd) {
            tooltipEl.textContent = (nd.stage ? nd.stage + ': ' : '') + nd.label;
            tooltipEl.className = 'badge badge-info';
          }
        });
        g.addEventListener('click', function () {
          highlightSync(id, true, false);
        });
      });

      if (selectedNodeId && nodeById[selectedNodeId]) {
        applySvgHighlight(selectedNodeId);
      }
    }

    function applySvgHighlight(nodeId) {
      const nodes = getFilteredNodes(activeWorkId);
      const connectedIds = new Set([nodeId]);
      nodes.forEach(function (n) {
        (n.connections || []).forEach(function (c) {
          if (n.id === nodeId) connectedIds.add(c.targetId);
          if (c.targetId === nodeId) connectedIds.add(n.id);
        });
      });

      svgEl.querySelectorAll('.vf-svg-node').forEach(function (g) {
        const id = g.getAttribute('data-svg-node');
        const isSelected = id === nodeId;
        const isChain = connectedIds.has(id);
        g.style.opacity = isChain ? '1' : '0.24';
        const ring = g.querySelector('.vf-node-ring');
        if (ring) {
          ring.setAttribute('stroke-width', isSelected ? '4' : '2');
        }
      });

      svgEl.querySelectorAll('.vf-svg-edge').forEach(function (eg) {
        const src = eg.getAttribute('data-edge-src');
        const dst = eg.getAttribute('data-edge-dst');
        const isChain = src === nodeId || dst === nodeId;
        eg.classList.toggle('is-active', isChain);
        eg.style.opacity = isChain ? '1' : '0.18';
        const path = eg.querySelector('path');
        if (path) {
          path.setAttribute('stroke', isChain ? 'var(--accent-primary)' : 'var(--border-strong)');
          path.setAttribute('stroke-width', isChain ? '3.2' : '2');
          path.setAttribute('marker-end', isChain ? 'url(#vf-arrow-active)' : 'url(#vf-arrow)');
        }
        const pill = eg.querySelector('.vf-edge-pill');
        if (pill) {
          pill.setAttribute('stroke', isChain ? 'var(--accent-primary)' : 'var(--border-subtle)');
        }
        const label = eg.querySelector('.vf-edge-label');
        if (label) {
          label.setAttribute('fill', isChain ? 'var(--text-primary)' : 'var(--text-secondary)');
        }
      });
    }

    function highlightSync(nodeId, scrollText, centerSvg) {
      selectedNodeId = nodeId;
      const nodes = allNodes.filter(function (n) { return n.workId === activeWorkId; });
      const node = nodes.find(function (n) { return n.id === nodeId; });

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
      if (centerSvg && node) {
        centerViewOnNode(node);
      }

      if (node && detailEl) {
        const st = getNodeStyle(node.type);
        if (tooltipEl) {
          tooltipEl.textContent = (node.stage ? node.stage + ': ' : '') + node.label;
          tooltipEl.className = 'badge badge-info';
        }
        detailEl.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.35rem;">' +
          '<strong>' + escapeHtml(node.label) + '</strong>' +
          '<div style="display:flex;gap:0.35rem;">' +
          (node.stage ? '<span class="badge badge-submitted">' + escapeHtml(node.stage) + '</span>' : '') +
          '<span class="badge badge-info">' + escapeHtml(st.label) + '</span>' +
          '</div>' +
          '</div>' +
          '<p style="margin-bottom:0.5rem;font-size:0.9rem;color:var(--text-secondary);">' + escapeHtml(node.detail) + '</p>' +
          '<blockquote style="margin:0;padding:0.5rem 0.75rem;border-left:3px solid var(--accent-primary);background:var(--bg-surface);font-family:var(--font-serif);font-size:0.9rem;">“' +
          escapeHtml(node.quoteRef || '') + '”</blockquote>';
      }
    }

    function renderWork(workId) {
      activeWorkId = workId;
      selectedNodeId = null;
      vb = { x: 0, y: 0, w: 1020, h: 460 };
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
          if (nid) highlightSync(nid, false, true);
        });
      });

      const firstNode = getFilteredNodes(work.id)[0];
      if (firstNode) {
        highlightSync(firstNode.id, false, false);
      } else if (detailEl) {
        detailEl.innerHTML = '<p class="page-desc">Tác phẩm chưa có dữ liệu node bản đồ.</p>';
      }
    }

    if (modeSelect) {
      modeSelect.addEventListener('change', function () {
        activeMode = modeSelect.value || 'all';
        renderSvgMap(activeWorkId);
      });
    }

    function stepNode(delta) {
      const nodes = getFilteredNodes(activeWorkId);
      if (!nodes.length) return;
      const idx = nodes.findIndex(function (n) { return n.id === selectedNodeId; });
      const nextIdx = idx === -1 ? 0 : (idx + delta + nodes.length) % nodes.length;
      highlightSync(nodes[nextIdx].id, true, true);
    }

    if (stepPrevBtn) stepPrevBtn.addEventListener('click', function () { stepNode(-1); });
    if (stepNextBtn) stepNextBtn.addEventListener('click', function () { stepNode(1); });

    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', function () {
        const nw = Math.max(480, vb.w * 0.85);
        const nh = Math.max(220, vb.h * 0.85);
        vb.x += (vb.w - nw) / 2;
        vb.y += (vb.h - nh) / 2;
        vb.w = nw; vb.h = nh;
        applyViewBox();
      });
    }
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', function () {
        const nw = Math.min(1400, vb.w * 1.18);
        const nh = Math.min(640, vb.h * 1.18);
        vb.x -= (nw - vb.w) / 2;
        vb.y -= (nh - vb.h) / 2;
        vb.w = nw; vb.h = nh;
        applyViewBox();
      });
    }

    svgEl.addEventListener('mousedown', function (e) {
      if (e.target.closest && e.target.closest('[data-svg-node]')) return;
      isPanning = true;
      panStart = { x: e.clientX, y: e.clientY };
      svgEl.style.cursor = 'grabbing';
    });
    global.addEventListener('mousemove', function (e) {
      if (!isPanning) return;
      const rect = svgEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dx = (e.clientX - panStart.x) * (vb.w / rect.width);
      const dy = (e.clientY - panStart.y) * (vb.h / rect.height);
      vb.x -= dx;
      vb.y -= dy;
      panStart = { x: e.clientX, y: e.clientY };
      applyViewBox();
    });
    global.addEventListener('mouseup', function () {
      if (isPanning) {
        isPanning = false;
        svgEl.style.cursor = 'grab';
      }
    });

    // Filters & Reset
    document.querySelectorAll('[data-node-filter]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        activeFilters[cb.value] = cb.checked;
        renderSvgMap(activeWorkId);
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        activeFilters = { character: true, event: true, detail: true, theme: true };
        activeMode = 'all';
        if (modeSelect) modeSelect.value = 'all';
        vb = { x: 0, y: 0, w: 1020, h: 460 };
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