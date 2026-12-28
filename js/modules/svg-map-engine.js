/**
 * VănFlow Shared Literary Knowledge SVG Map Engine (js/modules/svg-map-engine.js)
 * Exposes window.VanFlowSvgMap — pure HTML/CSS/SVG/Vanilla JS (zero external deps).
 * Shared across: Student (student-work-view.html), Teacher (teacher-work-manage.html),
 *                Admin (admin-config.html audit mode), Visitor (visitor-preview.html).
 */
(function (global) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var BASE_W = 1020;
  var BASE_H = 460;
  var MIN_ZOOM = 0.5;
  var MAX_ZOOM = 2.4;

  var NODE_META = {
    character: { label: 'Nhân vật', color: '#C2410C', soft: 'rgba(194, 65, 12, 0.14)' },
    event:     { label: 'Biến cố',  color: '#10B981', soft: 'rgba(16, 185, 129, 0.14)' },
    detail:    { label: 'Chi tiết', color: '#D97706', soft: 'rgba(217, 119, 6, 0.14)' },
    theme:     { label: 'Chủ đề',   color: '#6366F1', soft: 'rgba(99, 102, 241, 0.14)' }
  };

  var REL_META = {
    cause:    { label: 'Nhân quả',     color: 'var(--border-strong)', dash: '',    marker: 'cause' },
    conflict: { label: 'Đối lập/Xung đột', color: '#DC2626',          dash: '6 4', marker: 'conflict' },
    support:  { label: 'Nâng đỡ/Đồng cảm', color: '#059669',          dash: '',    marker: 'support' },
    symbol:   { label: 'Biểu tượng',   color: '#6366F1',              dash: '3 4', marker: 'symbol' }
  };

  var STAGE_DEFS = [
    { key: 'khoi',  label: 'Khởi nguồn', match: /mở|khởi|đầu|bối cảnh|nhập|giới thiệu/i, x: 20,  w: 235 },
    { key: 'dien',  label: 'Diễn biến',  match: /diễn biến|phát triển|chuyển|gặp|tình huống/i, x: 265, w: 235 },
    { key: 'cao',   label: 'Cao trào',   match: /cao trào|bước ngoặt|đỉnh|xung đột|kịch tính/i, x: 510, w: 235 },
    { key: 'ket',   label: 'Kết cục',    match: /kết|tổng|chủ đề|ý nghĩa|nhân đạo|giải/i, x: 755, w: 245 }
  ];

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inferRelationType(conn) {
    if (conn && conn.relationType && REL_META[conn.relationType]) return conn.relationType;
    var lbl = String((conn && (conn.relationLabel || conn.label)) || '').toLowerCase();
    if (/đối lập|áp bức|mâu thuẫn|xung đột|đánh|trói|bạo lực|đẩy vào|tàn nhẫn|tha hóa|bán rẻ|bất công/.test(lbl)) return 'conflict';
    if (/biểu tượng|gợi|ẩn dụ|thức tỉnh|ánh sáng|tượng trưng|khát vọng|chân lý|siêu việt/.test(lbl)) return 'symbol';
    if (/cứu|giúp|yêu|thương|đồng cảm|gắn|bảo vệ|đánh thức|thấu hiểu|chở che|đoàn kết/.test(lbl)) return 'support';
    return 'cause';
  }

  function inferStageIndex(node, fallbackIdx, total) {
    var st = String(node.stage || '').trim();
    if (st) {
      for (var i = 0; i < STAGE_DEFS.length; i++) {
        if (STAGE_DEFS[i].match.test(st)) return i;
      }
    }
    var ratio = total > 1 ? fallbackIdx / (total - 1) : 0;
    return Math.min(3, Math.floor(ratio * 4));
  }

  function wrapLines(text, maxChars, maxLines) {
    var clean = String(text || '').trim().replace(/\s+/g, ' ');
    if (!clean) return [''];
    var words = clean.split(' ');
    var lines = [];
    var current = '';
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      var next = current ? current + ' ' + w : w;
      if (next.length <= maxChars) {
        current = next;
      } else {
        if (current) lines.push(current);
        current = w;
        if (lines.length >= maxLines - 1) {
          var rest = [current].concat(words.slice(i + 1)).join(' ');
          if (rest.length > maxChars) rest = rest.slice(0, maxChars - 1).trim() + '…';
          lines.push(rest);
          return lines;
        }
      }
    }
    if (current) lines.push(current);
    return lines.slice(0, maxLines);
  }

  function computeDegreeMaps(nodes) {
    var inDeg = {};
    var outDeg = {};
    var totalDeg = {};
    var byId = {};
    nodes.forEach(function (n) {
      byId[n.id] = n;
      inDeg[n.id] = 0;
      outDeg[n.id] = 0;
      totalDeg[n.id] = 0;
    });
    nodes.forEach(function (n) {
      (n.connections || []).forEach(function (c) {
        if (!c || !byId[c.targetId]) return;
        outDeg[n.id] = (outDeg[n.id] || 0) + 1;
        inDeg[c.targetId] = (inDeg[c.targetId] || 0) + 1;
      });
    });
    nodes.forEach(function (n) {
      totalDeg[n.id] = (inDeg[n.id] || 0) + (outDeg[n.id] || 0);
    });
    return { inDeg: inDeg, outDeg: outDeg, totalDeg: totalDeg, byId: byId };
  }

  function computeEdges(nodes) {
    var byId = {};
    nodes.forEach(function (n) { byId[n.id] = n; });
    var raw = [];
    var pairCount = {};
    nodes.forEach(function (n) {
      (n.connections || []).forEach(function (c) {
        if (!c || !byId[c.targetId]) return;
        var a = n.id < c.targetId ? n.id : c.targetId;
        var b = n.id < c.targetId ? c.targetId : n.id;
        var pk = a + '|' + b;
        var idx = pairCount[pk] || 0;
        pairCount[pk] = idx + 1;
        raw.push({
          id: n.id + '->' + c.targetId + ':' + idx,
          src: n.id,
          dst: c.targetId,
          pairKey: pk,
          pairIdx: idx,
          relationLabel: c.relationLabel || c.label || '',
          relationType: inferRelationType(c)
        });
      });
    });
    raw.forEach(function (e) {
      e.pairTotal = pairCount[e.pairKey] || 1;
    });
    return raw;
  }

  function computeLayoutCoords(nodes, mode, customPositions) {
    var pos = {};
    if (!nodes.length) return pos;
    var deg = computeDegreeMaps(nodes);

    if (mode === 'radial') {
      // Pick highest-degree character or highest-degree node as center
      var sorted = nodes.slice().sort(function (a, b) {
        var scoreA = (deg.totalDeg[a.id] || 0) * 10 + (a.type === 'character' ? 3 : (a.type === 'theme' ? 2 : 0));
        var scoreB = (deg.totalDeg[b.id] || 0) * 10 + (b.type === 'character' ? 3 : (b.type === 'theme' ? 2 : 0));
        return scoreB - scoreA;
      });
      var center = sorted[0];
      var cx = BASE_W / 2;
      var cy = BASE_H / 2;
      pos[center.id] = { x: cx, y: cy };

      var ring1Set = {};
      nodes.forEach(function (n) {
        (n.connections || []).forEach(function (c) {
          if (n.id === center.id) ring1Set[c.targetId] = true;
          if (c.targetId === center.id) ring1Set[n.id] = true;
        });
      });
      var ring1 = [];
      var ring2 = [];
      sorted.slice(1).forEach(function (n) {
        if (ring1Set[n.id]) ring1.push(n);
        else ring2.push(n);
      });
      if (!ring1.length && ring2.length) {
        ring1 = ring2.splice(0, Math.min(4, ring2.length));
      }
      var r1 = 155;
      var r2 = 245;
      ring1.forEach(function (n, idx) {
        var angle = -Math.PI / 2 + (idx / Math.max(1, ring1.length)) * Math.PI * 2;
        pos[n.id] = { x: Math.round(cx + Math.cos(angle) * r1 * 1.38), y: Math.round(cy + Math.sin(angle) * r1 * 0.88) };
      });
      ring2.forEach(function (n, idx) {
        var angle = -Math.PI / 4 + (idx / Math.max(1, ring2.length)) * Math.PI * 2;
        pos[n.id] = { x: Math.round(cx + Math.cos(angle) * r2 * 1.38), y: Math.round(cy + Math.sin(angle) * r2 * 0.82) };
      });
      return pos;
    }

    if (mode === 'tree') {
      var level0 = nodes.filter(function (n) { return n.type === 'theme'; });
      var level1 = nodes.filter(function (n) { return n.type === 'character' || n.type === 'event'; });
      var level2 = nodes.filter(function (n) { return n.type === 'detail'; });
      if (!level0.length && level1.length) level0 = [level1.shift()];
      var rows = [level0, level1, level2].filter(function (r) { return r.length > 0; });
      rows.forEach(function (row, rIdx) {
        var y = rows.length === 1 ? BASE_H / 2 : 95 + (rIdx / (rows.length - 1)) * (BASE_H - 185);
        row.forEach(function (n, cIdx) {
          var x = row.length === 1 ? BASE_W / 2 : 130 + (cIdx / (row.length - 1)) * (BASE_W - 260);
          pos[n.id] = { x: Math.round(x), y: Math.round(y) };
        });
      });
      return pos;
    }

    // Default: 'flow' — preserve teacher/db.json coordinates + optional per-user overrides
    nodes.forEach(function (n, idx) {
      var ov = customPositions && customPositions[n.id];
      if (ov && isFinite(ov.x) && isFinite(ov.y)) {
        pos[n.id] = { x: Number(ov.x), y: Number(ov.y) };
      } else if (isFinite(Number(n.x)) && isFinite(Number(n.y))) {
        pos[n.id] = { x: Number(n.x), y: Number(n.y) };
      } else {
        var stepX = nodes.length > 1 ? 120 + (idx / (nodes.length - 1)) * (BASE_W - 240) : BASE_W / 2;
        var stepY = 175 + (idx % 2 === 0 ? 0 : 95);
        pos[n.id] = { x: Math.round(stepX), y: Math.round(stepY) };
      }
    });
    return pos;
  }

  function bezierPoint(p0, p1, p2, p3, t) {
    var u = 1 - t;
    return {
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
    };
  }

  function computeEdgeGeometry(pSrc, pDst, pairIdx, pairTotal) {
    var dx = pDst.x - pSrc.x;
    var dy = pDst.y - pSrc.y;
    var dist = Math.hypot(dx, dy) || 1;
    var nx = -dy / dist;
    var ny = dx / dist;
    var offsetBase = pairTotal > 1 ? (pairIdx - (pairTotal - 1) / 2) * 34 : 0;
    var bow = Math.min(48, Math.max(18, dist * 0.14));
    var sign = dx >= 0 ? -1 : 1;
    var shift = offsetBase !== 0 ? offsetBase : bow * 0.35 * sign;

    var padStart = 42;
    var padEnd = 46;
    var ux = dx / dist;
    var uy = dy / dist;
    var p0 = { x: pSrc.x + ux * padStart, y: pSrc.y + uy * padStart };
    var p3 = { x: pDst.x - ux * padEnd, y: pDst.y - uy * padEnd };
    var p1 = { x: p0.x + (p3.x - p0.x) * 0.33 + nx * shift, y: p0.y + (p3.y - p0.y) * 0.33 + ny * shift };
    var p2 = { x: p0.x + (p3.x - p0.x) * 0.67 + nx * shift, y: p0.y + (p3.y - p0.y) * 0.67 + ny * shift };
    var mid = bezierPoint(p0, p1, p2, p3, 0.5);
    var d = 'M ' + p0.x.toFixed(1) + ' ' + p0.y.toFixed(1) +
            ' C ' + p1.x.toFixed(1) + ' ' + p1.y.toFixed(1) + ', ' +
            p2.x.toFixed(1) + ' ' + p2.y.toFixed(1) + ', ' +
            p3.x.toFixed(1) + ' ' + p3.y.toFixed(1);
    return { d: d, mid: mid };
  }

  function buildNodeShapeMarkup(node, degree) {
    var meta = NODE_META[node.type] || NODE_META.event;
    if (node.type === 'character') {
      var circum = 2 * Math.PI * 34;
      var ratio = Math.min(1, Math.max(0.22, degree / 4));
      var dash = (circum * ratio).toFixed(1) + ' ' + circum.toFixed(1);
      return (
        '<circle r="44" fill="transparent" />' +
        '<circle r="34" fill="none" stroke="' + meta.color + '" stroke-opacity="0.28" stroke-width="2" />' +
        '<circle r="34" fill="none" stroke="' + meta.color + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + dash + '" transform="rotate(-90)" />' +
        '<circle r="27" fill="url(#vf-grad-character)" stroke="' + meta.color + '" stroke-width="2" filter="url(#vf-node-shadow)" />' +
        '<g fill="none" stroke="' + meta.color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="translate(-10,-11)">' +
          '<circle cx="10" cy="6.5" r="4" />' +
          '<path d="M3 18c0-3.8 3.2-6 7-6s7 2.2 7 6" />' +
        '</g>' +
        '<g transform="translate(22,-22)">' +
          '<circle r="10" fill="' + meta.color + '" stroke="var(--bg-surface)" stroke-width="2" />' +
          '<text text-anchor="middle" y="3.5" fill="#FFFFFF" font-size="9.5" font-weight="700">' + degree + '</text>' +
        '</g>'
      );
    }
    if (node.type === 'event') {
      var stepNum = String(node.stepOrder != null ? node.stepOrder : '').trim();
      var badge = stepNum ? ('0' + stepNum).slice(-2) : '•';
      return (
        '<circle r="44" fill="transparent" />' +
        '<polygon points="0,-31 28,-16 28,16 0,31 -28,16 -28,-16" fill="url(#vf-grad-event)" stroke="' + meta.color + '" stroke-width="2.2" filter="url(#vf-node-shadow)" />' +
        '<polygon points="0,-24 21,-12 21,12 0,24 -21,12 -21,-12" fill="none" stroke="' + meta.color + '" stroke-opacity="0.3" stroke-width="1" />' +
        '<path d="M2,-11 L-7,2 L-1,2 L-2,11 L7,-2 L1,-2 Z" fill="' + meta.color + '" />' +
        '<g transform="translate(0,-33)">' +
          '<rect x="-12" y="-8" width="24" height="15" rx="7.5" fill="' + meta.color + '" stroke="var(--bg-surface)" stroke-width="1.5" />' +
          '<text text-anchor="middle" y="3" fill="#FFFFFF" font-size="8.5" font-weight="700">' + esc(badge) + '</text>' +
        '</g>'
      );
    }
    if (node.type === 'detail') {
      return (
        '<rect x="-52" y="-30" width="104" height="60" rx="14" fill="transparent" />' +
        '<rect x="-44" y="-22" width="88" height="44" rx="12" fill="url(#vf-grad-detail)" stroke="' + meta.color + '" stroke-width="1.8" filter="url(#vf-node-shadow)" />' +
        '<rect x="-44" y="-22" width="7" height="44" rx="3.5" fill="' + meta.color + '" />' +
        '<g fill="none" stroke="' + meta.color + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" transform="translate(-14,-10)">' +
          '<path d="M12 20h9" />' +
          '<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />' +
        '</g>'
      );
    }
    // theme
    return (
      '<rect x="-56" y="-34" width="112" height="68" rx="12" fill="transparent" />' +
      '<rect x="-46" y="-26" width="92" height="52" rx="10" fill="url(#vf-grad-theme)" stroke="' + meta.color + '" stroke-width="2" filter="url(#vf-node-shadow)" />' +
      '<rect x="-41" y="-21" width="82" height="42" rx="7" fill="none" stroke="' + meta.color + '" stroke-opacity="0.35" stroke-width="1" />' +
      '<rect x="-46" y="-26" width="92" height="11" rx="5" fill="' + meta.color + '" />' +
      '<g fill="none" stroke="' + meta.color + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" transform="translate(-10,-8)">' +
        '<path d="M2 3h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2z" />' +
        '<path d="M18 3h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z" />' +
      '</g>'
    );
  }

  function resolveCssVarsInClone(svgClone, sourceEl) {
    var cs = global.getComputedStyle(sourceEl || document.documentElement);
    function resolveVal(str) {
      return String(str || '').replace(/var\(\s*(--[a-zA-Z0-9-]+)(?:\s*,\s*([^)]+))?\)/g, function (_, name, fb) {
        var v = cs.getPropertyValue(name).trim();
        return v || (fb ? fb.trim() : '#64748B');
      });
    }
    var attrs = ['fill', 'stroke', 'color', 'stop-color', 'style'];
    var all = [svgClone].concat(Array.prototype.slice.call(svgClone.querySelectorAll('*')));
    all.forEach(function (el) {
      attrs.forEach(function (attr) {
        var val = el.getAttribute(attr);
        if (val && val.indexOf('var(') !== -1) {
          el.setAttribute(attr, resolveVal(val));
        }
      });
    });
  }

  function computeAuditReport(nodes, characters) {
    var typeCounts = { character: 0, event: 0, detail: 0, theme: 0 };
    var deg = computeDegreeMaps(nodes);
    var orphans = [];
    var missingQuote = [];
    var overlaps = [];
    nodes.forEach(function (n) {
      if (typeCounts[n.type] !== undefined) typeCounts[n.type]++;
      if ((deg.totalDeg[n.id] || 0) === 0 && nodes.length > 1) orphans.push(n);
      if (!String(n.quoteRef || '').trim()) missingQuote.push(n);
    });
    for (var i = 0; i < nodes.length; i++) {
      for (var j = i + 1; j < nodes.length; j++) {
        var dx = Math.abs(Number(nodes[i].x || 0) - Number(nodes[j].x || 0));
        var dy = Math.abs(Number(nodes[i].y || 0) - Number(nodes[j].y || 0));
        if (dx < 105 && dy < 52) overlaps.push([nodes[i], nodes[j]]);
      }
    }
    var missingTypes = Object.keys(typeCounts).filter(function (t) { return typeCounts[t] === 0; });
    return {
      totalNodes: nodes.length,
      totalCharacters: (characters || []).length,
      typeCounts: typeCounts,
      missingTypes: missingTypes,
      orphans: orphans,
      missingQuote: missingQuote,
      overlaps: overlaps
    };
  }

  function buildDefsMarkup() {
    return (
      '<defs>' +
        '<pattern id="vf-dot-minor" width="22" height="22" patternUnits="userSpaceOnUse">' +
          '<circle cx="2" cy="2" r="0.9" fill="var(--border-subtle)" fill-opacity="0.7" />' +
        '</pattern>' +
        '<pattern id="vf-dot-major" width="110" height="110" patternUnits="userSpaceOnUse">' +
          '<rect width="110" height="110" fill="url(#vf-dot-minor)" />' +
          '<circle cx="2" cy="2" r="1.5" fill="var(--border-strong)" fill-opacity="0.55" />' +
        '</pattern>' +
        '<linearGradient id="vf-grad-character" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#FFF7ED" />' +
          '<stop offset="100%" stop-color="#FFEDD5" />' +
        '</linearGradient>' +
        '<linearGradient id="vf-grad-event" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#ECFDF5" />' +
          '<stop offset="100%" stop-color="#D1FAE5" />' +
        '</linearGradient>' +
        '<linearGradient id="vf-grad-detail" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#FFFBEB" />' +
          '<stop offset="100%" stop-color="#FEF3C7" />' +
        '</linearGradient>' +
        '<linearGradient id="vf-grad-theme" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#EEF2FF" />' +
          '<stop offset="100%" stop-color="#E0E7FF" />' +
        '</linearGradient>' +
        '<filter id="vf-node-shadow" x="-30%" y="-30%" width="160%" height="160%">' +
          '<feDropShadow dx="0" dy="3" stdDeviation="3.5" flood-color="rgba(15, 23, 42, 0.16)" />' +
        '</filter>' +
        '<filter id="vf-node-glow" x="-45%" y="-45%" width="190%" height="190%">' +
          '<feGaussianBlur stdDeviation="4.5" result="blur" />' +
          '<feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>' +
        '</filter>' +
        Object.keys(REL_META).map(function (k) {
          var rm = REL_META[k];
          return (
            '<marker id="vf-arrow-' + k + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">' +
              '<path d="M 0 1 L 10 5 L 0 9 z" fill="' + rm.color + '" />' +
            '</marker>'
          );
        }).join('') +
      '</defs>'
    );
  }

  function mount(container, options) {
    if (!container) return null;
    var opts = Object.assign({
      workId: null,
      role: 'student',
      editable: false,
      auditMode: false,
      readOnly: false,
      showDetailPanel: true,
      onSelectNode: null,
      onNodesChange: null,
      onAuditReport: null,
      getUserId: null,
      outlineHrefBuilder: null
    }, options || {});

    var state = {
      workId: opts.workId,
      work: null,
      nodes: [],
      characters: [],
      layoutMode: 'flow', // 'flow' | 'radial' | 'tree'
      activeFilters: { character: true, event: true, detail: true, theme: true },
      selectedNodeId: null,
      hoverNodeId: null,
      bfsActive: false,
      bfsOrder: {},
      dragMode: false,
      dirtyPositions: {},
      playing: false,
      playIdx: -1,
      playTimer: null,
      animFrame: null,
      currentPos: {},
      vb: { x: 0, y: 0, w: BASE_W, h: BASE_H },
      destroyed: false
    };

    var uidFn = typeof opts.getUserId === 'function' ? opts.getUserId : function () {
      var u = global.VanFlowAuth && global.VanFlowAuth.getCurrentUser ? global.VanFlowAuth.getCurrentUser() : null;
      return u ? u.id : 'guest';
    };

    function userLayoutKey(workId) {
      return 'vanflow_svg_layout_' + uidFn() + '_' + workId;
    }

    function loadUserPositions(workId) {
      if (opts.role !== 'student' || !workId) return {};
      try {
        var raw = global.localStorage.getItem(userLayoutKey(workId));
        return raw ? JSON.parse(raw) : {};
      } catch (_) {
        return {};
      }
    }

    function saveUserPositions(workId, map) {
      if (opts.role !== 'student' || !workId) return;
      try {
        global.localStorage.setItem(userLayoutKey(workId), JSON.stringify(map));
      } catch (_) {}
    }

    function clearUserPositions(workId) {
      if (!workId) return;
      try { global.localStorage.removeItem(userLayoutKey(workId)); } catch (_) {}
    }

    // Build Engine Shell DOM
    container.classList.add('vf-sme-root');
    container.innerHTML =
      '<div class="vf-sme-toolbar">' +
        '<div class="vf-sme-primary-tools">' +
          '<button type="button" class="btn btn-primary btn-sm vf-sme-btn" data-sme="play" title="Phát diễn biến (Enter)">Phát</button>' +
          '<button type="button" class="btn btn-outline btn-sm vf-sme-btn" data-sme="fit" title="Vừa khung">Vừa khung</button>' +
          '<div class="vf-sme-zoom-group">' +
            '<button type="button" class="btn btn-outline btn-sm vf-sme-btn" data-sme="zoom-out" title="Thu nhỏ (-)">&minus;</button>' +
            '<button type="button" class="btn btn-outline btn-sm vf-sme-btn" data-sme="zoom-in" title="Phóng to (+)">+</button>' +
          '</div>' +
          '<button type="button" class="btn btn-outline btn-sm vf-sme-btn" data-sme="fullscreen" title="Toàn màn hình">Toàn màn hình</button>' +
        '</div>' +
        '<div class="vf-sme-secondary-inline">' +
          '<div class="vf-sme-layout-pills" role="group" aria-label="Chế độ bố cục">' +
            '<button type="button" class="btn btn-secondary btn-sm vf-sme-layout-btn is-active" data-layout="flow">Dòng chảy</button>' +
            '<button type="button" class="btn btn-outline btn-sm vf-sme-layout-btn" data-layout="radial">Chòm sao</button>' +
            '<button type="button" class="btn btn-outline btn-sm vf-sme-layout-btn" data-layout="tree">Cây luận điểm</button>' +
          '</div>' +
          '<button type="button" class="btn btn-outline btn-sm vf-sme-btn" data-sme="bfs">Lần theo chuỗi</button>' +
          (!opts.readOnly ? '<button type="button" class="btn btn-outline btn-sm vf-sme-btn" data-sme="drag">Kéo node</button>' : '') +
          (opts.editable ? '<button type="button" class="btn btn-secondary btn-sm vf-sme-btn" data-sme="save-layout" hidden>Lưu bố cục SVG chung</button>' : '') +
          (opts.role === 'student' ? '<button type="button" class="btn btn-ghost btn-sm vf-sme-btn" data-sme="reset-layout" title="Khôi phục bố cục chuẩn Giáo viên">Về bố cục chuẩn</button>' : '') +
          '<button type="button" class="btn btn-outline btn-sm vf-sme-btn" data-sme="export-svg">Xuất SVG</button>' +
          '<button type="button" class="btn btn-outline btn-sm vf-sme-btn" data-sme="export-png">Xuất PNG</button>' +
        '</div>' +
        '<details class="vf-sme-more-details">' +
          '<summary class="btn btn-outline btn-sm">Công cụ</summary>' +
          '<div class="vf-sme-more-menu">' +
            '<button type="button" class="btn btn-outline btn-sm" data-layout="flow">Dòng chảy mạch truyện</button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-layout="radial">Chòm sao nhân vật</button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-layout="tree">Cây luận điểm</button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-sme="bfs">Lần theo chuỗi (BFS)</button>' +
            (!opts.readOnly ? '<button type="button" class="btn btn-outline btn-sm" data-sme="drag">Kéo sắp xếp node</button>' : '') +
            (opts.editable ? '<button type="button" class="btn btn-secondary btn-sm" data-sme="save-layout-m">Lưu bố cục chung</button>' : '') +
            (opts.role === 'student' ? '<button type="button" class="btn btn-ghost btn-sm" data-sme="reset-layout">Về bố cục chuẩn GV</button>' : '') +
            '<button type="button" class="btn btn-outline btn-sm" data-sme="export-svg">Xuất SVG</button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-sme="export-png">Xuất PNG (2x)</button>' +
          '</div>' +
        '</details>' +
      '</div>' +
      '<div class="vf-sme-legend-bar" aria-label="Bộ lọc và chú giải">' +
        '<div class="vf-sme-legend-nodes">' +
          Object.keys(NODE_META).map(function (k) {
            return '<button type="button" class="vf-sme-chip is-active" data-filter-type="' + k + '"><span class="vf-sme-dot vf-sme-dot-' + k + '"></span>' + NODE_META[k].label + '</button>';
          }).join('') +
        '</div>' +
        '<div class="vf-sme-legend-rels">' +
          Object.keys(REL_META).map(function (k) {
            return '<span class="vf-sme-rel-key"><span class="vf-sme-line vf-sme-line-' + k + '"></span>' + REL_META[k].label + '</span>';
          }).join('') +
        '</div>' +
      '</div>' +
      (opts.auditMode ? '<div class="vf-sme-audit-bar" data-sme="audit-bar"></div>' : '') +
      '<div class="vf-sme-stage" data-sme="stage" tabindex="0">' +
        '<svg class="vf-sme-svg" data-sme="svg" viewBox="0 0 ' + BASE_W + ' ' + BASE_H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Sơ đồ SVG tri thức văn học"></svg>' +
        '<div class="vf-sme-step-pill" data-sme="step-pill" hidden></div>' +
        '<div class="vf-sme-minimap" data-sme="minimap" aria-hidden="true">' +
          '<svg viewBox="0 0 ' + BASE_W + ' ' + BASE_H + '" data-sme="minimap-svg"></svg>' +
        '</div>' +
        '<div class="vf-sme-tooltip" data-sme="tooltip" hidden></div>' +
        '<div class="vf-sme-empty" data-sme="empty" hidden>' +
          '<p>Không có node nào khớp bộ lọc hiện tại.</p>' +
          '<button type="button" class="btn btn-primary btn-sm" data-sme="reset-filters">Đặt lại bộ lọc</button>' +
        '</div>' +
      '</div>' +
      (opts.showDetailPanel ? '<div class="vf-sme-detail" data-sme="detail"><p class="page-desc">Nhấn vào một node trên sơ đồ để xem mô tả, dẫn chứng và các liên kết nhân quả.</p></div>' : '');

    var stageEl = container.querySelector('[data-sme="stage"]');
    var svgEl = container.querySelector('[data-sme="svg"]');
    var minimapSvg = container.querySelector('[data-sme="minimap-svg"]');
    var tooltipEl = container.querySelector('[data-sme="tooltip"]');
    var detailEl = container.querySelector('[data-sme="detail"]');
    var emptyEl = container.querySelector('[data-sme="empty"]');
    var stepPillEl = container.querySelector('[data-sme="step-pill"]');
    var auditBarEl = container.querySelector('[data-sme="audit-bar"]');
    var playBtn = container.querySelector('[data-sme="play"]');
    var saveLayoutBtn = container.querySelector('[data-sme="save-layout"]');

    function getVisibleNodes() {
      return state.nodes.filter(function (n) { return state.activeFilters[n.type] !== false; });
    }

    function applyViewBox() {
      svgEl.setAttribute('viewBox', state.vb.x.toFixed(1) + ' ' + state.vb.y.toFixed(1) + ' ' + state.vb.w.toFixed(1) + ' ' + state.vb.h.toFixed(1));
      renderMinimapViewport();
    }

    function fitToNodes(nodesToFit, padX, padY) {
      var list = nodesToFit && nodesToFit.length ? nodesToFit : getVisibleNodes();
      if (!list.length) {
        state.vb = { x: 0, y: 0, w: BASE_W, h: BASE_H };
        applyViewBox();
        return;
      }
      var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      list.forEach(function (n) {
        var p = state.currentPos[n.id] || { x: Number(n.x || BASE_W / 2), y: Number(n.y || BASE_H / 2) };
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minY = Math.min(minY, p.y);
        maxY = Math.max(maxY, p.y);
      });
      var px = padX != null ? padX : 115;
      var py = padY != null ? padY : 95;
      var bw = Math.max(460, (maxX - minX) + px * 2);
      var bh = Math.max(290, (maxY - minY) + py * 2);
      var targetAspect = BASE_W / BASE_H;
      if (bw / bh > targetAspect) {
        bh = bw / targetAspect;
      } else {
        bw = bh * targetAspect;
      }
      var cx = (minX + maxX) / 2;
      var cy = (minY + maxY) / 2;
      state.vb = { x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh };
      applyViewBox();
    }

    function flyCameraTo(cx, cy, targetW) {
      var startVb = Object.assign({}, state.vb);
      var w = Math.max(BASE_W / MAX_ZOOM, Math.min(BASE_W / MIN_ZOOM, targetW || startVb.w));
      var h = w * (BASE_H / BASE_W);
      var endVb = { x: cx - w / 2, y: cy - h / 2, w: w, h: h };
      var startT = performance.now();
      var dur = 360;
      function step(now) {
        if (state.destroyed) return;
        var t = Math.min(1, (now - startT) / dur);
        var ease = 1 - Math.pow(1 - t, 3);
        state.vb.x = startVb.x + (endVb.x - startVb.x) * ease;
        state.vb.y = startVb.y + (endVb.y - startVb.y) * ease;
        state.vb.w = startVb.w + (endVb.w - startVb.w) * ease;
        state.vb.h = startVb.h + (endVb.h - startVb.h) * ease;
        applyViewBox();
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    function zoomBy(factor, anchorClientX, anchorClientY) {
      var nextW = Math.max(BASE_W / MAX_ZOOM, Math.min(BASE_W / MIN_ZOOM, state.vb.w * factor));
      var ratio = nextW / state.vb.w;
      var nextH = state.vb.h * ratio;
      var rect = svgEl.getBoundingClientRect();
      var fx = anchorClientX != null ? (anchorClientX - rect.left) / Math.max(1, rect.width) : 0.5;
      var fy = anchorClientY != null ? (anchorClientY - rect.top) / Math.max(1, rect.height) : 0.5;
      var worldX = state.vb.x + fx * state.vb.w;
      var worldY = state.vb.y + fy * state.vb.h;
      state.vb.x = worldX - fx * nextW;
      state.vb.y = worldY - fy * nextH;
      state.vb.w = nextW;
      state.vb.h = nextH;
      applyViewBox();
    }

    function computeBfsChain(startId) {
      var order = {};
      if (!startId) return order;
      var byId = {};
      state.nodes.forEach(function (n) { byId[n.id] = n; });
      var visited = {};
      visited[startId] = true;
      var queue = [startId];
      var seq = 1;
      while (queue.length) {
        var cur = queue.shift();
        var nd = byId[cur];
        if (!nd) continue;
        (nd.connections || []).forEach(function (c) {
          if (!c || !byId[c.targetId]) return;
          var key = cur + '->' + c.targetId;
          if (!order[key]) {
            order[key] = seq++;
          }
          if (!visited[c.targetId]) {
            visited[c.targetId] = true;
            queue.push(c.targetId);
          }
        });
      }
      return order;
    }

    function renderMinimapViewport() {
      if (!minimapSvg) return;
      var vp = minimapSvg.querySelector('[data-mm-vp]');
      if (!vp) return;
      vp.setAttribute('x', state.vb.x.toFixed(1));
      vp.setAttribute('y', state.vb.y.toFixed(1));
      vp.setAttribute('width', state.vb.w.toFixed(1));
      vp.setAttribute('height', state.vb.h.toFixed(1));
    }

    function renderMinimap(visNodes, edges) {
      if (!minimapSvg) return;
      var edgeHtml = edges.map(function (e) {
        var p0 = state.currentPos[e.src];
        var p1 = state.currentPos[e.dst];
        if (!p0 || !p1) return '';
        return '<line x1="' + p0.x + '" y1="' + p0.y + '" x2="' + p1.x + '" y2="' + p1.y + '" stroke="var(--border-strong)" stroke-width="5" stroke-opacity="0.45" />';
      }).join('');
      var dotHtml = visNodes.map(function (n) {
        var p = state.currentPos[n.id];
        if (!p) return '';
        var col = (NODE_META[n.type] || NODE_META.event).color;
        return '<circle cx="' + p.x + '" cy="' + p.y + '" r="18" fill="' + col + '" />';
      }).join('');
      minimapSvg.innerHTML = edgeHtml + dotHtml +
        '<rect data-mm-vp x="' + state.vb.x + '" y="' + state.vb.y + '" width="' + state.vb.w + '" height="' + state.vb.h + '" fill="rgba(15,118,110,0.12)" stroke="var(--accent-secondary)" stroke-width="10" rx="12" />';
    }

    function renderAuditBar() {
      if (!auditBarEl) return;
      var rep = computeAuditReport(state.nodes, state.characters);
      if (typeof opts.onAuditReport === 'function') opts.onAuditReport(rep);
      var statusCls = (rep.orphans.length || rep.missingQuote.length || rep.overlaps.length || rep.missingTypes.length) ? 'badge-warning' : 'badge-graded';
      var statusTxt = statusCls === 'badge-graded' ? 'Đạt chuẩn SVG' : 'Cần rà soát';
      auditBarEl.innerHTML =
        '<span class="badge ' + statusCls + '">' + statusTxt + '</span>' +
        '<span class="vf-sme-audit-item"><strong>' + rep.totalNodes + '</strong> node • <strong>' + rep.totalCharacters + '</strong> nhân vật</span>' +
        '<span class="vf-sme-audit-item">Thiếu loại: <strong>' + (rep.missingTypes.length ? rep.missingTypes.map(function (t) { return NODE_META[t].label; }).join(', ') : 'Không') + '</strong></span>' +
        '<span class="vf-sme-audit-item">Mồ côi: <strong>' + rep.orphans.length + '</strong></span>' +
        '<span class="vf-sme-audit-item">Thiếu trích dẫn: <strong>' + rep.missingQuote.length + '</strong></span>' +
        '<span class="vf-sme-audit-item">Chồng tọa độ: <strong>' + rep.overlaps.length + '</strong></span>';
    }

    function renderBackgroundLayer(visNodes) {
      if (state.layoutMode === 'radial') {
        var cx = BASE_W / 2, cy = BASE_H / 2;
        return (
          '<ellipse cx="' + cx + '" cy="' + cy + '" rx="214" ry="136" fill="none" stroke="var(--border-strong)" stroke-opacity="0.35" stroke-dasharray="6 6" />' +
          '<ellipse cx="' + cx + '" cy="' + cy + '" rx="338" ry="200" fill="none" stroke="var(--border-strong)" stroke-opacity="0.28" stroke-dasharray="4 7" />' +
          '<text x="' + cx + '" y="' + (cy - 144) + '" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="600">Quỹ đạo trực tiếp</text>' +
          '<text x="' + cx + '" y="' + (cy - 208) + '" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="600">Quỹ đạo mở rộng</text>'
        );
      }
      if (state.layoutMode === 'tree') {
        return (
          '<text x="24" y="54" fill="var(--text-muted)" font-size="11" font-weight="700">TẦNG 1 • CHỦ ĐỀ CỐT LÕI</text>' +
          '<line x1="24" y1="62" x2="' + (BASE_W - 24) + '" y2="62" stroke="var(--border-subtle)" stroke-dasharray="4 6" />' +
          '<text x="24" y="204" fill="var(--text-muted)" font-size="11" font-weight="700">TẦNG 2 • NHÂN VẬT &amp; BIẾN CỐ</text>' +
          '<line x1="24" y1="212" x2="' + (BASE_W - 24) + '" y2="212" stroke="var(--border-subtle)" stroke-dasharray="4 6" />' +
          '<text x="24" y="340" fill="var(--text-muted)" font-size="11" font-weight="700">TẦNG 3 • CHI TIẾT &amp; DẪN CHỨNG</text>' +
          '<line x1="24" y1="348" x2="' + (BASE_W - 24) + '" y2="348" stroke="var(--border-subtle)" stroke-dasharray="4 6" />'
        );
      }
      // Flow mode: 4 stage bands + clickable headers + Emotional Arc Curve + timeline
      var stageNodes = [[], [], [], []];
      visNodes.forEach(function (n, idx) {
        stageNodes[inferStageIndex(n, idx, visNodes.length)].push(n);
      });
      var bandsHtml = STAGE_DEFS.map(function (st, i) {
        var fillAlpha = i % 2 === 0 ? '0.035' : '0.06';
        return (
          '<g class="vf-sme-stage-band" data-stage-idx="' + i + '">' +
            '<rect x="' + st.x + '" y="16" width="' + st.w + '" height="' + (BASE_H - 54) + '" rx="14" fill="var(--accent-secondary)" fill-opacity="' + fillAlpha + '" stroke="var(--border-subtle)" stroke-dasharray="4 6" />' +
            '<g class="vf-sme-stage-pill" data-stage-fly="' + i + '" transform="translate(' + (st.x + st.w / 2) + ', 36)">' +
              '<rect x="-56" y="-12" width="112" height="24" rx="12" fill="var(--bg-surface)" stroke="var(--border-strong)" stroke-width="1" />' +
              '<text text-anchor="middle" y="4" fill="var(--text-secondary)" font-size="11" font-weight="700">' + esc(st.label) + '</text>' +
            '</g>' +
          '</g>'
        );
      }).join('');

      // Emotional Arc Curve connecting ordered nodes
      var ordered = visNodes.slice().sort(function (a, b) {
        return (state.currentPos[a.id] ? state.currentPos[a.id].x : 0) - (state.currentPos[b.id] ? state.currentPos[b.id].x : 0);
      });
      var arcHtml = '';
      if (ordered.length >= 2) {
        var pts = ordered.map(function (n, idx) {
          var p = state.currentPos[n.id] || { x: 100 + idx * 200, y: 230 };
          var tension = n.type === 'event' ? -35 : (n.type === 'theme' ? -20 : 10);
          return { x: p.x, y: Math.max(85, Math.min(BASE_H - 85, p.y + tension)) };
        });
        var d = 'M ' + pts[0].x + ' ' + pts[0].y;
        for (var k = 1; k < pts.length; k++) {
          var cxMid = (pts[k - 1].x + pts[k].x) / 2;
          d += ' C ' + cxMid + ' ' + pts[k - 1].y + ', ' + cxMid + ' ' + pts[k].y + ', ' + pts[k].x + ' ' + pts[k].y;
        }
        arcHtml = '<path d="' + d + '" fill="none" stroke="var(--accent-primary)" stroke-opacity="0.22" stroke-width="3" stroke-linecap="round" />';
      }

      var axisHtml =
        '<line x1="36" y1="' + (BASE_H - 22) + '" x2="' + (BASE_W - 36) + '" y2="' + (BASE_H - 22) + '" stroke="var(--border-strong)" stroke-width="1.5" />' +
        '<text x="' + (BASE_W / 2) + '" y="' + (BASE_H - 6) + '" text-anchor="middle" fill="var(--text-muted)" font-size="10.5" font-weight="600">Trục mạch truyện &amp; cường độ cảm xúc</text>';

      return bandsHtml + arcHtml + axisHtml;
    }

    function renderSvg() {
      if (state.destroyed) return;
      var visNodes = getVisibleNodes();
      if (!visNodes.length) {
        svgEl.innerHTML = '';
        if (emptyEl) emptyEl.hidden = false;
        renderAuditBar();
        return;
      }
      if (emptyEl) emptyEl.hidden = true;

      var visSet = {};
      visNodes.forEach(function (n) { visSet[n.id] = true; });
      var edges = computeEdges(visNodes).filter(function (e) { return visSet[e.src] && visSet[e.dst]; });
      var deg = computeDegreeMaps(visNodes);
      var focusId = state.hoverNodeId || state.selectedNodeId;
      var connectedSet = {};
      if (state.bfsActive && state.selectedNodeId) {
        connectedSet[state.selectedNodeId] = true;
        Object.keys(state.bfsOrder).forEach(function (k) {
          var parts = k.split('->');
          connectedSet[parts[0]] = true;
          connectedSet[parts[1]] = true;
        });
      } else if (focusId) {
        connectedSet[focusId] = true;
        edges.forEach(function (e) {
          if (e.src === focusId) connectedSet[e.dst] = true;
          if (e.dst === focusId) connectedSet[e.src] = true;
        });
      }

      var hasFocus = Boolean(focusId || (state.bfsActive && state.selectedNodeId));

      var edgesHtml = edges.map(function (e) {
        var pSrc = state.currentPos[e.src];
        var pDst = state.currentPos[e.dst];
        if (!pSrc || !pDst) return '';
        var rm = REL_META[e.relationType] || REL_META.cause;
        var geom = computeEdgeGeometry(pSrc, pDst, e.pairIdx, e.pairTotal);
        var bfsKey = e.src + '->' + e.dst;
        var bfsNum = state.bfsActive ? state.bfsOrder[bfsKey] : 0;
        var isLit = state.bfsActive ? Boolean(bfsNum) : (focusId && (e.src === focusId || e.dst === focusId));
        var op = hasFocus ? (isLit ? 1 : 0.16) : 0.85;
        var dashAttr = rm.dash ? ' stroke-dasharray="' + rm.dash + '"' : '';
        var flowCls = isLit ? ' is-flowing' : '';
        var lbl = String(e.relationLabel || '').trim();
        var lblW = Math.min(138, Math.max(46, lbl.length * 6.4 + 16));
        var lblShort = lbl.length > 21 ? lbl.slice(0, 20) + '…' : lbl;

        return (
          '<g class="vf-sme-edge' + flowCls + '" data-edge-id="' + esc(e.id) + '" data-edge-src="' + esc(e.src) + '" data-edge-dst="' + esc(e.dst) + '" opacity="' + op + '">' +
            '<path d="' + geom.d + '" fill="none" stroke="transparent" stroke-width="14" />' +
            '<path class="vf-sme-edge-path" d="' + geom.d + '" fill="none" stroke="' + rm.color + '" stroke-width="' + (isLit ? 2.6 : 1.8) + '"' + dashAttr + ' marker-end="url(#vf-arrow-' + rm.marker + ')" />' +
            (lbl
              ? '<g transform="translate(' + geom.mid.x.toFixed(1) + ',' + geom.mid.y.toFixed(1) + ')">' +
                  '<rect x="' + (-lblW / 2).toFixed(1) + '" y="-10" width="' + lblW.toFixed(1) + '" height="20" rx="10" fill="var(--bg-surface)" fill-opacity="0.92" stroke="' + rm.color + '" stroke-opacity="0.55" stroke-width="1" />' +
                  '<text text-anchor="middle" y="3.5" fill="var(--text-secondary)" font-size="9.5" font-weight="600">' + esc(lblShort) + '</text>' +
                '</g>'
              : '') +
            (bfsNum
              ? '<g transform="translate(' + (geom.mid.x - (lbl ? lblW / 2 + 10 : 0)).toFixed(1) + ',' + geom.mid.y.toFixed(1) + ')">' +
                  '<circle r="9.5" fill="var(--accent-primary)" stroke="var(--bg-surface)" stroke-width="1.5" />' +
                  '<text text-anchor="middle" y="3.5" fill="#FFFFFF" font-size="9.5" font-weight="700">' + bfsNum + '</text>' +
                '</g>'
              : '') +
          '</g>'
        );
      }).join('');

      var nodesHtml = visNodes.map(function (n) {
        var p = state.currentPos[n.id] || { x: BASE_W / 2, y: BASE_H / 2 };
        var isSel = n.id === state.selectedNodeId;
        var isLit = !hasFocus || Boolean(connectedSet[n.id]);
        var op = isLit ? 1 : 0.18;
        var lines = wrapLines(n.label, 18, 2);
        var boxW = Math.min(148, Math.max(84, Math.max.apply(null, lines.map(function (l) { return l.length; })) * 6.8 + 18));
        var boxH = lines.length * 14 + 8;
        var labelY = n.type === 'detail' ? 32 : (n.type === 'theme' ? 36 : 42);
        var filterAttr = isSel ? ' filter="url(#vf-node-glow)"' : '';

        return (
          '<g class="vf-sme-node' + (isSel ? ' is-selected' : '') + (state.dragMode ? ' is-draggable' : '') + '" data-node-id="' + esc(n.id) + '" transform="translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ')" opacity="' + op + '"' + filterAttr + '>' +
            buildNodeShapeMarkup(n, deg.totalDeg[n.id] || 0) +
            '<g transform="translate(0,' + labelY + ')">' +
              '<rect x="' + (-boxW / 2).toFixed(1) + '" y="-10" width="' + boxW.toFixed(1) + '" height="' + boxH + '" rx="8" fill="var(--bg-surface)" fill-opacity="0.93" stroke="' + (isSel ? 'var(--accent-primary)' : 'var(--border-subtle)') + '" stroke-width="' + (isSel ? 1.5 : 1) + '" />' +
              '<text text-anchor="middle" fill="var(--text-primary)" font-size="11" font-weight="700">' +
                lines.map(function (ln, li) {
                  return '<tspan x="0" dy="' + (li === 0 ? 3 : 13.5) + '">' + esc(ln) + '</tspan>';
                }).join('') +
              '</text>' +
            '</g>' +
          '</g>'
        );
      }).join('');

      svgEl.innerHTML =
        buildDefsMarkup() +
        '<rect x="-1200" y="-800" width="3600" height="2200" fill="var(--bg-surface-alt)" />' +
        '<rect x="-1200" y="-800" width="3600" height="2200" fill="url(#vf-dot-major)" />' +
        renderBackgroundLayer(visNodes) +
        '<g class="vf-sme-edges-layer">' + edgesHtml + '</g>' +
        '<g class="vf-sme-nodes-layer">' + nodesHtml + '</g>';

      renderMinimap(visNodes, edges);
      renderAuditBar();
      bindSvgNodeEvents(visNodes, edges);
    }

    function showTooltip(ev, htmlContent) {
      if (!tooltipEl) return;
      tooltipEl.innerHTML = htmlContent;
      tooltipEl.hidden = false;
      var isMobile = global.innerWidth <= 768;
      tooltipEl.classList.toggle('is-mobile-sheet', isMobile);
      if (isMobile) {
        tooltipEl.style.left = '';
        tooltipEl.style.top = '';
        var closeBtn = tooltipEl.querySelector('[data-tt-close]');
        if (closeBtn) closeBtn.onclick = function () { tooltipEl.hidden = true; };
        var jumpBtn = tooltipEl.querySelector('[data-tt-detail]');
        if (jumpBtn && detailEl) {
          jumpBtn.onclick = function () {
            tooltipEl.hidden = true;
            detailEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          };
        }
        return;
      }
      if (!ev) return;
      var rect = stageEl.getBoundingClientRect();
      var ttW = tooltipEl.offsetWidth || 250;
      var ttH = tooltipEl.offsetHeight || 100;
      var x = (ev.clientX - rect.left) + 14;
      var y = (ev.clientY - rect.top) + 14;
      if (x + ttW > rect.width - 8) x = Math.max(8, (ev.clientX - rect.left) - ttW - 14);
      if (y + ttH > rect.height - 8) y = Math.max(8, (ev.clientY - rect.top) - ttH - 14);
      tooltipEl.style.left = Math.max(8, x).toFixed(0) + 'px';
      tooltipEl.style.top = Math.max(8, y).toFixed(0) + 'px';
    }

    function hideTooltip() {
      if (tooltipEl) tooltipEl.hidden = true;
    }

    function renderDetail(node) {
      if (!detailEl) return;
      if (!node) {
        detailEl.innerHTML = '<p class="page-desc">Nhấn vào một node trên sơ đồ để xem mô tả, dẫn chứng và các liên kết nhân quả.</p>';
        return;
      }
      var meta = NODE_META[node.type] || NODE_META.event;
      var byId = {};
      state.nodes.forEach(function (n) { byId[n.id] = n; });
      var incoming = [];
      state.nodes.forEach(function (n) {
        (n.connections || []).forEach(function (c) {
          if (c && c.targetId === node.id) incoming.push({ node: n, label: c.relationLabel || '' });
        });
      });
      var outgoing = (node.connections || []).map(function (c) {
        return byId[c.targetId] ? { node: byId[c.targetId], label: c.relationLabel || '' } : null;
      }).filter(Boolean);

      var outlineBtn = '';
      if (opts.role === 'student') {
        var href = typeof opts.outlineHrefBuilder === 'function'
          ? opts.outlineHrefBuilder(state.workId, node.id)
          : ('./student-outline.html?workId=' + encodeURIComponent(state.workId || '') + '&nodeId=' + encodeURIComponent(node.id));
        outlineBtn = '<a class="btn btn-primary btn-sm" href="' + esc(href) + '">Đưa vào dàn ý &rarr;</a>';
      }

      detailEl.innerHTML =
        '<div class="vf-sme-detail-head">' +
          '<div>' +
            '<strong>' + esc(node.label) + '</strong>' +
            '<div class="vf-sme-detail-badges">' +
              '<span class="badge badge-info">' + esc(meta.label) + '</span>' +
              (node.stage ? '<span class="badge badge-submitted">' + esc(node.stage) + '</span>' : '') +
              (node.mode ? '<span class="badge badge-empty">' + esc(node.mode) + '</span>' : '') +
            '</div>' +
          '</div>' +
          outlineBtn +
        '</div>' +
        '<p class="vf-sme-detail-desc">' + esc(node.detail || 'Chưa có mô tả chi tiết.') + '</p>' +
        (node.quoteRef ? '<blockquote class="vf-sme-detail-quote">“' + esc(node.quoteRef) + '”</blockquote>' : '') +
        '<div class="vf-sme-detail-links">' +
          (incoming.length
            ? '<div class="vf-sme-link-row"><span class="vf-sme-link-lbl">Đầu vào &larr;</span>' +
              incoming.map(function (item) {
                return '<button type="button" class="vf-sme-nav-chip" data-jump-node="' + esc(item.node.id) + '">' + esc(item.node.label) + '</button>';
              }).join('') + '</div>'
            : '') +
          (outgoing.length
            ? '<div class="vf-sme-link-row"><span class="vf-sme-link-lbl">Đầu ra &rarr;</span>' +
              outgoing.map(function (item) {
                return '<button type="button" class="vf-sme-nav-chip" data-jump-node="' + esc(item.node.id) + '">' + esc(item.node.label) + '</button>';
              }).join('') + '</div>'
            : '') +
        '</div>';

      detailEl.querySelectorAll('[data-jump-node]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          selectNode(btn.getAttribute('data-jump-node'), { center: true, notify: true });
        });
      });
    }

    function selectNode(nodeId, selectOpts) {
      var so = selectOpts || {};
      var nd = state.nodes.find(function (n) { return n.id === nodeId; });
      state.selectedNodeId = nd ? nd.id : null;
      if (state.bfsActive && state.selectedNodeId) {
        state.bfsOrder = computeBfsChain(state.selectedNodeId);
      } else {
        state.bfsOrder = {};
      }
      renderSvg();
      renderDetail(nd);
      if (nd && so.center && state.currentPos[nd.id]) {
        flyCameraTo(state.currentPos[nd.id].x, state.currentPos[nd.id].y, Math.min(state.vb.w, 860));
      }
      if (nd && so.notify !== false && typeof opts.onSelectNode === 'function') {
        opts.onSelectNode(nd);
      }
    }

    function clientToSvg(clientX, clientY) {
      var pt = svgEl.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      var ctm = svgEl.getScreenCTM();
      if (!ctm) return { x: 0, y: 0 };
      var transformed = pt.matrixTransform(ctm.inverse());
      return { x: transformed.x, y: transformed.y };
    }

    function stopWalkthrough() {
      state.playing = false;
      if (state.playTimer) {
        clearInterval(state.playTimer);
        state.playTimer = null;
      }
      if (playBtn) playBtn.textContent = 'Phát';
      if (stepPillEl) stepPillEl.hidden = true;
    }

    function startWalkthrough() {
      var ordered = getVisibleNodes().slice().sort(function (a, b) {
        return Number(a.stepOrder || 99) - Number(b.stepOrder || 99);
      });
      if (!ordered.length) return;
      state.playing = true;
      state.playIdx = 0;
      if (playBtn) playBtn.textContent = 'Tạm dừng';

      function showCurrent() {
        var nd = ordered[state.playIdx];
        if (!nd) return;
        selectNode(nd.id, { center: true, notify: true });
        if (stepPillEl) {
          stepPillEl.hidden = false;
          stepPillEl.textContent = 'Bước ' + (state.playIdx + 1) + '/' + ordered.length + ' • ' + nd.label;
        }
      }
      showCurrent();
      state.playTimer = setInterval(function () {
        if (!state.playing || state.destroyed) { stopWalkthrough(); return; }
        state.playIdx++;
        if (state.playIdx >= ordered.length) {
          stopWalkthrough();
          return;
        }
        showCurrent();
      }, 2500);
    }

    function animateToLayout(nextMode) {
      if (state.animFrame) cancelAnimationFrame(state.animFrame);
      state.layoutMode = nextMode;
      container.querySelectorAll('[data-layout]').forEach(function (b) {
        var act = b.getAttribute('data-layout') === nextMode;
        b.classList.toggle('is-active', act);
        if (b.classList.contains('vf-sme-layout-btn')) {
          b.classList.toggle('btn-secondary', act);
          b.classList.toggle('btn-outline', !act);
        }
      });
      var startPos = {};
      state.nodes.forEach(function (n) {
        var cur = state.currentPos[n.id] || { x: Number(n.x || BASE_W / 2), y: Number(n.y || BASE_H / 2) };
        startPos[n.id] = { x: cur.x, y: cur.y };
      });
      var targetPos = computeLayoutCoords(state.nodes, nextMode, nextMode === 'flow' ? loadUserPositions(state.workId) : null);
      var t0 = performance.now();
      var dur = 450;
      function frame(now) {
        if (state.destroyed) return;
        var t = Math.min(1, (now - t0) / dur);
        var ease = 1 - Math.pow(1 - t, 3);
        state.nodes.forEach(function (n) {
          var s = startPos[n.id] || { x: BASE_W / 2, y: BASE_H / 2 };
          var d = targetPos[n.id] || s;
          state.currentPos[n.id] = { x: s.x + (d.x - s.x) * ease, y: s.y + (d.y - s.y) * ease };
        });
        renderSvg();
        if (t < 1) {
          state.animFrame = requestAnimationFrame(frame);
        } else {
          state.animFrame = null;
          fitToNodes();
        }
      }
      state.animFrame = requestAnimationFrame(frame);
    }

    function bindSvgNodeEvents(visNodes, edges) {
      var byId = {};
      visNodes.forEach(function (n) { byId[n.id] = n; });

      svgEl.querySelectorAll('[data-stage-fly]').forEach(function (pill) {
        pill.addEventListener('click', function () {
          var idx = Number(pill.getAttribute('data-stage-fly'));
          var stDef = STAGE_DEFS[idx];
          if (stDef) flyCameraTo(stDef.x + stDef.w / 2, BASE_H / 2, 560);
        });
      });

      svgEl.querySelectorAll('.vf-sme-node').forEach(function (g) {
        var nid = g.getAttribute('data-node-id');
        var nd = byId[nid];
        if (!nd) return;

        g.addEventListener('mouseenter', function (ev) {
          if (global.innerWidth <= 768) return;
          state.hoverNodeId = nid;
          var meta = NODE_META[nd.type] || NODE_META.event;
          var desc = String(nd.detail || '');
          if (desc.length > 125) desc = desc.slice(0, 122) + '…';
          var qt = nd.quoteRef ? '“' + esc(String(nd.quoteRef).slice(0, 90)) + (nd.quoteRef.length > 90 ? '…' : '') + '”' : '';
          showTooltip(ev,
            '<div class="vf-svg-tt-title">' + esc(nd.label) + '</div>' +
            '<div class="vf-svg-tt-meta"><span class="badge badge-info">' + esc(meta.label) + '</span>' + (nd.stage ? '<span class="badge badge-empty">' + esc(nd.stage) + '</span>' : '') + '</div>' +
            (desc ? '<p class="vf-svg-tt-desc">' + esc(desc) + '</p>' : '') +
            (qt ? '<div class="vf-svg-tt-quote">' + qt + '</div>' : '')
          );
        });
        g.addEventListener('mousemove', function (ev) {
          if (global.innerWidth <= 768 || !tooltipEl || tooltipEl.hidden) return;
          var rect = stageEl.getBoundingClientRect();
          var ttW = tooltipEl.offsetWidth || 250;
          var ttH = tooltipEl.offsetHeight || 100;
          var x = (ev.clientX - rect.left) + 14;
          var y = (ev.clientY - rect.top) + 14;
          if (x + ttW > rect.width - 8) x = Math.max(8, (ev.clientX - rect.left) - ttW - 14);
          if (y + ttH > rect.height - 8) y = Math.max(8, (ev.clientY - rect.top) - ttH - 14);
          tooltipEl.style.left = Math.max(8, x).toFixed(0) + 'px';
          tooltipEl.style.top = Math.max(8, y).toFixed(0) + 'px';
        });
        g.addEventListener('mouseleave', function () {
          state.hoverNodeId = null;
          if (global.innerWidth > 768) hideTooltip();
        });
        g.addEventListener('click', function (ev) {
          if (draggingNode) return;
          ev.stopPropagation();
          stopWalkthrough();
          selectNode(nid, { center: false, notify: true });
          if (global.innerWidth <= 768) {
            var meta = NODE_META[nd.type] || NODE_META.event;
            showTooltip(null,
              '<div class="vf-sme-sheet-head"><strong>' + esc(nd.label) + '</strong><button type="button" class="vf-sme-sheet-x" data-tt-close>&times;</button></div>' +
              '<div class="vf-svg-tt-meta"><span class="badge badge-info">' + esc(meta.label) + '</span>' + (nd.stage ? '<span class="badge badge-empty">' + esc(nd.stage) + '</span>' : '') + '</div>' +
              '<p class="vf-svg-tt-desc">' + esc(String(nd.detail || '').slice(0, 120)) + '</p>' +
              '<button type="button" class="btn btn-primary btn-sm" data-tt-detail>Chi tiết &darr;</button>'
            );
          }
        });
      });

      svgEl.querySelectorAll('.vf-sme-edge').forEach(function (eg) {
        var src = byId[eg.getAttribute('data-edge-src')];
        var dst = byId[eg.getAttribute('data-edge-dst')];
        var edgeObj = edges.find(function (e) { return e.id === eg.getAttribute('data-edge-id'); });
        if (!src || !dst || !edgeObj) return;
        eg.addEventListener('mouseenter', function (ev) {
          if (global.innerWidth <= 768) return;
          var rm = REL_META[edgeObj.relationType] || REL_META.cause;
          showTooltip(ev,
            '<div class="vf-svg-tt-title">' + esc(src.label) + ' &rarr; ' + esc(dst.label) + '</div>' +
            '<div class="vf-svg-tt-meta"><span class="badge badge-info">' + esc(rm.label) + '</span></div>' +
            '<p class="vf-svg-tt-desc">' + esc(edgeObj.relationLabel || 'Liên kết diễn biến trong tác phẩm') + '</p>'
          );
        });
        eg.addEventListener('mouseleave', function () {
          if (global.innerWidth > 768) hideTooltip();
        });
      });
    }

    // Multi-touch Pointer Events (1-finger pan or node drag, 2-finger pinch zoom)
    var activePointers = new Map();
    var panStart = null;
    var lastPinchDist = 0;
    var draggingNode = null;
    var lastTapTime = 0;

    svgEl.addEventListener('pointerdown', function (ev) {
      stopWalkthrough();
      activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (activePointers.size === 2) {
        var pts = Array.from(activePointers.values());
        lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        panStart = null;
        draggingNode = null;
        return;
      }

      var now = Date.now();
      if (now - lastTapTime < 280 && ev.pointerType === 'touch') {
        lastTapTime = 0;
        var curZoom = BASE_W / state.vb.w;
        if (curZoom > 1.25) fitToNodes();
        else zoomBy(0.65, ev.clientX, ev.clientY);
        return;
      }
      lastTapTime = now;

      var nodeG = ev.target && ev.target.closest ? ev.target.closest('.vf-sme-node') : null;
      if (state.dragMode && nodeG) {
        var nid = nodeG.getAttribute('data-node-id');
        var svgPt = clientToSvg(ev.clientX, ev.clientY);
        var cur = state.currentPos[nid] || { x: svgPt.x, y: svgPt.y };
        draggingNode = { id: nid, ox: cur.x - svgPt.x, oy: cur.y - svgPt.y, moved: false };
        svgEl.setPointerCapture(ev.pointerId);
        return;
      }

      panStart = { x: ev.clientX, y: ev.clientY, vx: state.vb.x, vy: state.vb.y };
      svgEl.setPointerCapture(ev.pointerId);
    });

    svgEl.addEventListener('pointermove', function (ev) {
      if (!activePointers.has(ev.pointerId)) return;
      activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

      if (activePointers.size === 2) {
        var pts = Array.from(activePointers.values());
        var dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (lastPinchDist > 10 && dist > 10) {
          var midX = (pts[0].x + pts[1].x) / 2;
          var midY = (pts[0].y + pts[1].y) / 2;
          zoomBy(lastPinchDist / dist, midX, midY);
        }
        lastPinchDist = dist;
        return;
      }

      if (draggingNode) {
        var p = clientToSvg(ev.clientX, ev.clientY);
        var nx = Math.round(p.x + draggingNode.ox);
        var ny = Math.round(p.y + draggingNode.oy);
        state.currentPos[draggingNode.id] = { x: nx, y: ny };
        state.dirtyPositions[draggingNode.id] = { x: nx, y: ny };
        draggingNode.moved = true;
        renderSvg();
        return;
      }

      if (panStart) {
        var rect = svgEl.getBoundingClientRect();
        var scaleX = state.vb.w / Math.max(1, rect.width);
        var scaleY = state.vb.h / Math.max(1, rect.height);
        state.vb.x = panStart.vx - (ev.clientX - panStart.x) * scaleX;
        state.vb.y = panStart.vy - (ev.clientY - panStart.y) * scaleY;
        applyViewBox();
      }
    });

    function endPointer(ev) {
      activePointers.delete(ev.pointerId);
      if (activePointers.size < 2) lastPinchDist = 0;
      if (draggingNode && draggingNode.moved) {
        if (opts.role === 'student') {
          var saved = loadUserPositions(state.workId);
          saved[draggingNode.id] = state.currentPos[draggingNode.id];
          saveUserPositions(state.workId, saved);
        }
        if (opts.editable && saveLayoutBtn) {
          saveLayoutBtn.hidden = false;
        }
      }
      setTimeout(function () { draggingNode = null; }, 0);
      panStart = null;
    }
    svgEl.addEventListener('pointerup', endPointer);
    svgEl.addEventListener('pointercancel', endPointer);

    // Wheel zoom (preventDefault only inside SVG)
    svgEl.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      stopWalkthrough();
      zoomBy(ev.deltaY > 0 ? 1.12 : 0.89, ev.clientX, ev.clientY);
    }, { passive: false });

    // Export helpers
    function buildExportSvgString() {
      var clone = svgEl.cloneNode(true);
      clone.setAttribute('xmlns', SVG_NS);
      resolveCssVarsInClone(clone, stageEl);
      clone.setAttribute('width', '1200');
      clone.setAttribute('height', String(Math.round(1200 * (BASE_H / BASE_W))));
      return new XMLSerializer().serializeToString(clone);
    }

    function exportSvg() {
      var str = buildExportSvgString();
      var blob = new Blob([str], { type: 'image/svg+xml;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'vanflow-so-do-' + (state.workId || 'map') + '.svg';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }

    function exportPng() {
      var str = buildExportSvgString();
      var img = new Image();
      var url = URL.createObjectURL(new Blob([str], { type: 'image/svg+xml;charset=utf-8' }));
      img.onload = function () {
        var canvas = document.createElement('canvas');
        canvas.width = 2040;
        canvas.height = 920;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob(function (pngBlob) {
          if (!pngBlob) return;
          var dl = URL.createObjectURL(pngBlob);
          var a = document.createElement('a');
          a.href = dl;
          a.download = 'vanflow-so-do-' + (state.workId || 'map') + '.png';
          a.click();
          setTimeout(function () { URL.revokeObjectURL(dl); }, 1000);
        }, 'image/png');
      };
      img.src = url;
    }

    async function saveSharedLayout() {
      var ids = Object.keys(state.dirtyPositions);
      if (!ids.length || !global.VanFlowAPI) return;
      try {
        for (var i = 0; i < ids.length; i++) {
          var id = ids[i];
          var p = state.dirtyPositions[id];
          await global.VanFlowAPI.update('workNodes', id, { x: p.x, y: p.y });
          var nd = state.nodes.find(function (n) { return n.id === id; });
          if (nd) { nd.x = p.x; nd.y = p.y; }
        }
        state.dirtyPositions = {};
        if (saveLayoutBtn) saveLayoutBtn.hidden = true;
        global.dispatchEvent(new CustomEvent('vanflow:worknodes-updated', { detail: { workId: state.workId } }));
        if (global.VanFlowUI && global.VanFlowUI.toast) {
          global.VanFlowUI.toast('Đã lưu bố cục SVG chung cho toàn bộ tài khoản!', 'success');
        }
      } catch (err) {
        if (global.VanFlowUI && global.VanFlowUI.toast) {
          global.VanFlowUI.toast('Lỗi lưu bố cục SVG: ' + err.message, 'error');
        }
      }
    }

    // Bind toolbar buttons
    container.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('[data-sme],[data-layout],[data-filter-type]') : null;
      if (!btn) return;
      var more = container.querySelector('.vf-sme-more-details');
      if (btn.hasAttribute('data-layout')) {
        stopWalkthrough();
        animateToLayout(btn.getAttribute('data-layout'));
        if (more) more.open = false;
        return;
      }
      if (btn.hasAttribute('data-filter-type')) {
        var t = btn.getAttribute('data-filter-type');
        state.activeFilters[t] = state.activeFilters[t] === false;
        btn.classList.toggle('is-active', state.activeFilters[t] !== false);
        renderSvg();
        return;
      }
      var act = btn.getAttribute('data-sme');
      if (act === 'play') {
        if (state.playing) stopWalkthrough(); else startWalkthrough();
      } else if (act === 'fit') {
        fitToNodes();
      } else if (act === 'zoom-in') {
        zoomBy(0.8);
      } else if (act === 'zoom-out') {
        zoomBy(1.25);
      } else if (act === 'bfs') {
        state.bfsActive = !state.bfsActive;
        container.querySelectorAll('[data-sme="bfs"]').forEach(function (b) {
          b.classList.toggle('btn-secondary', state.bfsActive);
          b.classList.toggle('btn-outline', !state.bfsActive);
        });
        if (state.bfsActive && !state.selectedNodeId && state.nodes[0]) {
          state.selectedNodeId = state.nodes[0].id;
        }
        state.bfsOrder = state.bfsActive ? computeBfsChain(state.selectedNodeId) : {};
        renderSvg();
        if (more) more.open = false;
      } else if (act === 'drag') {
        state.dragMode = !state.dragMode;
        container.querySelectorAll('[data-sme="drag"]').forEach(function (b) {
          b.classList.toggle('btn-secondary', state.dragMode);
          b.classList.toggle('btn-outline', !state.dragMode);
        });
        renderSvg();
        if (more) more.open = false;
      } else if (act === 'save-layout' || act === 'save-layout-m') {
        saveSharedLayout();
        if (more) more.open = false;
      } else if (act === 'reset-layout') {
        clearUserPositions(state.workId);
        animateToLayout('flow');
        if (global.VanFlowUI && global.VanFlowUI.toast) global.VanFlowUI.toast('Đã khôi phục bố cục chuẩn của Giáo viên.', 'info');
        if (more) more.open = false;
      } else if (act === 'reset-filters') {
        Object.keys(state.activeFilters).forEach(function (k) { state.activeFilters[k] = true; });
        container.querySelectorAll('[data-filter-type]').forEach(function (c) { c.classList.add('is-active'); });
        renderSvg();
        fitToNodes();
      } else if (act === 'export-svg') {
        exportSvg();
        if (more) more.open = false;
      } else if (act === 'export-png') {
        exportPng();
        if (more) more.open = false;
      } else if (act === 'fullscreen') {
        var isFs = container.classList.toggle('is-fullscreen');
        if (isFs && container.requestFullscreen) {
          container.requestFullscreen().catch(function () {});
        } else if (!isFs && document.fullscreenElement === container && document.exitFullscreen) {
          document.exitFullscreen().catch(function () {});
        }
        setTimeout(fitToNodes, 120);
      }
    });

    // Keyboard shortcuts inside stage
    stageEl.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
        ev.preventDefault();
        var vis = getVisibleNodes();
        if (!vis.length) return;
        var curIdx = vis.findIndex(function (n) { return n.id === state.selectedNodeId; });
        var nextIdx = ev.key === 'ArrowRight'
          ? (curIdx + 1) % vis.length
          : (curIdx - 1 + vis.length) % vis.length;
        selectNode(vis[nextIdx].id, { center: true, notify: true });
      } else if (ev.key === 'Enter') {
        ev.preventDefault();
        if (state.playing) stopWalkthrough(); else startWalkthrough();
      } else if (ev.key === 'Escape') {
        stopWalkthrough();
        hideTooltip();
        container.classList.remove('is-fullscreen');
      } else if (ev.key === '+' || ev.key === '=') {
        zoomBy(0.8);
      } else if (ev.key === '-') {
        zoomBy(1.25);
      }
    });

    async function loadWorkData(workId) {
      state.workId = workId;
      stopWalkthrough();
      if (!global.VanFlowAPI || !workId) return;
      try {
        var res = await Promise.all([
          global.VanFlowAPI.getAll('works'),
          global.VanFlowAPI.getAll('workNodes'),
          global.VanFlowAPI.getAll('characters')
        ]);
        state.work = (res[0] || []).find(function (w) { return w.id === workId; }) || null;
        state.nodes = (res[1] || []).filter(function (n) { return n.workId === workId; });
        state.characters = (res[2] || []).filter(function (c) { return c.workId === workId; });
        state.dirtyPositions = {};
        if (saveLayoutBtn) saveLayoutBtn.hidden = true;
        state.currentPos = computeLayoutCoords(state.nodes, state.layoutMode, state.layoutMode === 'flow' ? loadUserPositions(workId) : null);
        state.selectedNodeId = state.nodes[0] ? state.nodes[0].id : null;
        renderSvg();
        fitToNodes();
        renderDetail(state.nodes[0] || null);
        if (typeof opts.onNodesChange === 'function') opts.onNodesChange(state.nodes, state.characters);
      } catch (err) {
        svgEl.innerHTML = '';
        if (detailEl) detailEl.innerHTML = '<div class="state-panel state-error"><p>Lỗi tải dữ liệu sơ đồ: ' + esc(err.message) + '</p></div>';
      }
    }

    function onExternalUpdate(ev) {
      if (state.destroyed) return;
      var changedWork = ev && ev.detail && ev.detail.workId;
      if (!changedWork || changedWork === state.workId) {
        loadWorkData(state.workId);
      }
    }
    function onStorageSync(ev) {
      var key = (global.VanFlowAPI && global.VanFlowAPI.STORAGE_KEY) || 'vanflow_db_v1';
      if (ev && ev.key === key) {
        loadWorkData(state.workId);
      }
    }
    global.addEventListener('vanflow:worknodes-updated', onExternalUpdate);
    global.addEventListener('storage', onStorageSync);

    if (opts.workId) {
      loadWorkData(opts.workId);
    }

    return {
      setWork: loadWorkData,
      reload: function () { return loadWorkData(state.workId); },
      selectNode: selectNode,
      fit: fitToNodes,
      getState: function () { return state; },
      destroy: function () {
        state.destroyed = true;
        stopWalkthrough();
        if (state.animFrame) cancelAnimationFrame(state.animFrame);
        global.removeEventListener('vanflow:worknodes-updated', onExternalUpdate);
        global.removeEventListener('storage', onStorageSync);
      }
    };
  }

  global.VanFlowSvgMap = {
    mount: mount,
    inferRelationType: inferRelationType,
    computeAuditReport: computeAuditReport,
    NODE_META: NODE_META,
    REL_META: REL_META
  };
})(window);
