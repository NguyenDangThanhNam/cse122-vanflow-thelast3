/**
 * VănFlow Stage 4 Module: Interactive Work Map & AI-3 Summary (js/modules/work-map.js)
 * Requires role: ['student', 'teacher', 'admin']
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

  function getCurrentUserId() {
    const user = global.VanFlowAuth && typeof global.VanFlowAuth.getCurrentUser === 'function'
      ? global.VanFlowAuth.getCurrentUser()
      : null;
    return (user && user.id) ? user.id : 'guest';
  }

  function applyReadingFontSize(excerptEl) {
    if (!excerptEl) return;
    try {
      const raw = global.localStorage.getItem('vanflow_user_settings_' + getCurrentUserId());
      if (!raw) return;
      const settings = JSON.parse(raw);
      const map = { small: '0.95rem', medium: '1.125rem', large: '1.3rem' };
      if (settings.fontSize && map[settings.fontSize]) {
        excerptEl.style.fontSize = map[settings.fontSize];
      }
    } catch (_) { }
  }

  async function mergeInteractiveLabFromSeed(worksList) {
    if (!Array.isArray(worksList) || !worksList.length) return worksList;
    try {
      const resolvedDbUrl = (global.VanFlowAuth && typeof global.VanFlowAuth.resolvePath === 'function')
        ? global.VanFlowAuth.resolvePath('db.json')
        : '../db.json';
      let resp = await global.fetch(resolvedDbUrl);
      if (!resp.ok) resp = await global.fetch('../db.json');
      if (!resp.ok) resp = await global.fetch('./db.json');
      if (!resp.ok) return worksList;
      const seed = await resp.json();
      if (!seed || !Array.isArray(seed.works)) return worksList;

      const seedMap = {};
      seed.works.forEach(function (sw) {
        if (sw && sw.id) seedMap[sw.id] = sw;
      });

      let mergedAny = false;
      worksList.forEach(function (w) {
        const sw = w && seedMap[w.id];
        if (!sw) return;
        if (sw.interactiveLab && (!w.interactiveLab || !Array.isArray(w.interactiveLab.scenes) || (Array.isArray(sw.interactiveLab.scenes) && sw.interactiveLab.scenes.length > w.interactiveLab.scenes.length))) {
          w.interactiveLab = sw.interactiveLab;
          mergedAny = true;
        }
        if (sw.content && sw.content.length > String(w.content || '').length) {
          w.content = sw.content;
          mergedAny = true;
        }
      });

      if (mergedAny) {
        const storageKey = (global.VanFlowAPI && global.VanFlowAPI.STORAGE_KEY) || 'vanflow_db_v1';
        const rawDb = global.localStorage.getItem(storageKey);
        if (rawDb) {
          const parsed = JSON.parse(rawDb);
          if (parsed && Array.isArray(parsed.works)) {
            parsed.works.forEach(function (lw) {
              const sw = lw && seedMap[lw.id];
              if (!sw) return;
              if (sw.interactiveLab && (!lw.interactiveLab || !Array.isArray(lw.interactiveLab.scenes) || (Array.isArray(sw.interactiveLab.scenes) && sw.interactiveLab.scenes.length > lw.interactiveLab.scenes.length))) {
                lw.interactiveLab = sw.interactiveLab;
              }
              if (sw.content && sw.content.length > String(lw.content || '').length) lw.content = sw.content;
            });
            global.localStorage.setItem(storageKey, JSON.stringify(parsed));
          }
        }
      }
    } catch (_) { }
    return worksList;
  }

  async function initWorkMapPage() {
    if (!global.VanFlowAuth.requireRole(['student', 'teacher', 'admin'])) return;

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

    const sharedSvgMountCheck = document.getElementById('vf-student-svg-mount');
    if (!workSelect || !excerptEl || (!svgEl && !sharedSvgMountCheck)) return;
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
      works = await mergeInteractiveLabFromSeed(res[0] || []);
      if (global.VanFlowUI && typeof global.VanFlowUI.mergeApprovedScenesIntoWork === 'function') {
        works.forEach(function (w) { global.VanFlowUI.mergeApprovedScenesIntoWork(w); });
      }
      allNodes = res[1] || [];
      allChars = res[2] || [];
    } catch (err) {
      excerptEl.innerHTML =
        '<div class="state-panel state-error"><p>' + escapeHtml(err.message) + '</p>' +
        '<button type="button" class="btn btn-primary btn-sm" id="vf-wm-retry-btn">Thử tải lại</button></div>';
      const retryBtn = document.getElementById('vf-wm-retry-btn');
      if (retryBtn) retryBtn.addEventListener('click', initWorkMapPage);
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
      if (!svgEl) return;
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
        const note = global.localStorage.getItem('vanflow_ai_notes_' + getCurrentUserId() + '_' + workId);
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
      if (!svgEl) return;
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

      const floatingTooltip = document.getElementById('vf-svg-floating-tooltip');
      const stageWrap = document.getElementById('vf-svg-stage-wrap');

      function positionFloatingTooltip(ev) {
        if (!floatingTooltip || !stageWrap || !ev) return;
        const rect = stageWrap.getBoundingClientRect();
        const ttW = floatingTooltip.offsetWidth || 240;
        const ttH = floatingTooltip.offsetHeight || 96;
        let x = (ev.clientX - rect.left) + 14;
        let y = (ev.clientY - rect.top) + 14;
        if (x + ttW > rect.width - 8) x = Math.max(8, (ev.clientX - rect.left) - ttW - 14);
        if (y + ttH > rect.height - 8) y = Math.max(8, (ev.clientY - rect.top) - ttH - 14);
        floatingTooltip.style.left = x.toFixed(0) + 'px';
        floatingTooltip.style.top = y.toFixed(0) + 'px';
      }

      function showNodeTooltip(ev, nd) {
        if (!nd) return;
        const stInfo = getNodeStyle(nd.type);
        if (tooltipEl) {
          tooltipEl.textContent = (nd.stage ? nd.stage + ': ' : '') + nd.label;
          tooltipEl.className = 'badge badge-info';
        }
        if (floatingTooltip) {
          const shortDesc = String(nd.detail || '').length > 130 ? String(nd.detail).slice(0, 127) + '...' : String(nd.detail || '');
          const shortQuote = nd.quoteRef ? ('“' + String(nd.quoteRef).slice(0, 90) + (String(nd.quoteRef).length > 90 ? '...' : '') + '”') : '';
          floatingTooltip.innerHTML =
            '<div class="vf-svg-tt-title">' + escapeHtml(nd.label) + '</div>' +
            '<div class="vf-svg-tt-meta">' +
              '<span class="badge badge-info">' + escapeHtml(stInfo.label) + '</span>' +
              (nd.stage ? '<span class="badge badge-empty">' + escapeHtml(nd.stage) + '</span>' : '') +
            '</div>' +
            (shortDesc ? '<p class="vf-svg-tt-desc">' + escapeHtml(shortDesc) + '</p>' : '') +
            (shortQuote ? '<div class="vf-svg-tt-quote">' + escapeHtml(shortQuote) + '</div>' : '');
          floatingTooltip.hidden = false;
          positionFloatingTooltip(ev);
        }
      }

      function showEdgeTooltip(ev, srcNd, dstNd, relLabel) {
        if (!floatingTooltip || !srcNd || !dstNd) return;
        floatingTooltip.innerHTML =
          '<div class="vf-svg-tt-title">' + escapeHtml(srcNd.label) + ' &rarr; ' + escapeHtml(dstNd.label) + '</div>' +
          '<div class="vf-svg-tt-meta"><span class="badge badge-info">Quan hệ liên kết</span></div>' +
          '<p class="vf-svg-tt-desc">' + escapeHtml(relLabel || 'Liên kết diễn biến trong tác phẩm') + '</p>';
        floatingTooltip.hidden = false;
        positionFloatingTooltip(ev);
      }

      function hideFloatingTooltip() {
        if (floatingTooltip) floatingTooltip.hidden = true;
      }

      svgEl.querySelectorAll('.vf-svg-node').forEach(function (g) {
        const id = g.getAttribute('data-svg-node');
        g.addEventListener('mouseenter', function (ev) {
          showNodeTooltip(ev, nodeById[id]);
        });
        g.addEventListener('mousemove', positionFloatingTooltip);
        g.addEventListener('mouseleave', hideFloatingTooltip);
        g.addEventListener('click', function () {
          hideFloatingTooltip();
          highlightSync(id, true, false);
        });
      });

      svgEl.querySelectorAll('.vf-svg-edge').forEach(function (eg) {
        const srcId = eg.getAttribute('data-edge-src');
        const dstId = eg.getAttribute('data-edge-dst');
        const labelNode = eg.querySelector('.vf-edge-label');
        const relText = labelNode ? labelNode.textContent : '';
        eg.addEventListener('mouseenter', function (ev) {
          showEdgeTooltip(ev, nodeById[srcId], nodeById[dstId], relText);
        });
        eg.addEventListener('mousemove', positionFloatingTooltip);
        eg.addEventListener('mouseleave', hideFloatingTooltip);
        eg.addEventListener('click', function () {
          if (srcId) highlightSync(srcId, true, false);
        });
      });

      if (selectedNodeId && nodeById[selectedNodeId]) {
        applySvgHighlight(selectedNodeId);
      }
    }

    function applySvgHighlight(nodeId) {
      if (!svgEl) return;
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

    const labMount = document.getElementById('vf-lab-mount');
    const legacyPanel = document.getElementById('vf-legacy-map-panel');
    const progReadInteractPctEl = document.getElementById('vf-prog-read-interact-pct');
    const progReadInteractBarEl = document.getElementById('vf-prog-read-interact-bar');
    const progTimeClockEl = document.getElementById('vf-prog-time-clock');
    const progTimePctEl = document.getElementById('vf-prog-time-pct');
    const progTimeBarEl = document.getElementById('vf-prog-time-bar');
    const dualStatusEl = document.getElementById('vf-dual-progress-status');
    let isWindowFocused = typeof document.hasFocus === 'function' ? document.hasFocus() : true;
    let lastActivityAt = Date.now();
    let readTimerHandle = null;

    function markUserActivity() {
      lastActivityAt = Date.now();
    }

    ['scroll', 'mousemove', 'mousedown', 'keydown', 'touchstart'].forEach(function (evtName) {
      document.addEventListener(evtName, markUserActivity, { passive: true });
    });

    function formatMMSS(sec) {
      const s = Math.max(0, Math.floor(sec));
      const mm = String(Math.floor(s / 60)).padStart(2, '0');
      const ss = String(s % 60).padStart(2, '0');
      return mm + ':' + ss;
    }

    function getReadSeconds(workId) {
      try {
        return Math.max(0, Number(global.localStorage.getItem('vanflow_read_seconds_' + getCurrentUserId() + '_' + workId) || 0));
      } catch (_) {
        return 0;
      }
    }

    function setReadSeconds(workId, sec) {
      try {
        global.localStorage.setItem('vanflow_read_seconds_' + getCurrentUserId() + '_' + workId, String(Math.max(0, Math.floor(sec))));
      } catch (_) { }
    }

    function getScrollPercent(workId) {
      try {
        return Math.max(0, Math.min(100, Number(global.localStorage.getItem('vanflow_scroll_pct_' + getCurrentUserId() + '_' + workId) || 0)));
      } catch (_) {
        return 0;
      }
    }

    function setScrollPercent(workId, pct) {
      try {
        const prev = getScrollPercent(workId);
        const next = Math.max(prev, Math.min(100, Math.round(pct)));
        global.localStorage.setItem('vanflow_scroll_pct_' + getCurrentUserId() + '_' + workId, String(next));
      } catch (_) { }
    }

    function recordLabAction(actionKey) {
      if (!activeWorkId) return;
      const key = 'vanflow_lab_actions_' + getCurrentUserId() + '_' + activeWorkId;
      try {
        const raw = global.localStorage.getItem(key);
        const obj = raw ? JSON.parse(raw) : {};
        if (!obj[actionKey]) {
          obj[actionKey] = true;
          global.localStorage.setItem(key, JSON.stringify(obj));
        }
      } catch (_) { }
      refreshWorkProgressBadge();
    }

    function refreshWorkProgressBadge() {
      if (!activeWorkId) return;
      const scrollRatio = getScrollPercent(activeWorkId) / 100;
      const currentWork = works.find(function (w) { return w.id === activeWorkId; }) || { id: activeWorkId };
      const labProg = (global.VanFlowUI && typeof global.VanFlowUI.getWorkLabProgress === 'function')
        ? global.VanFlowUI.getWorkLabProgress(getCurrentUserId(), currentWork)
        : { completedActions: 0, totalActions: 0, interactionRatio: 0 };

      const bar1Pct = Math.min(100, Math.round(scrollRatio * 50 + labProg.interactionRatio * 50));

      const totalBadgeEl = document.getElementById('vf-lab-total-badge');
      if (totalBadgeEl) {
        totalBadgeEl.textContent = 'Tổng thao tác bài này: ' + labProg.completedActions + ' / ' + labProg.totalActions + ' mục';
        totalBadgeEl.className = 'badge ' + (labProg.totalActions > 0 && labProg.completedActions >= labProg.totalActions ? 'badge-graded' : 'badge-info');
      }

      const readSeconds = getReadSeconds(activeWorkId);
      const bar2Pct = Math.min(100, Math.round((readSeconds / 120) * 100));

      if (progReadInteractPctEl) progReadInteractPctEl.textContent = bar1Pct + '%';
      if (progReadInteractBarEl) progReadInteractBarEl.style.width = bar1Pct + '%';
      if (progTimeClockEl) progTimeClockEl.textContent = formatMMSS(Math.min(120, readSeconds)) + ' / 02:00';
      if (progTimePctEl) progTimePctEl.textContent = bar2Pct + '%';
      if (progTimeBarEl) progTimeBarEl.style.width = bar2Pct + '%';

      if (dualStatusEl) {
        if (bar1Pct >= 100 && readSeconds >= 120) {
          dualStatusEl.textContent = 'Đã hoàn thành 100% đọc & tương tác tác phẩm này ✓';
          dualStatusEl.style.color = 'var(--status-success)';
        } else if (bar1Pct >= 100 && readSeconds < 120) {
          dualStatusEl.textContent = 'Đã cuộn & thao tác xong, nhưng còn thiếu khoảng ' + (120 - readSeconds) + ' giây đọc. Thời gian chỉ tính khi trang đang mở và có thao tác trong 45 giây gần nhất.';
          dualStatusEl.style.color = 'var(--status-warning)';
        } else if (readSeconds >= 120 && bar1Pct < 100) {
          dualStatusEl.textContent = 'Đã đủ 2 phút đọc, hãy cuộn hết đoạn trích và hoàn thành Phòng thí nghiệm để đạt 100%.';
          dualStatusEl.style.color = 'var(--accent-secondary)';
        } else {
          dualStatusEl.textContent = 'Hãy cuộn đọc hết đoạn trích, thao tác Phòng thí nghiệm và duy trì tương tác đủ 2 phút (tạm dừng nếu đứng yên quá 45 giây).';
          dualStatusEl.style.color = 'var(--text-secondary)';
        }
      }
    }

    function updateScrollProgress() {
      if (!excerptEl || !activeWorkId) return;
      const maxScroll = excerptEl.scrollHeight - excerptEl.clientHeight;
      if (maxScroll <= 5) {
        setScrollPercent(activeWorkId, 100);
      } else {
        const currentRatio = Math.min(1, Math.max(0, excerptEl.scrollTop / Math.max(1, maxScroll - 4)));
        setScrollPercent(activeWorkId, Math.round(currentRatio * 100));
      }
      refreshWorkProgressBadge();
    }

    if (excerptEl) {
      excerptEl.addEventListener('scroll', function () {
        markUserActivity();
        updateScrollProgress();
      }, { passive: true });
    }

    function startReadingTimer(workId) {
      if (readTimerHandle) {
        global.clearInterval(readTimerHandle);
        readTimerHandle = null;
      }
      lastActivityAt = Date.now();
      refreshWorkProgressBadge();

      readTimerHandle = global.setInterval(function () {
        const isActive = (Date.now() - lastActivityAt) <= 45000;
        if (document.visibilityState !== 'visible' || !isWindowFocused || !isActive) return;
        const prev = getReadSeconds(workId);
        const next = prev + 1;
        setReadSeconds(workId, next);
        refreshWorkProgressBadge();
        if (prev < 120 && next >= 120) {
          notify('Đã đủ 2 phút đọc! Đã mở khóa điểm Đọc & Phòng thí nghiệm.', 'success');
        }
      }, 1000);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') {
        isWindowFocused = typeof document.hasFocus === 'function' ? document.hasFocus() : true;
        markUserActivity();
      }
    });
    global.addEventListener('focus', function () { isWindowFocused = true; markUserActivity(); });
    global.addEventListener('blur', function () { isWindowFocused = false; });

    let labState = {
      scenes: [],
      activeIndex: 0,
      activePov: 'all',
      isSwapped: false,
      xrayAll: false,
      unlockedCharIds: {},
      motifStartSelected: false,
      motifConnected: false
    };

    function updateXrayDecodedPanel() {
      const scene = labState.scenes[labState.activeIndex];
      const counterEl = document.getElementById('vf-lab-xray-counter');
      if (!scene) return;
      const chars = scene.characters || [];
      let unlockedCount = 0;

      chars.forEach(function (c) {
        const isOpen = labState.xrayAll || Boolean(labState.unlockedCharIds[c.id]);
        if (isOpen) unlockedCount++;
        const col = document.querySelector('.vf-xray-col[data-xray-col="' + c.id + '"]');
        if (col) {
          const decodedCard = col.querySelector('.vf-lab-decoded-card');
          if (decodedCard) decodedCard.hidden = !isOpen;
        }
      });

      if (counterEl) {
        counterEl.textContent = 'Đã giải mã: ' + unlockedCount + '/' + chars.length + ' lớp tâm lý';
        counterEl.classList.toggle('is-complete', chars.length > 0 && unlockedCount === chars.length);
      }
    }

    function buildLabSkeletonHtml() {
      return (
        '<section id="vf-lab-root" class="vf-lab-wrapper" aria-label="Phòng thí nghiệm tương tác trực quan">' +
        '  <div class="vf-lab-topbar">' +
        '    <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">' +
        '      <div id="vf-lab-scene-tabs" class="vf-lab-tabs" role="tablist"></div>' +
        '      <span id="vf-lab-total-badge" class="badge badge-info">Tổng thao tác bài này: 0 / 0 mục</span>' +
        '    </div>' +
        '    <div id="vf-lab-pov-bar" class="vf-lab-pov-group" role="group" aria-label="Đổi vai góc nhìn"></div>' +
        '  </div>' +
        '  <p class="vf-lab-hint">Chọn từng cảnh (hoặc bấm cụm chữ tô sáng bên trái) và thử đổi vai góc nhìn từng nhân vật.</p>' +
        '  <div id="vf-lab-stage" class="vf-lab-stage" data-atmosphere="warm" data-swapped="false">' +
        '    <div class="vf-lab-stage-head">' +
        '      <span id="vf-lab-scene-title" class="vf-lab-scene-title"></span>' +
        '      <div class="vf-lab-stage-actions">' +
        '        <span id="vf-lab-xray-counter" class="vf-lab-xray-counter">Đã giải mã: 0/0 lớp tâm lý</span>' +
        '        <button type="button" id="vf-lab-xray-toggle-all" class="vf-lab-btn-ghost" aria-pressed="false">Soi tất cả tâm lý</button>' +
        '      </div>' +
        '    </div>' +
        '    <p class="vf-lab-hint">Kéo biểu tượng kính lúp đè lên thẻ nhân vật để soi thấu nội tâm (hoặc bấm \'Soi tất cả tâm lý\').</p>' +
        '    <div id="vf-lab-char-grid" class="vf-lab-char-grid"></div>' +
        '    <div id="vf-lab-xray-lens" class="vf-lab-xray-lens" role="button" tabindex="0" title="Kính soi tâm lý" aria-label="Kéo kính lúp soi tâm lý qua nhân vật">' +
        '      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="pointer-events: none;"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>' +
        '    </div>' +
        '  </div>' +
        '  <div id="vf-lab-swap-panel" class="vf-lab-panel">' +
        '    <p class="vf-lab-hint">Gạt công tắc sang phải để thử thay đổi chi tiết gốc và quan sát sự biến đổi không khí tác phẩm.</p>' +
        '    <label class="vf-lab-switch-row" for="vf-lab-swap-input">' +
        '      <span id="vf-lab-swap-orig-label" class="vf-lab-swap-label"></span>' +
        '      <input type="checkbox" id="vf-lab-swap-input" role="switch" class="vf-lab-switch-input" />' +
        '      <span id="vf-lab-swap-alt-label" class="vf-lab-swap-label"></span>' +
        '    </label>' +
        '    <div id="vf-lab-swap-result" class="vf-lab-result-box"></div>' +
        '  </div>' +
        '  <div id="vf-lab-motif-panel" class="vf-lab-panel">' +
        '    <div class="vf-lab-motif-title">Nối 2 đầu chi tiết để thấy sự biến đổi</div>' +
        '    <p class="vf-lab-hint">Bấm lần lượt vào 2 ô (hoặc kéo thả nối từ trái sang phải) để mở khóa quy luật biến đổi.</p>' +
        '    <div id="vf-lab-motif-board" class="vf-lab-motif-board">' +
        '      <button type="button" id="vf-lab-motif-start" class="vf-lab-motif-node" data-node="start"></button>' +
        '      <div class="vf-lab-motif-wire-wrap">' +
        '        <svg id="vf-lab-motif-svg" class="vf-lab-motif-svg" viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true">' +
        '          <path id="vf-lab-motif-path" d="M 4 20 C 40 20, 80 20, 116 20" />' +
        '        </svg>' +
        '        <span id="vf-lab-motif-link-badge" class="vf-lab-motif-link-badge" aria-hidden="true">' + ((global.VanFlowIcons && global.VanFlowIcons.renderIcon) ? global.VanFlowIcons.renderIcon('link') : '') + '</span>' +
        '      </div>' +
        '      <button type="button" id="vf-lab-motif-end" class="vf-lab-motif-node" data-node="end"></button>' +
        '      <svg id="vf-lab-motif-drag-svg" class="vf-lab-motif-drag-svg" aria-hidden="true">' +
        '        <path id="vf-lab-motif-drag-path" d="" />' +
        '      </svg>' +
        '    </div>' +
        '    <div id="vf-lab-motif-insight" class="vf-lab-result-box vf-lab-motif-insight-box" hidden></div>' +
        '  </div>' +
        '</section>'
      );
    }

    function setLabPov(povId) {
      labState.activePov = povId || 'all';
      const scene = labState.scenes[labState.activeIndex];
      const stageEl = document.getElementById('vf-lab-stage');
      const povBar = document.getElementById('vf-lab-pov-bar');
      if (!scene || !stageEl) return;

      if (povBar) {
        povBar.querySelectorAll('[data-pov]').forEach(function (btn) {
          btn.classList.toggle('is-active', btn.getAttribute('data-pov') === labState.activePov);
        });
      }

      const cards = document.querySelectorAll('#vf-lab-char-grid .vf-lab-char-card');
      if (labState.activePov === 'all') {
        cards.forEach(function (card) {
          card.classList.remove('is-pov-focused', 'is-pov-dimmed');
        });
        stageEl.dataset.atmosphere = labState.isSwapped
          ? scene.detailSwap.alteredAtmosphere
          : scene.detailSwap.originalAtmosphere;
        return;
      }

      const targetChar = (scene.characters || []).find(function (c) { return c.id === labState.activePov; });
      cards.forEach(function (card) {
        const isTarget = card.getAttribute('data-char-id') === labState.activePov;
        card.classList.toggle('is-pov-focused', isTarget);
        card.classList.toggle('is-pov-dimmed', !isTarget);
      });
      if (!labState.isSwapped && targetChar && targetChar.povAtmosphere) {
        stageEl.dataset.atmosphere = targetChar.povAtmosphere;
      }
    }

    function initXrayLensDrag(stageEl, lensEl) {
      if (!stageEl || !lensEl) return;
      let dragging = false;
      let offsetX = 0;
      let offsetY = 0;

      function updateXrayHits() {
        const lensRect = lensEl.getBoundingClientRect();
        const cx = lensRect.left + lensRect.width / 2;
        const cy = lensRect.top + lensRect.height / 2;
        let unlockedChanged = false;
        stageEl.querySelectorAll('.vf-lab-char-card').forEach(function (card, cIdx) {
          const cid = card.getAttribute('data-char-id');
          const r = card.getBoundingClientRect();
          const hit = cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
          if (hit && cid && !labState.unlockedCharIds[cid]) {
            labState.unlockedCharIds[cid] = true;
            unlockedChanged = true;
            recordLabAction('scene_' + labState.activeIndex + '_xray_' + cIdx);
          }
          const isUnlocked = Boolean(cid && labState.unlockedCharIds[cid]);
          card.classList.toggle('is-xray-unlocked', isUnlocked);
          card.classList.toggle('is-xray-revealed', labState.xrayAll || isUnlocked || hit);
        });
        if (unlockedChanged) {
          updateXrayDecodedPanel();
        }
      }

      lensEl.onpointerdown = function (e) {
        dragging = true;
        lensEl.classList.add('is-dragging');
        lensEl.setPointerCapture(e.pointerId);
        const stageRect = stageEl.getBoundingClientRect();
        const lensRect = lensEl.getBoundingClientRect();
        const currentLeft = lensRect.left - stageRect.left;
        const currentTop = lensRect.top - stageRect.top;
        lensEl.style.left = currentLeft + 'px';
        lensEl.style.top = currentTop + 'px';
        lensEl.style.bottom = 'auto';
        lensEl.style.transform = 'none';
        offsetX = e.clientX - lensRect.left;
        offsetY = e.clientY - lensRect.top;
      };

      lensEl.onpointermove = function (e) {
        if (!dragging) return;
        const stageRect = stageEl.getBoundingClientRect();
        const lensRect = lensEl.getBoundingClientRect();
        const maxLeft = Math.max(0, stageRect.width - lensRect.width);
        const maxTop = Math.max(0, stageRect.height - lensRect.height);
        const nextLeft = Math.min(maxLeft, Math.max(0, e.clientX - stageRect.left - offsetX));
        const nextTop = Math.min(maxTop, Math.max(0, e.clientY - stageRect.top - offsetY));
        lensEl.style.left = nextLeft + 'px';
        lensEl.style.top = nextTop + 'px';
        updateXrayHits();
      };

      function stopDrag(e) {
        if (!dragging) return;
        dragging = false;
        lensEl.classList.remove('is-dragging');
        try { lensEl.releasePointerCapture(e.pointerId); } catch (_) { }
      }

      lensEl.onpointerup = stopDrag;
      lensEl.onpointercancel = stopDrag;
    }

    function toggleDetailSwap(isChecked) {
      const scene = labState.scenes[labState.activeIndex];
      const stageEl = document.getElementById('vf-lab-stage');
      const resultEl = document.getElementById('vf-lab-swap-result');
      if (!scene || !stageEl || !resultEl) return;

      labState.isSwapped = Boolean(isChecked);
      stageEl.dataset.swapped = String(labState.isSwapped);
      if (labState.isSwapped) {
        recordLabAction('scene_' + labState.activeIndex + '_toggle_0');
        stageEl.dataset.atmosphere = scene.detailSwap.alteredAtmosphere;
        resultEl.textContent = scene.detailSwap.alteredConsequence;
      } else {
        stageEl.dataset.atmosphere = scene.detailSwap.originalAtmosphere;
        resultEl.textContent = scene.detailSwap.originalConsequence;
      }
    }

    function bindMotifConnector(motifData) {
      const boardEl = document.getElementById('vf-lab-motif-board');
      const startBtn = document.getElementById('vf-lab-motif-start');
      const endBtn = document.getElementById('vf-lab-motif-end');
      const pathEl = document.getElementById('vf-lab-motif-path');
      const linkBadge = document.getElementById('vf-lab-motif-link-badge');
      const dragSvg = document.getElementById('vf-lab-motif-drag-svg');
      const dragPath = document.getElementById('vf-lab-motif-drag-path');
      const insightEl = document.getElementById('vf-lab-motif-insight');
      if (!startBtn || !endBtn || !pathEl || !insightEl || !motifData) return;

      function completeConnection() {
        labState.motifConnected = true;
        labState.motifStartSelected = false;
        startBtn.classList.remove('is-selected', 'is-snap-ready');
        endBtn.classList.remove('is-selected', 'is-snap-ready');
        startBtn.classList.add('is-connected');
        endBtn.classList.add('is-connected');
        pathEl.classList.add('is-connected');
        if (linkBadge) linkBadge.classList.add('is-connected');
        if (dragPath) dragPath.setAttribute('d', '');
        insightEl.hidden = false;
        insightEl.innerHTML =
          '<div class="vf-lab-insight-title">Quy luật biến đổi nghệ thuật</div>' +
          '<div>' + escapeHtml(motifData.transformationInsight || '') + '</div>';
        recordLabAction('scene_' + labState.activeIndex + '_motif_0');
      }

      let selectedSide = null;
      function handleNodeClick(side) {
        if (labState.motifConnected) return;
        if (!selectedSide) {
          selectedSide = side;
          labState.motifStartSelected = true;
          startBtn.classList.toggle('is-selected', side === 'start');
          endBtn.classList.toggle('is-selected', side === 'end');
        } else if (selectedSide !== side) {
          selectedSide = null;
          completeConnection();
        } else {
          selectedSide = null;
          labState.motifStartSelected = false;
          startBtn.classList.remove('is-selected');
          endBtn.classList.remove('is-selected');
        }
      }

      startBtn.onclick = function () { handleNodeClick('start'); };
      endBtn.onclick = function () { handleNodeClick('end'); };

      let dragFrom = null;
      let didDragMove = false;

      function isVerticalMotifLayout() {
        return global.innerWidth <= 768;
      }

      function getAnchorCoords(side) {
        if (!boardEl) return { x: 0, y: 0 };
        const bRect = boardEl.getBoundingClientRect();
        const elRect = (side === 'start' ? startBtn : endBtn).getBoundingClientRect();
        if (isVerticalMotifLayout()) {
          return {
            x: (elRect.left + elRect.width / 2) - bRect.left,
            y: (side === 'start' ? elRect.bottom : elRect.top) - bRect.top
          };
        }
        return {
          x: (side === 'start' ? elRect.right : elRect.left) - bRect.left,
          y: (elRect.top + elRect.height / 2) - bRect.top
        };
      }

      function buildCurvePath(origin, target) {
        if (isVerticalMotifLayout()) {
          const c1y = origin.y + (target.y - origin.y) * 0.5;
          const c2y = target.y - (target.y - origin.y) * 0.5;
          return 'M ' + origin.x.toFixed(1) + ' ' + origin.y.toFixed(1) +
            ' C ' + origin.x.toFixed(1) + ' ' + c1y.toFixed(1) +
            ', ' + target.x.toFixed(1) + ' ' + c2y.toFixed(1) +
            ', ' + target.x.toFixed(1) + ' ' + target.y.toFixed(1);
        }
        const c1x = origin.x + (target.x - origin.x) * 0.5;
        const c2x = target.x - (target.x - origin.x) * 0.5;
        return 'M ' + origin.x.toFixed(1) + ' ' + origin.y.toFixed(1) +
          ' C ' + c1x.toFixed(1) + ' ' + origin.y.toFixed(1) +
          ', ' + c2x.toFixed(1) + ' ' + target.y.toFixed(1) +
          ', ' + target.x.toFixed(1) + ' ' + target.y.toFixed(1);
      }

      function updateStaticMotifWire() {
        if (!boardEl || !dragSvg || !pathEl) return;
        const bRect = boardEl.getBoundingClientRect();
        if (bRect.width <= 0 || bRect.height <= 0) return;
        dragSvg.setAttribute('viewBox', '0 0 ' + bRect.width.toFixed(1) + ' ' + bRect.height.toFixed(1));
        const origin = getAnchorCoords('start');
        const target = getAnchorCoords('end');
        pathEl.setAttribute('d', buildCurvePath(origin, target));
      }

      if (global.requestAnimationFrame) {
        global.requestAnimationFrame(updateStaticMotifWire);
      } else {
        updateStaticMotifWire();
      }
      if (global._vfMotifResizeHandler) {
        global.removeEventListener('resize', global._vfMotifResizeHandler);
      }
      global._vfMotifResizeHandler = updateStaticMotifWire;
      global.addEventListener('resize', global._vfMotifResizeHandler);

      function onNodePointerDown(side, e) {
        if (labState.motifConnected) return;
        dragFrom = side;
        didDragMove = false;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) { }
      }

      function onNodePointerMove(side, e) {
        if (!dragFrom || labState.motifConnected || !boardEl || !dragPath) return;
        didDragMove = true;
        const bRect = boardEl.getBoundingClientRect();
        const origin = getAnchorCoords(dragFrom);
        const otherSide = dragFrom === 'start' ? 'end' : 'start';
        const target = getAnchorCoords(otherSide);
        const otherBtn = dragFrom === 'start' ? endBtn : startBtn;

        let px = e.clientX - bRect.left;
        let py = e.clientY - bRect.top;
        const dist = Math.hypot(px - target.x, py - target.y);
        const snapped = dist <= 38;
        if (snapped) {
          px = target.x;
          py = target.y;
        }
        otherBtn.classList.toggle('is-snap-ready', snapped);

        if (dragSvg) {
          dragSvg.setAttribute('viewBox', '0 0 ' + Math.max(1, bRect.width) + ' ' + Math.max(1, bRect.height));
        }
        dragPath.setAttribute('d', buildCurvePath(origin, { x: px, y: py }));
      }

      function onNodePointerUp(side, e) {
        if (!dragFrom || labState.motifConnected) { dragFrom = null; return; }
        const otherSide = dragFrom === 'start' ? 'end' : 'start';
        const otherBtn = dragFrom === 'start' ? endBtn : startBtn;
        otherBtn.classList.remove('is-snap-ready');
        if (dragPath) dragPath.setAttribute('d', '');

        let snapped = false;
        if (boardEl && didDragMove) {
          const bRect = boardEl.getBoundingClientRect();
          const target = getAnchorCoords(otherSide);
          const px = e.clientX - bRect.left;
          const py = e.clientY - bRect.top;
          snapped = Math.hypot(px - target.x, py - target.y) <= 38;
        }

        const targetEl = document.elementFromPoint(e.clientX, e.clientY);
        if (snapped || (targetEl && (targetEl === otherBtn || otherBtn.contains(targetEl)))) {
          completeConnection();
        }
        dragFrom = null;
      }

      startBtn.onpointerdown = function (e) { onNodePointerDown('start', e); };
      endBtn.onpointerdown = function (e) { onNodePointerDown('end', e); };
      startBtn.onpointermove = function (e) { onNodePointerMove('start', e); };
      endBtn.onpointermove = function (e) { onNodePointerMove('end', e); };
      startBtn.onpointerup = function (e) { onNodePointerUp('start', e); };
      endBtn.onpointerup = function (e) { onNodePointerUp('end', e); };
    }

    function renderLabScene(index) {
      const scenes = labState.scenes || [];
      const scene = scenes[index];
      if (!scene) return;

      labState.activeIndex = index;
      labState.activePov = 'all';
      labState.isSwapped = false;
      labState.xrayAll = false;
      labState.unlockedCharIds = {};
      labState.motifStartSelected = false;
      labState.motifConnected = false;

      const tabsEl = document.getElementById('vf-lab-scene-tabs');
      const povBarEl = document.getElementById('vf-lab-pov-bar');
      const stageEl = document.getElementById('vf-lab-stage');
      const titleElLab = document.getElementById('vf-lab-scene-title');
      const xrayAllBtn = document.getElementById('vf-lab-xray-toggle-all');
      const charGridEl = document.getElementById('vf-lab-char-grid');
      const lensEl = document.getElementById('vf-lab-xray-lens');
      const swapOrigEl = document.getElementById('vf-lab-swap-orig-label');
      const swapAltEl = document.getElementById('vf-lab-swap-alt-label');
      const swapInputEl = document.getElementById('vf-lab-swap-input');
      const swapResultEl = document.getElementById('vf-lab-swap-result');
      const motifStartEl = document.getElementById('vf-lab-motif-start');
      const motifEndEl = document.getElementById('vf-lab-motif-end');
      const motifPathEl = document.getElementById('vf-lab-motif-path');
      const motifInsightEl = document.getElementById('vf-lab-motif-insight');

      if (tabsEl) {
        tabsEl.innerHTML = scenes.map(function (sc, idx) {
          const isAct = idx === index;
          return '<button type="button" class="vf-lab-tab-btn' + (isAct ? ' is-active' : '') + '" role="tab" aria-selected="' + isAct + '" data-scene-idx="' + idx + '">' + escapeHtml(sc.title) + '</button>';
        }).join('');
        tabsEl.querySelectorAll('[data-scene-idx]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            renderLabScene(Number(btn.getAttribute('data-scene-idx')));
          });
        });
      }

      if (povBarEl) {
        povBarEl.innerHTML =
          '<button type="button" class="vf-lab-pov-btn is-active" data-pov="all">Toàn cảnh</button>' +
          (scene.characters || []).map(function (c) {
            return '<button type="button" class="vf-lab-pov-btn" data-pov="' + escapeHtml(c.id) + '">' + escapeHtml(c.name) + '</button>';
          }).join('');
        povBarEl.querySelectorAll('[data-pov]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            setLabPov(btn.getAttribute('data-pov'));
          });
        });
      }

      if (stageEl) {
        stageEl.dataset.atmosphere = (scene.detailSwap && scene.detailSwap.originalAtmosphere) || 'warm';
        stageEl.dataset.swapped = 'false';
      }
      if (titleElLab) titleElLab.textContent = scene.title;
      if (xrayAllBtn) {
        xrayAllBtn.setAttribute('aria-pressed', 'false');
        xrayAllBtn.textContent = 'Soi tất cả tâm lý';
        xrayAllBtn.onclick = function () {
          labState.xrayAll = !labState.xrayAll;
          xrayAllBtn.setAttribute('aria-pressed', String(labState.xrayAll));
          xrayAllBtn.textContent = labState.xrayAll ? 'Ẩn soi tâm lý' : 'Soi tất cả tâm lý';
          if (labState.xrayAll) {
            (scene.characters || []).forEach(function (c, cIdx) {
              labState.unlockedCharIds[c.id] = true;
              recordLabAction('scene_' + labState.activeIndex + '_xray_' + cIdx);
            });
          }
          document.querySelectorAll('#vf-lab-char-grid .vf-lab-char-card').forEach(function (card) {
            const cid = card.getAttribute('data-char-id');
            const isUnlocked = Boolean(cid && labState.unlockedCharIds[cid]);
            card.classList.toggle('is-xray-unlocked', isUnlocked);
            card.classList.toggle('is-xray-revealed', labState.xrayAll || isUnlocked);
          });
          updateXrayDecodedPanel();
        };
      }
      updateXrayDecodedPanel();

      if (charGridEl) {
        charGridEl.innerHTML = (scene.characters || []).map(function (c) {
          const metric = Math.max(0, Math.min(100, Number(c.emotionMetric) || 0));
          return (
            '<div class="vf-xray-col" data-xray-col="' + escapeHtml(c.id) + '">' +
            '  <article class="vf-lab-char-card" data-char-id="' + escapeHtml(c.id) + '">' +
            '    <div class="vf-lab-char-main">' +
            '      <div class="vf-lab-char-header">' +
            '        <span class="vf-lab-char-name">' + escapeHtml(c.name) + '</span>' +
            '        <span class="vf-lab-role-tag">' + escapeHtml(c.roleTag) + '</span>' +
            '      </div>' +
            '      <div class="vf-lab-surface-box">' + escapeHtml(c.surfaceText) + '</div>' +
            '      <div class="vf-lab-inner-box">' + escapeHtml(c.innerText) + '</div>' +
            '    </div>' +
            '    <div class="vf-lab-meter-track"><div class="vf-lab-meter-fill" style="--vf-metric:' + metric + '%"></div></div>' +
            '    <div class="vf-lab-pov-bubble">' + escapeHtml(c.povMonologue) + '</div>' +
            '  </article>' +
            '  <div class="vf-lab-decoded-card" hidden>' +
            '    <div class="vf-lab-decoded-head">' +
            '      <strong>Giải mã tâm lý</strong>' +
            '      <span class="vf-lab-role-tag">' + escapeHtml(c.name) + '</span>' +
            '    </div>' +
            '    <div class="vf-lab-decoded-tiers">' +
            '      <div class="vf-lab-tier-row"><span class="vf-lab-tier-label">Biểu hiện bề mặt</span><span class="vf-lab-tier-text">' + escapeHtml(String(c.surfaceText || '').replace(/^Vỏ bọc:\s*/i, '')) + '</span></div>' +
            '      <div class="vf-lab-tier-arrow" aria-hidden="true">&darr;</div>' +
            '      <div class="vf-lab-tier-row is-deep"><span class="vf-lab-tier-label">Chiều sâu vô thức</span><span class="vf-lab-tier-text">' + escapeHtml(String(c.innerText || '').replace(/^Lõi tâm lý:\s*/i, '')) + '</span></div>' +
            '    </div>' +
            '  </div>' +
            '</div>'
          );
        }).join('');
      }

      if (lensEl) {
        lensEl.style.left = '';
        lensEl.style.top = '';
        lensEl.style.bottom = '';
        lensEl.style.transform = '';
        initXrayLensDrag(stageEl, lensEl);
      }

      if (scene.detailSwap) {
        if (swapOrigEl) swapOrigEl.textContent = scene.detailSwap.originalLabel;
        if (swapAltEl) swapAltEl.textContent = scene.detailSwap.alteredLabel;
        if (swapInputEl) {
          swapInputEl.checked = false;
          swapInputEl.onchange = function () {
            toggleDetailSwap(swapInputEl.checked);
          };
        }
        if (swapResultEl) swapResultEl.textContent = scene.detailSwap.originalConsequence;
      }

      if (scene.motifLink) {
        const linkBadgeEl = document.getElementById('vf-lab-motif-link-badge');
        if (linkBadgeEl) linkBadgeEl.classList.remove('is-connected');
        if (motifStartEl) {
          motifStartEl.classList.remove('is-selected', 'is-connected', 'is-snap-ready');
          motifStartEl.innerHTML = '<strong>' + escapeHtml(scene.motifLink.startPoint.label) + '</strong><span>' + escapeHtml(scene.motifLink.startPoint.detail) + '</span><span class="vf-lab-port vf-lab-port-right" aria-hidden="true"></span>';
        }
        if (motifEndEl) {
          motifEndEl.classList.remove('is-selected', 'is-connected', 'is-snap-ready');
          motifEndEl.innerHTML = '<strong>' + escapeHtml(scene.motifLink.endPoint.label) + '</strong><span>' + escapeHtml(scene.motifLink.endPoint.detail) + '</span><span class="vf-lab-port vf-lab-port-left" aria-hidden="true"></span>';
        }
        if (motifPathEl) motifPathEl.classList.remove('is-connected');
        if (motifInsightEl) {
          motifInsightEl.hidden = true;
          motifInsightEl.textContent = '';
        }
        bindMotifConnector(scene.motifLink);
      }

      excerptEl.querySelectorAll('.vf-lab-anchor').forEach(function (mk) {
        mk.classList.toggle('is-active', mk.getAttribute('data-scene-id') === scene.id);
      });
    }

    function injectLeftColumnAnchors(readingContainer, scenes) {
      if (!readingContainer || !Array.isArray(scenes)) return;
      scenes.forEach(function (scene, idx) {
        const phrase = scene && scene.excerptAnchorText;
        if (!phrase) return;
        const walker = document.createTreeWalker(readingContainer, NodeFilter.SHOW_TEXT, null);
        let textNode = walker.nextNode();
        while (textNode) {
          const parentEl = textNode.parentElement;
          if (!parentEl || !parentEl.closest('.vf-lab-anchor')) {
            const pos = textNode.nodeValue.indexOf(phrase);
            if (pos !== -1) {
              const before = textNode.nodeValue.slice(0, pos);
              const match = textNode.nodeValue.slice(pos, pos + phrase.length);
              const after = textNode.nodeValue.slice(pos + phrase.length);
              const mark = document.createElement('mark');
              mark.className = 'vf-lab-anchor';
              mark.setAttribute('data-scene-id', scene.id);
              mark.setAttribute('tabindex', '0');
              mark.setAttribute('role', 'button');
              mark.textContent = match;

              const activate = function () {
                renderLabScene(idx);
                readingContainer.querySelectorAll('.vf-lab-anchor').forEach(function (m) {
                  m.classList.toggle('is-active', m === mark);
                });
                const mapBtn = document.querySelector('[data-mobile-tab="map"]');
                if (global.innerWidth <= 768 && mapBtn) {
                  mapBtn.click();
                }
                const labRoot = document.getElementById('vf-lab-root');
                if (labRoot && global.innerWidth <= 960) {
                  labRoot.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              };

              mark.addEventListener('click', activate);
              mark.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  activate();
                }
              });

              const frag = document.createDocumentFragment();
              if (before) frag.appendChild(document.createTextNode(before));
              frag.appendChild(mark);
              if (after) frag.appendChild(document.createTextNode(after));
              parentEl.replaceChild(frag, textNode);
              break;
            }
          }
          textNode = walker.nextNode();
        }
      });
    }

    let sharedSvgInstance = null;
    const sharedSvgMount = document.getElementById('vf-student-svg-mount');

    function mountSharedSvgForWork(work) {
      if (!sharedSvgMount || !global.VanFlowSvgMap || !work) return;
      const curUser = (global.VanFlowAuth && global.VanFlowAuth.getCurrentUser) ? global.VanFlowAuth.getCurrentUser() : null;
      const role = curUser && curUser.role ? curUser.role : 'student';
      if (!sharedSvgInstance) {
        sharedSvgInstance = global.VanFlowSvgMap.mount(sharedSvgMount, {
          workId: work.id,
          role: role,
          getUserId: getCurrentUserId,
          onSelectNode: function (nd) {
            if (!nd) return;
            selectedNodeId = nd.id;
            excerptEl.querySelectorAll('.literary-anchor').forEach(function (span) {
              const hit = span.getAttribute('data-node-id') === nd.id;
              span.classList.toggle('is-highlighted', hit);
              if (hit) span.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
          }
        });
      } else {
        sharedSvgInstance.setWork(work.id);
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
      const _prevScrollTop = excerptEl.scrollTop;
        excerptEl.innerHTML = work.content || '<p>' + escapeHtml(work.summary) + '</p>';
      if (goOutlineLink) goOutlineLink.href = './student-outline.html?workId=' + encodeURIComponent(work.id);

      const fullTextBtn = document.getElementById('vf-work-fulltext-btn');
      if (fullTextBtn) {
        const ftUrl = String(work.fullTextUrl || '').trim();
        if (/^https?:\/\/.+/i.test(ftUrl)) {
          const extIcon = (global.VanFlowIcons && global.VanFlowIcons.renderIcon) ? global.VanFlowIcons.renderIcon('externalLink') : '';
          fullTextBtn.href = ftUrl;
          fullTextBtn.innerHTML = extIcon + ' Đọc toàn văn';
          fullTextBtn.hidden = false;
        } else {
          fullTextBtn.hidden = true;
        }
      }

      loadSavedNote(work.id);
      startReadingTimer(work.id);
      if (typeof global.requestAnimationFrame === 'function') {
        global.requestAnimationFrame(updateScrollProgress);
      } else {
        updateScrollProgress();
      }

      const hasLab = Boolean(work.interactiveLab && Array.isArray(work.interactiveLab.scenes) && work.interactiveLab.scenes.length > 0 && labMount);
      const tabSvgBtn = document.getElementById('vf-tab-svg-btn');
      const tabLabBtn = document.getElementById('vf-tab-lab-btn');

      if (tabLabBtn) {
        tabLabBtn.hidden = !hasLab;
      }

      function activateRightTab(mode) {
        const useLab = mode === 'lab' && hasLab;
        if (tabSvgBtn) {
          tabSvgBtn.classList.toggle('btn-primary', !useLab);
          tabSvgBtn.classList.toggle('btn-outline', useLab);
          tabSvgBtn.setAttribute('aria-selected', String(!useLab));
        }
        if (tabLabBtn) {
          tabLabBtn.classList.toggle('btn-primary', useLab);
          tabLabBtn.classList.toggle('btn-outline', !useLab);
          tabLabBtn.setAttribute('aria-selected', String(useLab));
        }

        const _prevScrollTop = excerptEl.scrollTop;
        excerptEl.innerHTML = work.content || '<p>' + escapeHtml(work.summary) + '</p>';

        if (useLab) {
          excerptEl.querySelectorAll('.literary-anchor').forEach(function (span) {
            const parent = span.parentNode;
            if (!parent) return;
            while (span.firstChild) parent.insertBefore(span.firstChild, span);
            parent.removeChild(span);
          });
          excerptEl.normalize();

          if (legacyPanel) legacyPanel.hidden = true;
          labMount.hidden = false;
          labMount.innerHTML = buildLabSkeletonHtml();
          labState.scenes = work.interactiveLab.scenes;
          injectLeftColumnAnchors(excerptEl, labState.scenes);
          renderLabScene(0);
          excerptEl.scrollTop = _prevScrollTop;
          return;
        }

        if (legacyPanel) legacyPanel.hidden = false;
        if (labMount) {
          labMount.hidden = true;
          labMount.innerHTML = '';
        }

        if (sharedSvgMount && global.VanFlowSvgMap) { mountSharedSvgForWork(work); } else { renderSvgMap(work.id); }

        excerptEl.querySelectorAll('.literary-anchor').forEach(function (span) {
          span.addEventListener('click', function () {
            const nid = span.getAttribute('data-node-id');
            if (nid) { if (sharedSvgInstance) { sharedSvgInstance.selectNode(nid, { center: true, notify: true }); } else { highlightSync(nid, false, true); } }
          });
        });

        const firstNode = getFilteredNodes(work.id)[0];
        if (firstNode) {
          highlightSync(firstNode.id, false, false);
        } else if (detailEl) {
          detailEl.innerHTML = '<p class="page-desc">Tác phẩm chưa có dữ liệu node bản đồ.</p>';
        }
      }

      if (tabSvgBtn) tabSvgBtn.onclick = function () { activateRightTab('svg'); };
      if (tabLabBtn) tabLabBtn.onclick = function () { activateRightTab('lab'); };

      // Default tab is Interactive SVG Map (BTL-08 Mục 11 & 22)
      activateRightTab('svg');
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

    if (svgEl) svgEl.addEventListener('mousedown', function (e) {
      if (e.target.closest && e.target.closest('[data-svg-node]')) return;
      isPanning = true;
      panStart = { x: e.clientX, y: e.clientY };
      svgEl.style.cursor = 'grabbing';
    });
    global.addEventListener('mousemove', function (e) {
      if (!isPanning || !svgEl) return;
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
        if (svgEl) svgEl.style.cursor = 'grab';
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

    const deleteNoteBtn = document.getElementById('vf-delete-ai-note-btn');
    if (deleteNoteBtn) {
      deleteNoteBtn.addEventListener('click', function () {
        try {
          global.localStorage.removeItem('vanflow_ai_notes_' + getCurrentUserId() + '_' + activeWorkId);
        } catch (_) {}
        loadSavedNote(activeWorkId);
        notify('Đã xóa ghi chú tóm tắt AI-3 của tác phẩm này.', 'info');
      });
    }

    if (aiBtn && modal && modalBody && modalFooter) {
      function openAi3Step1(work, prevFocus, prevCustomQ) {
        modal.classList.add('is-open');
        modalBody.innerHTML =
          '<span class="badge badge-info">Bước 1/3 • Input &amp; Validation</span>' +
          '<p>Chọn trọng tâm tóm tắt cho tác phẩm <strong>' + escapeHtml(work.title) + '</strong>:</p>' +
          '<div class="form-group">' +
          '<label class="form-label" for="vf-ai3-focus">Chế độ phân tích</label>' +
          '<select id="vf-ai3-focus" class="form-select">' +
          '<option value="full"' + (prevFocus === 'full' ? ' selected' : '') + '>Toàn diện (Chủ đề + Hệ thống nhân vật)</option>' +
          '<option value="characters"' + (prevFocus === 'characters' ? ' selected' : '') + '>Trọng tâm Nhân vật &amp; Hình tượng</option>' +
          '<option value="theme"' + (prevFocus === 'theme' ? ' selected' : '') + '>Trọng tâm Tư tưởng &amp; Giá trị nhân đạo</option>' +
          '</select>' +
          '</div>' +
          '<div class="form-group">' +
          '<label class="form-label" for="vf-ai3-custom-q">Yêu cầu làm rõ thêm (tùy chọn)</label>' +
          '<input id="vf-ai3-custom-q" type="text" class="form-control" value="' + escapeHtml(prevCustomQ || '') + '" placeholder="VD: Làm rõ nghệ thuật xây dựng tình huống truyện (tối thiểu 5 ký tự nếu nhập)...">' +
          '<span id="err-ai3-input" class="form-error"></span>' +
          '</div>';
        modalFooter.innerHTML =
          '<button type="button" class="btn btn-outline" id="vf-ai3-cancel">Bỏ qua</button>' +
          '<button type="button" class="btn btn-primary" id="vf-ai3-run">Phân tích ngay</button>';

        document.getElementById('vf-ai3-cancel').addEventListener('click', closeAiModal);
        document.getElementById('vf-ai3-run').addEventListener('click', function () {
          const focusMode = document.getElementById('vf-ai3-focus').value;
          const customQEl = document.getElementById('vf-ai3-custom-q');
          const errAi3El = document.getElementById('err-ai3-input');
          const customQ = customQEl ? customQEl.value.trim() : '';

          if (customQ && (customQ.length < 5 || customQ.length > 220)) {
            if (errAi3El) errAi3El.textContent = 'Yêu cầu bổ sung phải từ 5 đến 220 ký tự (hoặc để trống).';
            if (customQEl) customQEl.focus();
            return;
          }
          if (errAi3El) errAi3El.textContent = '';
          runAi3Analysis(work, focusMode, customQ);
        });
      }

      async function runAi3Analysis(work, focusMode, customQ) {
        const focusLabels = {
          full: 'Toàn diện',
          characters: 'Nhân vật & Hình tượng',
          theme: 'Tư tưởng & Giá trị nhân đạo'
        };

        modalBody.innerHTML =
          '<div class="state-panel state-loading">' +
          '<div class="state-panel-icon"><div class="spinner"></div></div>' +
          '<span class="badge badge-loading">Bước 2/3 • Processing</span>' +
          '<p class="page-desc">AI-3 đang tổng hợp chủ đề, cảnh tâm lý và hệ thống nhân vật từ ngữ liệu...</p>' +
          '</div>';
        modalFooter.innerHTML = '';

        let aiSummaryNote = '';
        let aiErrorMsg = '';
        if (global.VanFlowUI && typeof global.VanFlowUI.askLiteratureAI === 'function') {
          try {
            const extraClause = customQ ? (' Tập trung giải đáp thêm: ' + customQ) : '';
            const resText = await global.VanFlowUI.askLiteratureAI(
              'Tóm tắt ngắn gọn (3–4 gạch đầu dòng) tác phẩm "' + work.title + '" theo trọng tâm: ' + (focusLabels[focusMode] || 'Toàn diện') + '.' + extraClause
            );
            if (resText && String(resText).trim()) {
              aiSummaryNote = String(resText).trim();
            } else {
              aiErrorMsg = 'Trợ lý AI trả về kết quả trống cho yêu cầu này.';
            }
          } catch (err) {
            aiErrorMsg = (err && err.message) ? err.message : 'Không thể kết nối tới dịch vụ AI mở rộng.';
          }
        } else {
          aiErrorMsg = 'Dịch vụ Trợ lý AI mở rộng hiện chưa sẵn sàng.';
        }

        const chars = allChars.filter(function (c) { return c.workId === work.id; });
        const charListHtml = chars.map(function (c) {
          return '<li><strong>' + escapeHtml(c.name) + '</strong> (' + escapeHtml(c.roleType) + '): ' + escapeHtml(c.traits) + '</li>';
        }).join('');

        const summaryText = aiSummaryNote || (work.theme + ' — ' + work.summary);

        let resultSections = '';
        if (focusMode !== 'characters') {
          resultSections +=
            '<h3>Chủ đề cốt lõi (' + escapeHtml(focusLabels[focusMode] || 'Toàn diện') + ')</h3>' +
            '<p>' + escapeHtml(work.theme) + '</p>';
        }
        if (focusMode !== 'theme') {
          resultSections +=
            '<h3>Hệ thống nhân vật / hình tượng</h3>' +
            '<ul>' + (charListHtml || '<li>Đang cập nhật nhân vật.</li>') + '</ul>';
        }
        if (aiSummaryNote) {
          resultSections +=
            '<div class="vf-ai-explain-box">' +
            '<strong>Tổng hợp từ Trợ lý AI:</strong>\n' + escapeHtml(aiSummaryNote) +
            '</div>';
        }

        const fallbackBoxHtml = aiErrorMsg
          ? '<div class="vf-ai-fallback-box" role="alert">' +
              '<strong>Cảnh báo AI-3 (Chế độ dự phòng SGK):</strong> ' + escapeHtml(aiErrorMsg) +
              ' Hệ thống đã tổng hợp trực tiếp từ dữ liệu chủ đề &amp; nhân vật SGK bên dưới.' +
              '<div class="vf-ai-fallback-actions">' +
                '<button type="button" class="btn btn-outline btn-sm" id="vf-ai3-retry">Thử lại</button>' +
                '<button type="button" class="btn btn-outline btn-sm" id="vf-ai3-reedit-input">Chỉnh sửa yêu cầu</button>' +
                '<button type="button" class="btn btn-outline btn-sm" id="vf-ai3-manual">Dùng thủ công</button>' +
                '<button type="button" class="btn btn-ghost btn-sm" id="vf-ai3-skip">Bỏ qua</button>' +
                '<button type="button" class="btn btn-ghost btn-sm" id="vf-ai3-report">Báo cáo</button>' +
              '</div>' +
            '</div>'
          : '';

        modalBody.innerHTML =
          '<span class="badge ' + (aiErrorMsg ? 'badge-warning' : 'badge-graded') + '">Bước 3/3 • Result &amp; Explanation</span>' +
          fallbackBoxHtml +
          '<div class="card"><div class="card-body">' + resultSections + '</div></div>' +
          '<div class="vf-ai-explain-box">' +
          '<strong>Giải thích cấu trúc tóm tắt:</strong>' +
          '<p>Kết quả được trích xuất trực tiếp từ chủ đề tư tưởng, thuộc tính nhân vật và các cảnh Phòng thí nghiệm tâm lý của tác phẩm để phục vụ lập dàn ý nhanh.</p>' +
          '</div>' +
          '<div id="vf-ai3-edit-wrap" class="form-group" hidden>' +
          '<label class="form-label" for="vf-ai3-edit-textarea">Chỉnh sửa ghi chú trước khi lưu</label>' +
          '<textarea id="vf-ai3-edit-textarea" class="form-textarea">' + escapeHtml(summaryText) + '</textarea>' +
          '</div>';

        modalFooter.innerHTML =
          '<button type="button" class="btn btn-ghost" id="vf-ai3-reject">Từ chối</button>' +
          '<button type="button" class="btn btn-outline" id="vf-ai3-edit">Chỉnh sửa</button>' +
          '<button type="button" class="btn btn-primary" id="vf-ai3-accept">Chấp nhận &amp; Lưu ghi chú</button>';

        if (aiErrorMsg) {
          const retryBtn = document.getElementById('vf-ai3-retry');
          const reeditBtn = document.getElementById('vf-ai3-reedit-input');
          const manualBtn = document.getElementById('vf-ai3-manual');
          const skipBtn = document.getElementById('vf-ai3-skip');
          const reportBtn = document.getElementById('vf-ai3-report');
          if (retryBtn) retryBtn.addEventListener('click', function () { runAi3Analysis(work, focusMode, customQ); });
          if (reeditBtn) reeditBtn.addEventListener('click', function () { openAi3Step1(work, focusMode, customQ); });
          if (manualBtn) manualBtn.addEventListener('click', function () {
            const wrap = document.getElementById('vf-ai3-edit-wrap');
            const ta = document.getElementById('vf-ai3-edit-textarea');
            if (wrap) wrap.hidden = false;
            if (ta) { ta.focus(); ta.select(); }
            notify('Mời bạn tự chỉnh sửa ghi chú thủ công bên dưới rồi bấm Lưu.', 'info');
          });
          if (skipBtn) skipBtn.addEventListener('click', closeAiModal);
          if (reportBtn) reportBtn.addEventListener('click', function () {
            try {
              const reports = JSON.parse(global.localStorage.getItem('vanflow_ai_error_reports') || '[]');
              reports.push({ module: 'AI-3', workId: work.id, focusMode: focusMode, error: aiErrorMsg, at: new Date().toISOString() });
              global.localStorage.setItem('vanflow_ai_error_reports', JSON.stringify(reports.slice(-30)));
            } catch (_) {}
            notify('Đã ghi nhận báo cáo sự cố AI-3.', 'info');
          });
        }

        document.getElementById('vf-ai3-reject').addEventListener('click', function () {
          closeAiModal();
          notify('Đã từ chối bản tóm tắt AI-3.', 'info');
        });
        document.getElementById('vf-ai3-edit').addEventListener('click', function () {
          const wrap = document.getElementById('vf-ai3-edit-wrap');
          const ta = document.getElementById('vf-ai3-edit-textarea');
          if (wrap) {
            wrap.hidden = !wrap.hidden;
            if (!wrap.hidden && ta) ta.focus();
          }
        });
        document.getElementById('vf-ai3-accept').addEventListener('click', function () {
          const wrap = document.getElementById('vf-ai3-edit-wrap');
          const ta = document.getElementById('vf-ai3-edit-textarea');
          const finalSummary = (wrap && !wrap.hidden && ta && ta.value.trim()) ? ta.value.trim() : summaryText;
          try {
            global.localStorage.setItem('vanflow_ai_notes_' + getCurrentUserId() + '_' + work.id, finalSummary);
          } catch (_) { }
          loadSavedNote(work.id);
          startReadingTimer(work.id);
          if (typeof global.requestAnimationFrame === 'function') {
            global.requestAnimationFrame(updateScrollProgress);
          } else {
            updateScrollProgress();
          }
          closeAiModal();
          notify('Đã lưu ghi chú tóm tắt AI-3 cho tác phẩm.', 'success');
        });
      }

      aiBtn.addEventListener('click', function () {
        const work = works.find(function (w) { return w.id === activeWorkId; });
        if (!work) return;
        openAi3Step1(work, 'full', '');
      });
    }

    populateWorkSelect('');
    renderWork(activeWorkId);

    global.addEventListener('vanflow:scenes-updated', function (ev) {
      const updatedWorkId = ev && ev.detail && ev.detail.workId;
      const w = works.find(function (item) { return item.id === (updatedWorkId || activeWorkId); });
      if (w && global.VanFlowUI && typeof global.VanFlowUI.mergeApprovedScenesIntoWork === 'function') {
        global.VanFlowUI.mergeApprovedScenesIntoWork(w);
        if (w.id === activeWorkId) renderWork(activeWorkId);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWorkMapPage);
  } else {
    initWorkMapPage();
  }
})(window);