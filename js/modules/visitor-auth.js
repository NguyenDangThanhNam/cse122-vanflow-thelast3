/**
 * VănFlow Stage 2 Module: Visitor & Authentication (js/modules/visitor-auth.js)
 * Handles:
 *  - Home page (index.html): dynamic genres, works, search & genre filter
 *  - Visitor Preview (pages/visitor-preview.html): literary excerpt + interactive SVG node map
 *  - Register (pages/register.html): realtime + submit validation & VanFlowAPI.create('users', ...)
 *  - Login (pages/login.html): credential check, disabled guard, 1-click quick login
 *  - Forgot Password (pages/forgot-password.html): email validation & simulated reset
 *  - Error Pages (403.html, 404.html): role-aware dashboard redirect & disabled reason notice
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

  function resolveUrl(rel) {
    if (global.VanFlowAuth && typeof global.VanFlowAuth.resolvePath === 'function') {
      return global.VanFlowAuth.resolvePath(rel);
    }
    return rel;
  }

  function clearRedirectState() {
    try {
      ['redirect', 'redirectUrl', 'returnUrl', 'vanflow_redirect', 'vf_redirect'].forEach(function (k) {
        global.sessionStorage.removeItem(k);
        global.localStorage.removeItem(k);
      });
    } catch (_) {}
  }

  function getHomeIndexUrl() {
    const path = (global.location && global.location.pathname) || '';
    return path.indexOf('/pages/') !== -1 ? '../index.html' : './index.html';
  }

  function notify(msg, type) {
    if (global.VanFlowUI && typeof global.VanFlowUI.toast === 'function') {
      global.VanFlowUI.toast(msg, type || 'info');
    }
  }

  /* ------------------------------------------------------------------------
     1. Home Page (index.html)
     ------------------------------------------------------------------------ */
  async function initHomePage() {
    const genreContainer = document.getElementById('vf-genre-list');
    const worksContainer = document.getElementById('vf-works-grid');
    const searchInput = document.getElementById('vf-work-search');
    const genreSelect = document.getElementById('vf-genre-filter');
    const countLabel = document.getElementById('vf-works-count');

    if (!genreContainer || !worksContainer) return;
    const primaryHeroBtn = document.getElementById('vf-hero-primary-btn');
    const registerHeroBtn = document.getElementById('vf-hero-register-btn');
    if (global.VanFlowAuth && typeof global.VanFlowAuth.getCurrentUser === 'function') {
      const currentUser = global.VanFlowAuth.getCurrentUser();
      if (currentUser && currentUser.role && currentUser.role !== 'guest') {
        if (registerHeroBtn) {
          registerHeroBtn.style.display = 'none';
        }
        if (primaryHeroBtn) {
          primaryHeroBtn.href = getHomeIndexUrl();
          primaryHeroBtn.textContent = 'Vào không gian làm việc (' + global.VanFlowAuth.getRoleLabel(currentUser.role) + ')';
        }
      }
    }
    let allGenres = [];
    let allWorks = [];
    let genreMap = {};

    function renderWorks() {
      const keyword = (searchInput ? searchInput.value : '').trim().toLowerCase();
      const selectedGenre = genreSelect ? genreSelect.value : '';

      const filtered = allWorks.filter(function (w) {
        const matchGenre = !selectedGenre || w.genreId === selectedGenre;
        const matchKeyword = !keyword ||
          String(w.title || '').toLowerCase().indexOf(keyword) !== -1 ||
          String(w.author || '').toLowerCase().indexOf(keyword) !== -1 ||
          String(w.summary || '').toLowerCase().indexOf(keyword) !== -1;
        return matchGenre && matchKeyword;
      });

      if (countLabel) {
        countLabel.textContent = filtered.length + ' tác phẩm';
      }

      if (filtered.length === 0) {
        worksContainer.innerHTML =
          '<div class="state-panel state-empty" style="grid-column:1/-1;">' +
          '<span class="badge badge-empty" style="margin-bottom:0.5rem;">Không tìm thấy</span>' +
          '<h3>Không có tác phẩm phù hợp</h3>' +
          '<p class="page-desc">Hãy thử từ khóa khác hoặc chọn lại tất cả thể loại.</p>' +
          '</div>';
        return;
      }

      worksContainer.innerHTML = filtered.map(function (w) {
        const gName = genreMap[w.genreId] || 'Văn học';
        return (
          '<article class="card card-interactive" style="display:flex;flex-direction:column;">' +
          '<div class="card-header">' +
          '<span class="badge badge-submitted">' + escapeHtml(gName) + '</span>' +
          '<span style="font-size:0.75rem;color:var(--text-muted);">' + escapeHtml(w.author) + '</span>' +
          '</div>' +
          '<div class="card-body" style="flex:1;">' +
          '<h3 class="card-title" style="margin-bottom:0.4rem;">' + escapeHtml(w.title) + '</h3>' +
          '<p style="font-size:0.8rem;color:var(--accent-secondary);font-weight:600;margin-bottom:0.5rem;">' + escapeHtml(w.period) + '</p>' +
          '<p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:0;">' + escapeHtml(w.summary) + '</p>' +
          '</div>' +
          '<div class="card-footer">' +
          '<span style="font-size:0.78rem;color:var(--text-muted);">Có bản đồ SVG</span>' +
          '<a class="btn btn-primary btn-sm" href="' + escapeHtml(resolveUrl('pages/visitor-preview.html?workId=' + encodeURIComponent(w.id))) + '">Đọc &amp; Xem sơ đồ</a>' +
          '</div>' +
          '</article>'
        );
      }).join('');
    }

    async function loadHomeData() {
      try {
        const results = await Promise.all([
          global.VanFlowAPI.getAll('genres'),
          global.VanFlowAPI.getAll('works')
        ]);
        allGenres = (results[0] || []).filter(function (g) {
          return g.status !== 'disabled';
        });
        allWorks = (results[1] || []).filter(function (w) {
          return w.status !== 'archived';
        });
      } catch (err) {
        worksContainer.innerHTML = '<div class="state-panel state-error"><p>' + escapeHtml(err.message) + '</p></div>';
        return;
      }

      genreMap = {};
      allGenres.forEach(function (g) {
        genreMap[g.id] = g.name;
      });

      genreContainer.innerHTML = allGenres.map(function (g) {
        return (
          '<button type="button" class="card card-interactive vf-genre-chip" data-genre-id="' + escapeHtml(g.id) + '" style="text-align:left;cursor:pointer;padding:1rem;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.35rem;">' +
          '<strong style="font-family:var(--font-serif);font-size:1.05rem;">' + escapeHtml(g.name) + '</strong>' +
          '<span class="badge badge-active">Thể loại</span>' +
          '</div>' +
          '<p style="margin:0;font-size:0.85rem;color:var(--text-secondary);">' + escapeHtml(g.description) + '</p>' +
          '</button>'
        );
      }).join('');

      if (genreSelect) {
        const prevVal = genreSelect.value;
        genreSelect.innerHTML = '<option value="">Tất cả thể loại</option>' +
          allGenres.map(function (g) {
            return '<option value="' + escapeHtml(g.id) + '">' + escapeHtml(g.name) + '</option>';
          }).join('');
        genreSelect.value = prevVal;
      }

      genreContainer.querySelectorAll('.vf-genre-chip').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (genreSelect) {
            genreSelect.value = btn.getAttribute('data-genre-id') || '';
            renderWorks();
            worksContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      });

      renderWorks();
    }

    if (searchInput) {
      searchInput.addEventListener('input', renderWorks);
    }
    if (genreSelect) {
      genreSelect.addEventListener('change', renderWorks);
    }

    global.addEventListener('vanflow:data-reset', loadHomeData);
    await loadHomeData();
  }

  /* ------------------------------------------------------------------------
     2. Visitor Preview (pages/visitor-preview.html)
     ------------------------------------------------------------------------ */
  async function initVisitorPreview() {
    const params = new URLSearchParams(global.location.search);
    const requestedWorkId = params.get('workId') || '';

    const currentUser = (global.VanFlowAuth && typeof global.VanFlowAuth.getCurrentUser === 'function')
      ? global.VanFlowAuth.getCurrentUser()
      : null;
    if (currentUser && currentUser.role && currentUser.role !== 'guest') {
      const q = requestedWorkId ? '?workId=' + encodeURIComponent(requestedWorkId) : '';
      if (currentUser.role === 'admin' || currentUser.role === 'teacher') {
        global.location.replace('./teacher-work-manage.html' + q);
        return;
      }
      if (currentUser.role === 'student') {
        global.location.replace('./student-work-view.html' + q);
        return;
      }
    }

    const workSelect = document.getElementById('vf-preview-work-select');
    const titleEl = document.getElementById('vf-preview-title');
    const metaEl = document.getElementById('vf-preview-meta');
    const excerptEl = document.getElementById('vf-preview-excerpt');
    const labRoot = document.getElementById('vf-preview-lab-root');
    const vpSvgPanel = document.getElementById('vf-vp-svg-panel');
    const vpSvgEl = document.getElementById('vf-vp-svg');
    const vpSvgWrap = document.getElementById('vf-vp-svg-stage-wrap');
    const vpTooltip = document.getElementById('vf-vp-svg-tooltip');
    const vpNodeDetail = document.getElementById('vf-vp-node-detail');
    const vpTabSvg = document.getElementById('vf-vp-tab-svg');
    const vpTabLab = document.getElementById('vf-vp-tab-lab');

    if (!workSelect || !excerptEl || !labRoot) return;

    let works = [];
    let allNodes = [];
    try {
      const res = await Promise.all([
        global.VanFlowAPI.getAll('works'),
        global.VanFlowAPI.getAll('workNodes')
      ]);
      works = res[0] || [];
      allNodes = res[1] || [];
    } catch (err) {
      excerptEl.innerHTML = '<p class="form-error">' + escapeHtml(err.message) + '</p>';
      return;
    }

    if (global.VanFlowUI && typeof global.VanFlowUI.mergeApprovedScenesIntoWork === 'function') {
      works.forEach(function (w) { global.VanFlowUI.mergeApprovedScenesIntoWork(w); });
    }

    workSelect.innerHTML = works.map(function (w) {
      return '<option value="' + escapeHtml(w.id) + '">' + escapeHtml(w.title) + ' — ' + escapeHtml(w.author) + '</option>';
    }).join('');

    const initialWork = works.find(function (w) { return w.id === requestedWorkId; }) || works[0];
    if (initialWork) {
      workSelect.value = initialWork.id;
    }

    function highlightSceneOneAnchor(phrase) {
      if (!phrase) return;
      excerptEl.querySelectorAll('.literary-anchor').forEach(function (span) {
        const parent = span.parentNode;
        if (!parent) return;
        while (span.firstChild) parent.insertBefore(span.firstChild, span);
        parent.removeChild(span);
      });
      excerptEl.normalize();

      const walker = document.createTreeWalker(excerptEl, NodeFilter.SHOW_TEXT, null);
      let node = walker.nextNode();
      while (node) {
        const pos = node.nodeValue.indexOf(phrase);
        if (pos !== -1) {
          const before = node.nodeValue.slice(0, pos);
          const match = node.nodeValue.slice(pos, pos + phrase.length);
          const after = node.nodeValue.slice(pos + phrase.length);
          const mark = document.createElement('mark');
          mark.className = 'vf-lab-anchor is-active';
          mark.textContent = match;
          const frag = document.createDocumentFragment();
          if (before) frag.appendChild(document.createTextNode(before));
          frag.appendChild(mark);
          if (after) frag.appendChild(document.createTextNode(after));
          node.parentElement.replaceChild(frag, node);
          break;
        }
        node = walker.nextNode();
      }
    }

    function renderWork(workId) {
      const work = works.find(function (w) { return w.id === workId; });
      if (!work) return;

      if (titleEl) titleEl.textContent = work.title;
      if (metaEl) metaEl.textContent = (work.author || '') + (work.period ? ' • ' + work.period : '');
      excerptEl.innerHTML = work.content || '<p>' + escapeHtml(work.summary || '') + '</p>';

      const previewFtBtn = document.getElementById('vf-preview-fulltext-btn');
      if (previewFtBtn) {
        const ftUrl = String(work.fullTextUrl || '').trim();
        if (/^https?:\/\/.+/i.test(ftUrl)) {
          const extIcon = (global.VanFlowIcons && global.VanFlowIcons.renderIcon) ? global.VanFlowIcons.renderIcon('externalLink') : '';
          previewFtBtn.href = ftUrl;
          previewFtBtn.innerHTML = extIcon + ' Đọc toàn văn';
          previewFtBtn.hidden = false;
        } else {
          previewFtBtn.hidden = true;
        }
      }

      const scenes = (work.interactiveLab && Array.isArray(work.interactiveLab.scenes))
        ? work.interactiveLab.scenes
        : [];
      const scene1 = scenes[0];

      if (!scene1) {
        labRoot.innerHTML = '<div class="state-panel state-empty"><p class="page-desc">Tác phẩm này chưa có dữ liệu Phòng thí nghiệm Tâm lý.</p></div>';
        return;
      }

      highlightSceneOneAnchor(scene1.excerptAnchorText);

      const charsHtml = (scene1.characters || []).map(function (c, idx) {
        return (
          '<article class="vf-vp-char-card">' +
            '<div class="vf-vp-char-head">' +
              '<strong>' + escapeHtml(c.name) + '</strong>' +
              '<span class="vf-lab-role-tag">' + escapeHtml(c.roleTag || '') + '</span>' +
            '</div>' +
            '<div style="font-size:0.86rem;">' + escapeHtml(c.surfaceText || '') + '</div>' +
            '<div class="vf-vp-inner" id="vf-vp-inner-' + idx + '" hidden>' + escapeHtml(c.innerText || '') + '</div>' +
            '<button type="button" class="btn btn-outline btn-sm" style="margin-top:0.5rem;" data-vp-reveal="' + idx + '">Soi nội tâm</button>' +
          '</article>'
        );
      }).join('');

      const ds = scene1.detailSwap || {};
      const ml = scene1.motifLink || {};
      const lockIcon = (global.VanFlowIcons && global.VanFlowIcons.renderIcon) ? global.VanFlowIcons.renderIcon('lock') : '';
      const lockedScenesHtml = scenes.length > 1
        ? '<div class="vf-vp-locked-scenes">' +
            scenes.slice(1).map(function (sc, i) {
              return '<span class="vf-vp-locked-chip">' + lockIcon + ' Cảnh ' + (i + 2) + (sc && sc.title ? ': ' + escapeHtml(sc.title.replace(/^Cảnh\s*\d+\s*:\s*/i, '')) : '') + '</span>';
            }).join('') +
          '</div>'
        : '';

      labRoot.innerHTML =
        '<div class="vf-vp-scene-box">' +
          '<div class="vf-vp-xray-bar">' +
            '<strong style="font-family:var(--font-serif);font-size:1.05rem;">' + escapeHtml(scene1.title || 'Cảnh 1') + '</strong>' +
            '<span class="badge badge-info">1 / ' + scenes.length + ' cảnh mở thử</span>' +
          '</div>' +
          lockedScenesHtml +
          charsHtml +
          '<div class="vf-vp-swap-box">' +
            '<div class="vf-vp-xray-bar">' +
              '<strong style="font-size:0.88rem;">Công tắc giả định chi tiết</strong>' +
              '<label style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.82rem;cursor:pointer;">' +
                '<input type="checkbox" id="vf-vp-swap-toggle"> Đổi sang giả định' +
              '</label>' +
            '</div>' +
            '<div id="vf-vp-swap-result" class="vf-vp-swap-result">' +
              '<strong>Nguyên tác:</strong> ' + escapeHtml(ds.originalLabel || '') + ' — ' + escapeHtml(ds.originalConsequence || '') +
            '</div>' +
          '</div>' +
          (ml.startPoint && ml.endPoint
            ? '<div class="vf-vp-swap-box">' +
                '<strong style="font-size:0.88rem;">Nối mạch motif (chạm lần lượt 2 ô):</strong>' +
                '<div class="vf-vp-motif-row">' +
                  '<button type="button" class="vf-vp-motif-btn" id="vf-vp-motif-start">' + escapeHtml(ml.startPoint.label || '') + '</button>' +
                  '<span aria-hidden="true">&rarr;</span>' +
                  '<button type="button" class="vf-vp-motif-btn" id="vf-vp-motif-end">' + escapeHtml(ml.endPoint.label || '') + '</button>' +
                '</div>' +
                '<div id="vf-vp-motif-result" class="vf-vp-swap-result" hidden></div>' +
              '</div>'
            : '') +
        '</div>';

      labRoot.querySelectorAll('[data-vp-reveal]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const idx = btn.getAttribute('data-vp-reveal');
          const inner = document.getElementById('vf-vp-inner-' + idx);
          if (!inner) return;
          const willShow = inner.hidden;
          inner.hidden = !willShow;
          btn.textContent = willShow ? 'Ẩn nội tâm' : 'Soi nội tâm';
        });
      });

      const swapToggle = document.getElementById('vf-vp-swap-toggle');
      const swapResult = document.getElementById('vf-vp-swap-result');
      if (swapToggle && swapResult) {
        swapToggle.addEventListener('change', function () {
          if (swapToggle.checked) {
            swapResult.innerHTML = '<strong>Giả định:</strong> ' + escapeHtml(ds.alteredLabel || '') + ' — ' + escapeHtml(ds.alteredConsequence || '');
          } else {
            swapResult.innerHTML = '<strong>Nguyên tác:</strong> ' + escapeHtml(ds.originalLabel || '') + ' — ' + escapeHtml(ds.originalConsequence || '');
          }
        });
      }

      const mStart = document.getElementById('vf-vp-motif-start');
      const mEnd = document.getElementById('vf-vp-motif-end');
      const mRes = document.getElementById('vf-vp-motif-result');
      if (mStart && mEnd && mRes && ml.transformationInsight) {
        let picked = null;
        function onPick(side) {
          if (!picked) {
            picked = side;
            mStart.classList.toggle('is-selected', side === 'start');
            mEnd.classList.toggle('is-selected', side === 'end');
          } else if (picked !== side) {
            mStart.classList.remove('is-selected');
            mEnd.classList.remove('is-selected');
            mStart.classList.add('is-connected');
            mEnd.classList.add('is-connected');
            mRes.hidden = false;
            mRes.innerHTML = '<strong>Quy luật biến đổi:</strong> ' + escapeHtml(ml.transformationInsight);
            picked = null;
          } else {
            picked = null;
            mStart.classList.remove('is-selected');
            mEnd.classList.remove('is-selected');
          }
        }
        mStart.addEventListener('click', function () { onPick('start'); });
        mEnd.addEventListener('click', function () { onPick('end'); });
      }
      if (vpTabSvg) vpTabSvg.onclick = function () { setVisitorTab('svg', work); };
      if (vpTabLab) vpTabLab.onclick = function () { setVisitorTab('lab', work); };
      setVisitorTab('svg', work);
    }

    function renderVisitorSvgMap(work) {
      if (!vpSvgEl) return;
      const nodes = allNodes.filter(function (n) { return n.workId === work.id; });
      if (!nodes.length) {
        vpSvgEl.innerHTML = '<text x="510" y="230" text-anchor="middle" fill="var(--text-muted)" font-size="14">Chưa có dữ liệu node SVG cho tác phẩm này.</text>';
        return;
      }
      const nodeById = {};
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      nodes.forEach(function (n) {
        nodeById[n.id] = n;
        if (n.x < minX) minX = n.x;
        if (n.y < minY) minY = n.y;
        if (n.x > maxX) maxX = n.x;
        if (n.y > maxY) maxY = n.y;
      });
      const padX = 110, padY = 85;
      const vbX = Math.floor(minX - padX);
      const vbY = Math.floor(minY - padY);
      const vbW = Math.max(420, Math.ceil((maxX - minX) + padX * 2));
      const vbH = Math.max(260, Math.ceil((maxY - minY) + padY * 2));
      vpSvgEl.setAttribute('viewBox', vbX + ' ' + vbY + ' ' + vbW + ' ' + vbH);
      vpSvgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');

      function styleFor(type) {
        if (type === 'character') return { color: '#C2410C', tint: 'rgba(194,65,12,0.16)', label: 'Nhân vật' };
        if (type === 'event') return { color: '#0F766E', tint: 'rgba(15,118,110,0.16)', label: 'Biến cố' };
        if (type === 'detail') return { color: '#D97706', tint: 'rgba(217,119,6,0.16)', label: 'Chi tiết' };
        return { color: '#1D4ED8', tint: 'rgba(29,78,216,0.16)', label: 'Chủ đề' };
      }

      let edgesHtml = '';
      nodes.forEach(function (src) {
        (src.connections || []).forEach(function (c) {
          const dst = nodeById[c.targetId];
          if (!dst) return;
          const c1x = src.x + (dst.x - src.x) * 0.45;
          const c2x = dst.x - (dst.x - src.x) * 0.45;
          const d = 'M ' + src.x + ' ' + src.y + ' C ' + c1x.toFixed(1) + ' ' + src.y + ', ' + c2x.toFixed(1) + ' ' + dst.y + ', ' + dst.x + ' ' + dst.y;
          const lx = (src.x + dst.x) / 2;
          const ly = (src.y + dst.y) / 2 - 10;
          const txt = String(c.relationLabel || '');
          const pw = Math.max(70, Math.min(170, txt.length * 6.5 + 16));
          edgesHtml +=
            '<g class="vf-svg-edge" data-edge-src="' + escapeHtml(src.id) + '" data-edge-dst="' + escapeHtml(dst.id) + '">' +
            '<path d="' + d + '" fill="none" stroke="var(--border-strong)" stroke-width="2.2" marker-end="url(#vf-vp-arrow)" />' +
            (txt ? '<rect x="' + (lx - pw / 2).toFixed(1) + '" y="' + (ly - 10).toFixed(1) + '" width="' + pw.toFixed(1) + '" height="20" rx="10" fill="var(--bg-surface)" stroke="var(--border-subtle)" />' +
              '<text class="vf-edge-label" x="' + lx.toFixed(1) + '" y="' + (ly + 4).toFixed(1) + '" text-anchor="middle" fill="var(--text-secondary)" font-size="10.5" font-weight="600">' + escapeHtml(txt) + '</text>' : '') +
            '</g>';
        });
      });

      let nodesHtml = '';
      nodes.forEach(function (n) {
        const st = styleFor(n.type);
        nodesHtml +=
          '<g class="vf-svg-node" data-svg-node="' + escapeHtml(n.id) + '" style="cursor:pointer;">' +
          '<circle cx="' + n.x + '" cy="' + n.y + '" r="34" fill="var(--bg-surface)" stroke="' + st.color + '" stroke-width="2.4" />' +
          '<circle cx="' + n.x + '" cy="' + n.y + '" r="34" fill="' + st.tint + '" />' +
          '<circle cx="' + n.x + '" cy="' + n.y + '" r="7" fill="' + st.color + '" />' +
          '<text x="' + n.x + '" y="' + (n.y + 52) + '" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="700">' + escapeHtml(n.label) + '</text>' +
          '</g>';
      });

      vpSvgEl.innerHTML =
        '<defs><marker id="vf-vp-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border-strong)" /></marker></defs>' +
        edgesHtml + nodesHtml;

      function posTip(ev) {
        if (!vpTooltip || !vpSvgWrap || !ev) return;
        const r = vpSvgWrap.getBoundingClientRect();
        let x = (ev.clientX - r.left) + 12;
        let y = (ev.clientY - r.top) + 12;
        if (x + 240 > r.width) x = Math.max(8, (ev.clientX - r.left) - 240);
        if (y + 90 > r.height) y = Math.max(8, (ev.clientY - r.top) - 90);
        vpTooltip.style.left = x.toFixed(0) + 'px';
        vpTooltip.style.top = y.toFixed(0) + 'px';
      }

      vpSvgEl.querySelectorAll('.vf-svg-node').forEach(function (g) {
        const id = g.getAttribute('data-svg-node');
        const nd = nodeById[id];
        const st = styleFor(nd && nd.type);
        g.addEventListener('mouseenter', function (ev) {
          if (!vpTooltip || !nd) return;
          vpTooltip.innerHTML =
            '<div class="vf-svg-tt-title">' + escapeHtml(nd.label) + '</div>' +
            '<div class="vf-svg-tt-meta"><span class="badge badge-info">' + escapeHtml(st.label) + '</span>' +
            (nd.stage ? '<span class="badge badge-empty">' + escapeHtml(nd.stage) + '</span>' : '') + '</div>' +
            '<p class="vf-svg-tt-desc">' + escapeHtml(String(nd.detail || '').slice(0, 120)) + '</p>';
          vpTooltip.hidden = false;
          posTip(ev);
        });
        g.addEventListener('mousemove', posTip);
        g.addEventListener('mouseleave', function () { if (vpTooltip) vpTooltip.hidden = true; });
        g.addEventListener('click', function () {
          if (vpNodeDetail && nd) {
            vpNodeDetail.innerHTML =
              '<strong>' + escapeHtml(nd.label) + '</strong> <span class="badge badge-info">' + escapeHtml(st.label) + '</span>' +
              '<p class="page-desc">' + escapeHtml(nd.detail || '') + '</p>' +
              (nd.quoteRef ? '<div class="vf-svg-tt-quote">“' + escapeHtml(nd.quoteRef) + '”</div>' : '');
          }
          excerptEl.querySelectorAll('.literary-anchor').forEach(function (sp) {
            sp.classList.toggle('is-highlighted', sp.getAttribute('data-node-id') === id);
          });
        });
      });

      vpSvgEl.querySelectorAll('.vf-svg-edge').forEach(function (eg) {
        const sNd = nodeById[eg.getAttribute('data-edge-src')];
        const dNd = nodeById[eg.getAttribute('data-edge-dst')];
        const lbl = eg.querySelector('.vf-edge-label');
        eg.addEventListener('mouseenter', function (ev) {
          if (!vpTooltip || !sNd || !dNd) return;
          vpTooltip.innerHTML =
            '<div class="vf-svg-tt-title">' + escapeHtml(sNd.label) + ' &rarr; ' + escapeHtml(dNd.label) + '</div>' +
            '<p class="vf-svg-tt-desc">' + escapeHtml(lbl ? lbl.textContent : 'Quan hệ liên kết') + '</p>';
          vpTooltip.hidden = false;
          posTip(ev);
        });
        eg.addEventListener('mousemove', posTip);
        eg.addEventListener('mouseleave', function () { if (vpTooltip) vpTooltip.hidden = true; });
      });
    }

    function setVisitorTab(mode, work) {
      const useLab = mode === 'lab';
      if (vpTabSvg) {
        vpTabSvg.classList.toggle('btn-primary', !useLab);
        vpTabSvg.classList.toggle('btn-outline', useLab);
        vpTabSvg.setAttribute('aria-selected', String(!useLab));
      }
      if (vpTabLab) {
        vpTabLab.classList.toggle('btn-primary', useLab);
        vpTabLab.classList.toggle('btn-outline', !useLab);
        vpTabLab.setAttribute('aria-selected', String(useLab));
      }
      if (vpSvgPanel) vpSvgPanel.hidden = useLab;
      if (labRoot) labRoot.hidden = !useLab;
      if (work) {
        excerptEl.innerHTML = work.content || '<p>' + escapeHtml(work.summary || '') + '</p>';
        if (useLab) {
          const sc1 = work.interactiveLab && work.interactiveLab.scenes && work.interactiveLab.scenes[0];
          if (sc1) highlightSceneOneAnchor(sc1.excerptAnchorText);
        } else {
          renderVisitorSvgMap(work);
        }
      }
    }

    workSelect.addEventListener('change', function () {
      renderWork(workSelect.value);
    });

    if (initialWork) {
      renderWork(initialWork.id);
    }
  }

  /* ------------------------------------------------------------------------
     3. Register Page (pages/register.html)
     ------------------------------------------------------------------------ */
  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    if (message) {
      inputEl.classList.add('is-invalid');
      inputEl.classList.remove('is-valid');
      errorEl.textContent = message;
    } else {
      inputEl.classList.remove('is-invalid');
      inputEl.classList.add('is-valid');
      errorEl.textContent = '';
    }
  }

  function initRegisterPage() {
    const form = document.getElementById('vf-register-form');
    if (!form) return;

    const nameInput = document.getElementById('reg-name');
    const emailInput = document.getElementById('reg-email');
    const passInput = document.getElementById('reg-password');
    const confirmInput = document.getElementById('reg-confirm');
    const roleSelect = document.getElementById('reg-role');
    const submitBtn = form.querySelector('button[type="submit"]');

    const errName = document.getElementById('err-reg-name');
    const errEmail = document.getElementById('err-reg-email');
    const errPass = document.getElementById('err-reg-password');
    const errConfirm = document.getElementById('err-reg-confirm');

    function validateName() {
      const v = nameInput.value.trim();
      if (v.length < 3) {
        setFieldError(nameInput, errName, 'Họ tên phải có ít nhất 3 ký tự.');
        return false;
      }
      setFieldError(nameInput, errName, '');
      return true;
    }

    function validateEmail() {
      const v = emailInput.value.trim();
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!re.test(v)) {
        setFieldError(emailInput, errEmail, 'Email không đúng định dạng (ví dụ: ten@vanflow.edu.vn).');
        return false;
      }
      setFieldError(emailInput, errEmail, '');
      return true;
    }

    function validatePassword() {
      const v = passInput.value;
      if (v.length < 6) {
        setFieldError(passInput, errPass, 'Mật khẩu phải có ít nhất 6 ký tự.');
        return false;
      }
      setFieldError(passInput, errPass, '');
      return true;
    }

    function validateConfirm() {
      if (confirmInput.value !== passInput.value || !confirmInput.value) {
        setFieldError(confirmInput, errConfirm, 'Mật khẩu xác nhận không khớp.');
        return false;
      }
      setFieldError(confirmInput, errConfirm, '');
      return true;
    }

    nameInput.addEventListener('input', validateName);
    emailInput.addEventListener('input', validateEmail);
    passInput.addEventListener('input', function () {
      validatePassword();
      if (confirmInput.value) validateConfirm();
    });
    confirmInput.addEventListener('input', validateConfirm);

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const ok = [
        validateName(),
        validateEmail(),
        validatePassword(),
        validateConfirm()
      ].every(Boolean);

      if (!ok) {
        notify('Vui lòng kiểm tra lại các trường báo lỗi.', 'error');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      try {
        const existingUsers = await global.VanFlowAPI.getAll('users');
        const emailLower = emailInput.value.trim().toLowerCase();
        if (existingUsers.some(function (u) { return String(u.email || '').toLowerCase() === emailLower; })) {
          setFieldError(emailInput, errEmail, 'Email này đã được đăng ký trong hệ thống.');
          notify('Email đã tồn tại.', 'error');
          if (submitBtn) submitBtn.disabled = false;
          return;
        }

        const newUser = await global.VanFlowAPI.create('users', {
          name: nameInput.value.trim(),
          email: emailLower,
          password: passInput.value,
          role: roleSelect.value === 'teacher' ? 'teacher' : 'student',
          class: 'Chưa có',
          classCodes: [],
          status: 'active',
          essayAvg: roleSelect.value === 'student' ? 0 : null,
          createdAt: new Date().toISOString()
        });

        global.VanFlowAuth.setCurrentUser(newUser);
        clearRedirectState();
        notify('Đăng ký thành công! Đang chuyển về Trang chủ...', 'success');
        setTimeout(function () {
          global.location.href = getHomeIndexUrl();
        }, 500);
      } catch (err) {
        if (submitBtn) submitBtn.disabled = false;
        notify(err.message || 'Không thể đăng ký tài khoản.', 'error');
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Login Page (pages/login.html)
     ------------------------------------------------------------------------ */
  function initLoginPage() {
    const form = document.getElementById('vf-login-form');
    const emailInput = document.getElementById('login-email');
    const passInput = document.getElementById('login-password');
    const alertBox = document.getElementById('vf-login-alert');

    function setLoginAlert(msg) {
      if (!alertBox) return;
      if (msg) {
        alertBox.textContent = msg;
        alertBox.hidden = false;
        alertBox.style.display = 'block';
      } else {
        alertBox.textContent = '';
        alertBox.hidden = true;
        alertBox.style.display = 'none';
      }
    }

    setLoginAlert('');

    if (form) {
      const submitBtn = form.querySelector('button[type="submit"]');
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        setLoginAlert('');
        if (submitBtn) submitBtn.disabled = true;
        try {
          const user = await global.VanFlowAuth.login(emailInput.value, passInput.value);
          clearRedirectState();
          notify('Đăng nhập thành công: ' + user.name, 'success');
          setTimeout(function () {
            global.location.href = getHomeIndexUrl();
          }, 400);
        } catch (err) {
          if (submitBtn) submitBtn.disabled = false;
          setLoginAlert(err.message);
          notify(err.message, 'error');
        }
      });
    }

    document.querySelectorAll('[data-quick-login]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        const role = btn.getAttribute('data-quick-login');
        try {
          const user = await global.VanFlowAuth.quickLogin(role);
          clearRedirectState();
          notify(
            user
              ? 'Đăng nhập nhanh: ' + user.name + ' (' + global.VanFlowAuth.getRoleLabel(role) + ')'
              : 'Đang trải nghiệm với vai trò Khách.',
            'success'
          );
          setTimeout(function () {
            global.location.href = getHomeIndexUrl();
          }, 350);
        } catch (err) {
          notify(err.message, 'error');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Forgot Password Page (pages/forgot-password.html)
     ------------------------------------------------------------------------ */
  function initForgotPasswordPage() {
    const form = document.getElementById('vf-forgot-form');
    const emailInput = document.getElementById('forgot-email');
    const errEl = document.getElementById('err-forgot-email');
    const successPanel = document.getElementById('vf-forgot-success');

    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const v = emailInput.value.trim();
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!re.test(v)) {
        setFieldError(emailInput, errEl, 'Vui lòng nhập địa chỉ email hợp lệ.');
        return;
      }
      setFieldError(emailInput, errEl, '');
      if (successPanel) {
        successPanel.hidden = false;
        successPanel.innerHTML =
          '<span class="badge badge-graded" style="margin-bottom:0.5rem;">Đã gửi liên kết</span>' +
          '<p style="margin:0;">Hướng dẫn đặt lại mật khẩu đã được gửi tới <strong>' + escapeHtml(v) + '</strong> (mô phỏng).</p>';
      }
      notify('Đã gửi yêu cầu khôi phục mật khẩu.', 'success');
    });
  }

  /* ------------------------------------------------------------------------
     6. Error Pages (403.html & 404.html)
     ------------------------------------------------------------------------ */
  function initErrorPage() {
    const backBtn = document.getElementById('vf-error-dashboard-btn');
    if (backBtn && global.VanFlowAuth) {
      const role = global.VanFlowAuth.getCurrentRole();
      const label = global.VanFlowAuth.getRoleLabel(role);
      backBtn.href = getHomeIndexUrl();
      backBtn.textContent = 'Quay về Trang chủ (' + label + ')';
    }

    if (getPageType() === 'error-403') {
      const params = new URLSearchParams(global.location.search);
      const descEl = document.getElementById('vf-403-desc');
      if (params.get('reason') === 'disabled' && descEl) {
        descEl.textContent = 'Tài khoản của bạn đã bị Quản trị viên vô hiệu hóa nên phiên làm việc đã tự động đăng xuất.';
      }
    }
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  function init() {
    const page = getPageType();
    if (page === 'home') initHomePage();
    else if (page === 'visitor-preview') initVisitorPreview();
    else if (page === 'register') initRegisterPage();
    else if (page === 'login') initLoginPage();
    else if (page === 'forgot-password') initForgotPasswordPage();
    else if (page === 'error-403' || page === 'error-404') initErrorPage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
