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
    const workSelect = document.getElementById('vf-preview-work-select');
    const titleEl = document.getElementById('vf-preview-title');
    const metaEl = document.getElementById('vf-preview-meta');
    const excerptEl = document.getElementById('vf-preview-excerpt');
    const svgEl = document.getElementById('vf-preview-svg');
    const tooltipEl = document.getElementById('vf-svg-tooltip');
    const nodeDetailEl = document.getElementById('vf-node-detail');

    if (!workSelect || !excerptEl || !svgEl) return;

    const params = new URLSearchParams(global.location.search);
    const requestedWorkId = params.get('workId') || 'wk-1';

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

    workSelect.innerHTML = works.map(function (w) {
      return '<option value="' + escapeHtml(w.id) + '">' + escapeHtml(w.title) + ' — ' + escapeHtml(w.author) + '</option>';
    }).join('');

    const initialWork = works.find(function (w) { return w.id === requestedWorkId; }) || works[0];
    if (initialWork) {
      workSelect.value = initialWork.id;
    }

    function setTooltip(text) {
      if (!tooltipEl) return;
      if (text) {
        tooltipEl.textContent = text;
        tooltipEl.hidden = false;
        tooltipEl.style.display = 'inline-flex';
      } else {
        tooltipEl.hidden = true;
        tooltipEl.style.display = 'none';
      }
    }

    function selectNode(node) {
      if (!nodeDetailEl) return;
      const typeLabel = node.type === 'character' ? 'Nhân vật' : node.type === 'event' ? 'Sự kiện' : 'Chủ đề';
      nodeDetailEl.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.4rem;">' +
        '<strong>' + escapeHtml(node.label) + '</strong>' +
        '<span class="badge badge-info">' + escapeHtml(typeLabel) + '</span>' +
        '</div>' +
        '<p style="margin-bottom:0.5rem;font-size:0.9rem;color:var(--text-secondary);">' + escapeHtml(node.detail) + '</p>' +
        '<blockquote style="margin:0;padding:0.5rem 0.75rem;border-left:3px solid var(--accent-secondary);background:var(--bg-surface-alt);font-family:var(--font-serif);font-size:0.9rem;">“' +
        escapeHtml(node.quoteRef || '') + '”</blockquote>';

      excerptEl.querySelectorAll('.literary-anchor').forEach(function (span) {
        span.classList.toggle('is-highlighted', span.getAttribute('data-node-id') === node.id);
      });

      svgEl.querySelectorAll('[data-svg-node-id]').forEach(function (g) {
        const isSelected = g.getAttribute('data-svg-node-id') === node.id;
        const activeColor = isSelected ? 'var(--accent-secondary)' : 'var(--accent-primary)';
        g.classList.toggle('is-selected', isSelected);

        const circles = g.querySelectorAll('circle');
        if (circles[0]) {
          circles[0].setAttribute('r', isSelected ? '40' : '34');
          circles[0].setAttribute('fill', activeColor);
          circles[0].setAttribute('fill-opacity', isSelected ? '0.22' : '0.14');
          circles[0].setAttribute('stroke', activeColor);
          circles[0].setAttribute('stroke-width', isSelected ? '3.5' : '2');
        }
        if (circles[1]) {
          circles[1].setAttribute('fill', activeColor);
        }
      });
    }

    function renderWork(workId) {
      const work = works.find(function (w) { return w.id === workId; });
      if (!work) return;

      setTooltip('');
      if (titleEl) titleEl.textContent = work.title;
      if (metaEl) metaEl.textContent = work.author + ' • ' + work.period;
      excerptEl.innerHTML = work.content || '<p>' + escapeHtml(work.summary) + '</p>';

      const nodes = allNodes.filter(function (n) { return n.workId === work.id; });
      const nodeById = {};
      nodes.forEach(function (n) { nodeById[n.id] = n; });

      const edgePairs = {};
      nodes.forEach(function (src) {
        (src.connections || []).forEach(function (conn) {
          const key = [src.id, conn.targetId].sort().join('::');
          edgePairs[key] = (edgePairs[key] || 0) + 1;
        });
      });

      let edgesSvg = '';
      nodes.forEach(function (src) {
        (src.connections || []).forEach(function (conn) {
          const dst = nodeById[conn.targetId];
          if (!dst) return;
          const pairKey = [src.id, dst.id].sort().join('::');
          const isBidirectional = edgePairs[pairKey] > 1;

          const dx = dst.x - src.x;
          const dy = dst.y - src.y;
          const len = Math.sqrt(dx * dx + dy * dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const curveOffset = isBidirectional ? 34 : 0;

          const ctrlX = (src.x + dst.x) / 2 + nx * curveOffset;
          const ctrlY = (src.y + dst.y) / 2 + ny * curveOffset;
          const labelX = 0.25 * src.x + 0.5 * ctrlX + 0.25 * dst.x;
          const labelY = 0.25 * src.y + 0.5 * ctrlY + 0.25 * dst.y;
          const labelText = conn.relationLabel || '';
          const boxWidth = Math.max(60, labelText.length * 6.5 + 14);

          edgesSvg +=
            '<path d="M ' + src.x + ' ' + src.y + ' Q ' + ctrlX.toFixed(1) + ' ' + ctrlY.toFixed(1) + ' ' + dst.x + ' ' + dst.y + '" fill="none" stroke="var(--border-strong)" stroke-width="2" stroke-dasharray="5,4" />' +
            (labelText
              ? '<rect x="' + (labelX - boxWidth / 2).toFixed(1) + '" y="' + (labelY - 11).toFixed(1) + '" width="' + boxWidth.toFixed(1) + '" height="20" rx="6" fill="var(--bg-surface)" stroke="var(--border-subtle)" stroke-width="1" />' +
              '<text x="' + labelX.toFixed(1) + '" y="' + (labelY + 3).toFixed(1) + '" text-anchor="middle" fill="var(--text-secondary)" font-size="11" font-weight="500">' + escapeHtml(labelText) + '</text>'
              : '');
        });
      });

      let nodesSvg = '';
      nodes.forEach(function (n) {
        const defaultColor = 'var(--accent-primary)';
        nodesSvg +=
          '<g class="svg-node" data-svg-node-id="' + escapeHtml(n.id) + '" style="cursor:pointer;">' +
          '<circle cx="' + n.x + '" cy="' + n.y + '" r="34" fill="' + defaultColor + '" fill-opacity="0.14" stroke="' + defaultColor + '" stroke-width="2"></circle>' +
          '<circle cx="' + n.x + '" cy="' + n.y + '" r="8" fill="' + defaultColor + '"></circle>' +
          '<text x="' + n.x + '" y="' + (n.y + 54) + '" text-anchor="middle" fill="var(--text-primary)" font-size="13" font-weight="600">' + escapeHtml(n.label) + '</text>' +
          '</g>';
      });

      let vbX = 0;
      let vbY = 0;
      let vbW = 800;
      let vbH = 500;
      if (nodes.length > 0) {
        const xs = nodes.map(function (n) { return Number(n.x) || 0; });
        const ys = nodes.map(function (n) { return Number(n.y) || 0; });
        const minX = Math.min.apply(null, xs) - 80;
        const maxX = Math.max.apply(null, xs) + 80;
        const minY = Math.min.apply(null, ys) - 60;
        const maxY = Math.max.apply(null, ys) + 60;
        vbX = minX;
        vbY = minY;
        vbW = Math.max(320, maxX - minX);
        vbH = Math.max(240, maxY - minY);
      }
      svgEl.setAttribute('viewBox', vbX + ' ' + vbY + ' ' + vbW + ' ' + vbH);
      svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');

      svgEl.innerHTML =
        '<rect x="' + vbX + '" y="' + vbY + '" width="' + vbW + '" height="' + vbH + '" rx="12" fill="var(--bg-surface-alt)" />' +
        edgesSvg +
        nodesSvg;

      svgEl.querySelectorAll('[data-svg-node-id]').forEach(function (g) {
        const id = g.getAttribute('data-svg-node-id');
        const node = nodeById[id];
        if (!node) return;

        g.addEventListener('mouseenter', function () {
          setTooltip(node.label + ' — Nhấn để xem chi tiết');
        });
        g.addEventListener('mouseleave', function () {
          setTooltip('');
        });
        g.addEventListener('click', function () {
          selectNode(node);
        });
      });

      excerptEl.querySelectorAll('.literary-anchor').forEach(function (span) {
        span.addEventListener('click', function () {
          const nid = span.getAttribute('data-node-id');
          if (nodeById[nid]) {
            selectNode(nodeById[nid]);
          }
        });
      });

      if (nodes[0]) {
        selectNode(nodes[0]);
      } else if (nodeDetailEl) {
        nodeDetailEl.innerHTML = '<p class="page-desc">Tác phẩm này chưa có node bản đồ mẫu.</p>';
      }
    }

    workSelect.addEventListener('change', function () {
      renderWork(workSelect.value);
    });

    global.addEventListener('vanflow:data-reset', async function () {
      works = (await global.VanFlowAPI.getAll('works')) || [];
      allNodes = (await global.VanFlowAPI.getAll('workNodes')) || [];
      renderWork(workSelect.value);
    });

    const resetDemoBtn = document.getElementById('vf-reset-demo-btn');
    if (resetDemoBtn && global.VanFlowAPI && typeof global.VanFlowAPI.resetDemoData === 'function') {
      resetDemoBtn.addEventListener('click', async function () {
        resetDemoBtn.disabled = true;
        try {
          await global.VanFlowAPI.resetDemoData();
          works = (await global.VanFlowAPI.getAll('works')) || [];
          allNodes = (await global.VanFlowAPI.getAll('workNodes')) || [];
          renderWork(workSelect.value);
          notify('Đã làm mới dữ liệu mẫu sơ đồ.', 'success');
        } catch (err) {
          notify('Không thể làm mới dữ liệu: ' + err.message, 'error');
        } finally {
          resetDemoBtn.disabled = false;
        }
      });
    }
    const loginCtaBtn = document.querySelector('main .card-footer a[href*="login.html"]');
    if (loginCtaBtn && global.VanFlowAuth && typeof global.VanFlowAuth.getCurrentUser === 'function') {
      const currentUser = global.VanFlowAuth.getCurrentUser();
      if (currentUser && currentUser.role && currentUser.role !== 'guest') {
        const footerBox = loginCtaBtn.parentElement;
        const msgSpan = footerBox ? footerBox.querySelector('span') : null;
        if (currentUser.role === 'student') {
          const navOutlineLink = Array.from(document.querySelectorAll('#app-header a')).find(function (a) {
            return a.textContent.trim() === 'Lập dàn ý';
          });
          const baseOutlineHref = navOutlineLink
            ? navOutlineLink.getAttribute('href').split('?')[0]
            : resolveUrl('pages/outline-builder.html');

          if (msgSpan) msgSpan.textContent = 'Đã mở khóa không gian lập dàn ý và luyện viết cho Học sinh.';
          loginCtaBtn.textContent = 'Lập dàn ý ngay';
          loginCtaBtn.href = baseOutlineHref + '?workId=' + encodeURIComponent(workSelect.value);
          workSelect.addEventListener('change', function () {
            loginCtaBtn.href = baseOutlineHref + '?workId=' + encodeURIComponent(workSelect.value);
          });
        } else {
          if (msgSpan) msgSpan.textContent = 'Đang xem với quyền ' + global.VanFlowAuth.getRoleLabel(currentUser.role) + '.';
          loginCtaBtn.textContent = 'Về Trang chủ';
          loginCtaBtn.href = getHomeIndexUrl();
        }
      }
    }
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